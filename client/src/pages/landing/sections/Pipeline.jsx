import { useRef } from "react";
import { useReducedMotion } from "framer-motion";
import useSectionAnim from "../useSectionAnim";
import usePerfTier from "../usePerfTier";
import { IV, TEAL, CORAL, INK } from "../theme";

const STEPS = [
  ["Connect", "Link any public or private GitHub repository with a single click. Dionysus clones and indexes file structures."],
  ["Index", "Abstract syntax trees (AST) and code chunks are vectorized into Pinecone for semantic grounding."],
  ["Synthesize", "Generates a 5-chapter Technical DeepWiki with verified file citations and interactive Mermaid diagrams."],
  ["Diagnose", "Audits MongoDB/Prisma schemas for missing indexes and computes a 0–100 repository health scorecard."],
  ["Collaborate", "Join repository-scoped real-time chat rooms with teammates and query the embedded @dionysus AI co-pilot."],
];

/* Desktop + plugged in: pinned horizontal scrub. Battery and small screens: native swipe. */
export default function Pipeline() {
  const root = useRef(null);
  const calm = useReducedMotion();
  const tier = usePerfTier();
  const swipe = calm || tier !== "high";

  useSectionAnim(root, ({ gsap, $, scrub, lite }) => {
    const track = $(".hs-track");
    const bar = $(".hs-bar");
    if (!track) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      if (lite) {
        if (bar) gsap.set(bar, { scaleX: 1 });
        return;
      }
      const travel = () => Math.max(0, track.scrollWidth - window.innerWidth + 40);
      gsap
        .timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${travel() + 160}`,
            scrub,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })
        .to(track, { x: () => -travel(), ease: "none", force3D: true }, 0)
        .to(bar, { scaleX: 1, ease: "none", force3D: true }, 0);
    });
    mm.add("(max-width: 1023px)", () => {
      if (bar) gsap.set(bar, { scaleX: 1 });
    });
    return () => mm.revert();
  });

  return (
    <section ref={root} className={`hs relative ${swipe ? "overflow-x-clip" : "overflow-hidden"}`} style={{ background: INK, color: IV }}>
      <div className="min-h-[100svh] flex flex-col justify-center py-12 sm:py-16 lg:py-20">
        <h2 className="dn-d font-extrabold text-3xl sm:text-5xl lg:text-6xl px-5 max-w-6xl mx-auto w-full leading-[1.02]">
          From commit to a map you can trust.
        </h2>

        <div className="mt-6 sm:mt-10 lg:mt-12 px-5 max-w-6xl mx-auto w-full">
          <div className="h-0.5 w-full bg-white/10">
            <div className="hs-bar h-1 origin-left" style={{ background: CORAL, transform: swipe ? "none" : "scaleX(0)" }} />
          </div>
        </div>

        <div
          className={`hs-track mt-8 sm:mt-10 lg:mt-12 flex gap-4 sm:gap-6 px-5 ${
            swipe
              ? "overflow-x-auto snap-x snap-mandatory scrollbar-none overscroll-x-contain"
              : "w-max max-lg:overflow-x-auto max-lg:snap-x max-lg:snap-mandatory max-lg:scrollbar-none"
          }`}
        >
          {STEPS.map(([t, d], i) => (
            <div
              key={t}
              className="w-[82vw] sm:w-[380px] lg:w-[420px] shrink-0 snap-center rounded-3xl p-6 sm:p-8 min-h-[240px] sm:min-h-[290px] lg:min-h-[320px] flex flex-col justify-between border border-white/10 shadow-2xl transform-gpu"
              style={{ background: i % 2 ? TEAL : "#16302d" }}
            >
              <span className="dn-d text-5xl sm:text-7xl font-extrabold" style={{ color: CORAL }}>0{i + 1}</span>
              <div>
                <h3 className="dn-d text-2xl sm:text-3xl font-extrabold">{t}</h3>
                <p className="mt-2.5 sm:mt-3 opacity-80 leading-relaxed text-sm sm:text-base">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
