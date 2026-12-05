/**
 * Performance budget for the landing page.
 *
 *   "high"  plugged-in desktop at ~60fps: Lenis + full motion
 *   "mid"   battery, phone, or moderate fps: same 2D motion, native scroll
 *   "low"   struggling fps: lightest motion, native scroll
 *
 * Lenis stays off on battery and touch. It interpolates scroll on the main
 * thread, which hitches when Windows throttles the CPU. Native scrolling
 * stays on the compositor and keeps the same section animations.
 *
 * Default is battery-safe (mid + native scroll) until we know the device
 * is a plugged-in desktop. ?perf=high | mid | low forces a tier for testing.
 */
import { useEffect, useState } from "react";

const listeners = new Set();
let started = false;
let forced = null;
let monitorRaf = 0;

let tier = "mid";
let onBattery = true;
let coarse = false;
let nativeScroll = true;

const fpsToTier = (fps) => (fps >= 48 ? "high" : fps >= 30 ? "mid" : "low");

const isCoarse = () => {
  if (typeof window === "undefined") return true;
  return (
    window.matchMedia("(pointer: coarse)").matches ||
    window.matchMedia("(max-width: 767px)").matches
  );
};

function computeNative() {
  if (forced === "high") return coarse;
  if (forced === "mid" || forced === "low") return true;
  return onBattery || coarse || tier === "low";
}

function emit() {
  nativeScroll = computeNative();
  if (typeof document !== "undefined") {
    document.documentElement.dataset.perf = tier;
    document.documentElement.dataset.battery = String(onBattery);
    document.documentElement.dataset.nativeScroll = String(nativeScroll);
  }
  listeners.forEach((fn) => fn());
}

function setTier(next) {
  const capped = !forced && onBattery && next === "high" ? "mid" : next;
  const nativeNext = (() => {
    if (forced === "high") return coarse;
    if (forced === "mid" || forced === "low") return true;
    return onBattery || coarse || capped === "low";
  })();
  if (capped === tier && nativeNext === nativeScroll) return;
  tier = capped;
  emit();
}

function setBattery(next) {
  if (next === onBattery) return;
  onBattery = next;
  if (onBattery && tier === "high" && !forced) tier = "mid";
  emit();
}

/** Median fps over a short burst. Skips the first frames (warm-up). */
function probe(frames = 45) {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(null);
    const dts = [];
    let last = performance.now();
    let warm = 6;
    const loop = (now) => {
      const dt = now - last;
      last = now;
      if (warm-- <= 0 && dt < 250) dts.push(dt);
      if (document.hidden) return resolve(null);
      if (dts.length < frames) return requestAnimationFrame(loop);
      dts.sort((a, b) => a - b);
      resolve(1000 / dts[Math.floor(dts.length / 2)]);
    };
    requestAnimationFrame(loop);
  });
}

function stopMonitor() {
  if (monitorRaf) cancelAnimationFrame(monitorRaf);
  monitorRaf = 0;
}

/** Watch for sustained frame drops on plugged-in desktop only. */
function monitor() {
  stopMonitor();
  if (onBattery || coarse || tier === "low") return;
  let bad = 0;
  let buf = [];
  let last = performance.now();
  const loop = (now) => {
    if (onBattery || coarse || tier === "low") {
      monitorRaf = 0;
      return;
    }
    const dt = now - last;
    last = now;
    if (!document.hidden && dt < 250) buf.push(dt);
    if (buf.length >= 75) {
      buf.sort((a, b) => a - b);
      const fps = 1000 / buf[37];
      buf = [];
      if (fps < (tier === "high" ? 42 : 28)) {
        if (++bad >= 2) {
          setTier(tier === "high" ? "mid" : "low");
          bad = 0;
        }
      } else {
        bad = 0;
      }
    }
    monitorRaf = requestAnimationFrame(loop);
  };
  monitorRaf = requestAnimationFrame(loop);
}

function applyPowerState() {
  coarse = isCoarse();
  if (forced) {
    emit();
    return;
  }
  if (coarse) {
    setTier("mid");
    emit();
    return;
  }
  if (onBattery) {
    setTier("mid");
    stopMonitor();
    return;
  }
  emit();
  probe(30).then((fps) => {
    if (onBattery || coarse) return;
    if (fps) setTier(fpsToTier(fps));
    if (!onBattery && !coarse) monitor();
  });
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;

  const q = new URLSearchParams(window.location.search).get("perf");
  if (q === "high" || q === "mid" || q === "low") {
    forced = q;
    coarse = isCoarse();
    onBattery = q !== "high";
    tier = q;
    emit();
    return;
  }

  coarse = isCoarse();
  onBattery = true;
  nativeScroll = true;
  emit();

  const mqCoarse = window.matchMedia("(pointer: coarse)");
  const mqNarrow = window.matchMedia("(max-width: 767px)");
  const onDevice = () => applyPowerState();
  mqCoarse.addEventListener?.("change", onDevice);
  mqNarrow.addEventListener?.("change", onDevice);

  if (typeof navigator.getBattery === "function") {
    navigator.getBattery()
      .then((b) => {
        const apply = () => {
          setBattery(!b.charging);
          applyPowerState();
        };
        apply();
        b.addEventListener("chargingchange", apply);
      })
      .catch(() => {
        if (!coarse) {
          setBattery(false);
          applyPowerState();
        }
      });
  } else if (!coarse) {
    setBattery(false);
    applyPowerState();
  }
}

export default function usePerfTier() {
  const [t, setT] = useState(tier);
  useEffect(() => {
    start();
    const fn = () => setT(tier);
    listeners.add(fn);
    fn();
    return () => listeners.delete(fn);
  }, []);
  return t;
}

/** True when Lenis must stay off (battery, touch, or low tier). */
export function useNativeScroll() {
  const [n, setN] = useState(nativeScroll);
  useEffect(() => {
    start();
    const fn = () => setN(nativeScroll);
    listeners.add(fn);
    fn();
    return () => listeners.delete(fn);
  }, []);
  return n;
}

export const isOnBattery = () => onBattery;
export const getPerfTier = () => tier;
export const shouldUseNativeScroll = () => nativeScroll;
