import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Btn } from "../ui";
import { IV, TEAL, CORAL, GITHUB_URL } from "../theme";

/* Closing call to action. Pure GPU scale & opacity tied to scroll, so it stays 60/120fps and reverses smoothly. */
export default function Cta() {
  const ref = useRef(null);
  const calm = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.45, 1], [0.75, 0.95, 1]);

  return (
    <section ref={ref} className="px-3 sm:px-5 pb-8">
      <motion.div
        style={{ scale: calm ? 1 : scale, opacity: calm ? 1 : opacity, background: TEAL, color: IV }}
        className="max-w-6xl mx-auto rounded-[1.75rem] sm:rounded-[2.25rem] px-5 sm:px-8 py-16 sm:py-24 lg:py-32 text-center relative overflow-hidden shadow-2xl transform-gpu will-change-transform"
      >
        <motion.div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-64 w-64 sm:h-80 sm:w-80 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl pointer-events-none will-change-transform"
          style={{ background: CORAL, opacity: 0.25 }}
          animate={calm ? undefined : { scale: [1, 1.22, 1] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        <p className="dn-m relative z-10 text-xs uppercase tracking-widest opacity-70 mb-4 sm:mb-6">Understand the system behind the code</p>
        <h2 className="dn-d relative z-10 font-extrabold text-3xl sm:text-5xl lg:text-7xl leading-[1]">
          Stop guessing<br />what a change breaks.
        </h2>
        <div className="relative z-10 mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <Btn to="/register">Connect your first repo</Btn>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full px-6 sm:px-7 h-[52px] text-sm sm:text-base font-semibold border hover:bg-white/10 transition-colors"
            style={{ borderColor: `${IV}66` }}
          >
            View on GitHub <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </motion.div>
    </section>
  );
}