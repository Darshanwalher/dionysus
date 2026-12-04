import { useEffect, useRef } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/*
  Inertial scrolling on desktop wheel/trackpad. Touch keeps native momentum scrolling.
  Lenis is driven by GSAP's ticker, so pinned sections, framer-motion's useScroll,
  and ScrollTrigger all share the exact same smoothed scroll position.

  Scrub values are kept tight when Lenis is active so scrubbed timelines
  don't double-lag behind Lenis's own interpolation.
*/
const LERP = { high: 0.08, mid: 0.1, low: 0.14 };
const SCRUB = { high: 0.15, mid: 0.25, low: 0.45 };

let activeLenis = null;

export default function useSmoothScroll(disabled = false, tier = "high") {
  const native = tier === "low";
  const lenisRef = useRef(null);
  const lerp = LERP[tier] ?? LERP.high;

  useEffect(() => {
    if (disabled || native) {
      activeLenis = null;
      return;
    }

    const lenis = new Lenis({
      lerp,
      wheelMultiplier: tier === "high" ? 0.95 : 1,
      smoothWheel: true,
      syncTouch: false,
      anchors: { offset: -72 },
      stopInertiaOnNavigate: true,
      prevent: (node) => !!node.closest?.("[data-lenis-prevent]"),
    });
    lenisRef.current = lenis;
    activeLenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);

    // Lag smoothing: clamps delta time when frames drop, preventing jumpy stutter
    gsap.ticker.lagSmoothing(500, 33);

    // Keep ScrollTrigger aligned when expandable sections (e.g. FAQ) change page height
    let lastHeight = document.body.scrollHeight;
    let rafId = 0;
    const ro = new ResizeObserver(() => {
      const nextHeight = document.body.scrollHeight;
      if (nextHeight === lastHeight) return;
      lastHeight = nextHeight;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    ro.observe(document.body);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      if (activeLenis === lenis) activeLenis = null;
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled, native]);

  // Retune glide dynamically without destroying the instance
  useEffect(() => {
    if (lenisRef.current) lenisRef.current.options.lerp = lerp;
  }, [lerp]);
}

/** Smoothly scroll to a selector, DOM element, or numeric Y offset using Lenis when active. */
export function scrollToSection(target, offset = -72, immediate = false) {
  if (typeof window === "undefined") return;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const instant = immediate || reduced;

  if (activeLenis) {
    activeLenis.scrollTo(target, {
      offset,
      immediate: instant,
      duration: instant ? 0 : 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    return;
  }

  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el && typeof target !== "number") return;
  const top =
    typeof target === "number"
      ? target
      : el.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: instant ? "auto" : "smooth" });
}

/**
 * ScrollTrigger `scrub` value:
 * - "high" / "mid" (Lenis active): tight catch-up (0.15 / 0.25) so scrub doesn't double-lag
 * - "low" (native scroll): 0.45 smoothing
 */
export const scrubFor = (tier) => SCRUB[tier] ?? SCRUB.high;