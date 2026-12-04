import { useRef } from "react";
import { BookOpen } from "lucide-react";
import useSectionAnim from "../useSectionAnim";
import { Head, Bullets, Panel, LiveBadge } from "../ui";
import { CORAL } from "../theme";

/* 05 · Repo DeepWiki. The card is revealed left to right, the icon spins in, the badge pops; reverses on scroll up. */
export default function DeepWikiSection() {
  const root = useRef(null);

  useSectionAnim(root, ({ gsap, st, $, lite }) => {
    const tl = gsap.timeline({ scrollTrigger: st($(".kn-wrap"), "top 82%") });
    (lite
      ? tl.from($(".kn-wrap"), { opacity: 0, y: 24, duration: 0.65, ease: "power3.out", force3D: true })
      : tl.fromTo(
          $(".kn-wrap"),
          { clipPath: "inset(0% 100% 0% 0% round 24px)", opacity: 0.6 },
          { clipPath: "inset(0% 0% 0% 0% round 24px)", opacity: 1, duration: 0.95, ease: "power3.out", force3D: true }
        )
    )
      .from($(".kn-icon"), { rotate: -180, scale: 0, duration: 0.65, ease: "back.out(1.8)", force3D: true }, "-=0.4")
      .from($(".kn-badge"), { scale: 0, duration: 0.45, ease: "back.out(2.4)", force3D: true }, "-=0.3");
  });

  return (
    <section ref={root} id="deepwiki" className="max-w-6xl mx-auto px-5 pb-16 sm:pb-24 lg:pb-28 scroll-mt-20">
      <Head n="05" eyebrow="Repo DeepWiki" l1="Verified Technical Wiki." l2="Zero hallucinations." />
      <div className="mt-10 sm:mt-12 grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
        <Bullets items={[
          "Auto-synthesizes 5 structured chapters directly from verified repository files",
          "Generates clean Mermaid flowcharts, architecture diagrams, and data dictionaries",
          "Enforces strict evidence citations (Evidence: filepath) ensuring zero hallucinated code",
          "1-click Markdown export and real-time chapter re-synthesis",
        ]} />
        <div className="kn-wrap transform-gpu">
          <Panel>
            <div className="flex items-center justify-between gap-3">
              <BookOpen className="kn-icon h-6 w-6" style={{ color: CORAL }} aria-hidden="true" />
              <LiveBadge className="kn-badge" />
            </div>
            <h3 className="dn-d font-extrabold text-2xl mt-5">Multi-Chapter Technical DeepWiki</h3>
            <p className="mt-2 opacity-75 leading-relaxed">
              Automated technical documentation covering High-Level Architecture, Request Lifecycles, Data Layers, Setup, and Security Lifecycles with verified file evidence.
            </p>
          </Panel>
        </div>
      </div>
    </section>
  );
}