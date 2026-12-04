import { useRef } from "react";
import { HeartPulse, Database, Users } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import useSectionAnim from "../useSectionAnim";
import { Head, Panel, LiveBadge } from "../ui";
import { CORAL } from "../theme";

const FEATURES = [
  [HeartPulse, "Repository Health Score", "A comprehensive 0–100 architectural grade auditing modularity, documentation density, cyclomatic complexity, God files, and circular dependencies."],
  [Database, "Schema Intelligence & ERD", "Interactive Entity-Relationship diagrams parsing Mongoose models and Prisma schemas with primary/foreign keys, cardinalities, and missing index warnings."],
  [Users, "Repository Chat & @dionysus AI", "Real-time WebSocket team rooms scoped to each repository, featuring an embedded RAG co-pilot, #file autocomplete, threaded replies, and emoji reactions."],
];

/* 06 · Unified suite. Cards flip down from the top edge and get outlined; reverses on scroll up. */
export default function Features() {
  const root = useRef(null);
  const calm = useReducedMotion();

  useSectionAnim(root, ({ gsap, st, $, $$, lite }) => {
    gsap
      .timeline({ scrollTrigger: st($(".rm-wrap"), "top 82%") })
      .from($$(".rm-card"), lite ? { y: 32, opacity: 0, stagger: 0.1, duration: 0.65, ease: "power3.out", force3D: true } : { rotationX: 60, y: 36, opacity: 0, transformPerspective: 900, transformOrigin: "50% 0%", stagger: 0.14, duration: 0.9, ease: "back.out(1.3)", force3D: true }, 0)
      .fromTo($$(".rm-outline"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, stagger: 0.14, ease: "power2.inOut" }, 0.45);
  });

  return (
    <section ref={root} id="features" className="max-w-6xl mx-auto px-5 pb-16 sm:pb-24 lg:pb-28 scroll-mt-20">
      <Head
        n="06" eyebrow="Unified Suite"
        l1="Schema, Health, &" l2="Real-Time Team Rooms."
        lead="Every dimension of your repository analyzed, diagnosed, and interactive on day one."
      />
      <div className="rm-wrap mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {FEATURES.map(([Icon, t, d]) => (
          <div key={t} className="rm-card transform-gpu relative sm:last:col-span-2 lg:last:col-span-1">
            {!calm && (
              <svg aria-hidden="true" className="absolute inset-0 z-10 w-full h-full pointer-events-none">
                <rect className="rm-outline" x="1" y="1" width="99.6%" height="99.4%" rx="24" fill="none" stroke={CORAL} strokeWidth="1.5" pathLength="1" strokeDasharray="1" strokeDashoffset="1" />
              </svg>
            )}
            <Panel>
              <div className="flex items-center justify-between gap-3">
                <Icon className="h-6 w-6" style={{ color: CORAL }} aria-hidden="true" />
                <LiveBadge />
              </div>
              <h3 className="dn-d font-extrabold text-2xl mt-5">{t}</h3>
              <p className="mt-2 text-sm opacity-75 leading-relaxed">{d}</p>
            </Panel>
          </div>
        ))}
      </div>
    </section>
  );
}