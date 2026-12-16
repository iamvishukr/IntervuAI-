"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import Orb from "@/components/ui/Orb";
import TypingTurn from "./TypingTurn";

/** The hero's signature visual: a live interview room card that tilts toward the cursor. */
export default function InterviewPreview() {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { stiffness: 150, damping: 18 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-10, 10]), { stiffness: 150, damping: 18 });

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-md [perspective:1200px]"
      onPointerMove={(e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left) / r.width - 0.5);
        y.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      aria-hidden="true"
    >
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className="glass gradient-border relative rounded-3xl p-6">
        <div className="mb-5 flex items-center justify-between">
          <span className="chip">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-live" /> Live · Q3 of 6
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Behavioral</span>
        </div>
        <div className="flex items-start gap-4">
          <Orb state="speaking" size={56} />
          <div className="min-w-0 flex-1">
            <p className="mb-1.5 text-sm font-semibold">Alex · Interviewer</p>
            <TypingTurn />
          </div>
        </div>
        <div className="mt-6 flex items-center gap-3 rounded-2xl border hairline bg-canvas/50 px-4 py-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-live/15 text-live">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3" />
            </svg>
          </span>
          <div className="flex h-6 flex-1 items-center gap-[3px]">
            {Array.from({ length: 28 }).map((_, i) => (
              <span
                key={i}
                className="w-[3px] flex-1 origin-center animate-wave rounded-full bg-gradient-to-t from-violet to-cyan"
                style={{ height: `${30 + ((i * 37) % 70)}%`, animationDelay: `${(i % 7) * 0.09}s` }}
              />
            ))}
          </div>
          <span className="font-mono text-[11px] text-muted">0:42</span>
        </div>
      </motion.div>

      {/* Floating score chips */}
      <motion.div
        style={{ x: useTransform(x, [-0.5, 0.5], [-14, 14]), y: useTransform(y, [-0.5, 0.5], [-10, 10]) }}
        className="glass absolute -left-10 top-28 hidden animate-float rounded-2xl px-4 py-3 sm:block"
      >
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Communication</p>
        <p className="font-display text-xl font-semibold text-good">8.5</p>
      </motion.div>
      <motion.div
        style={{ x: useTransform(x, [-0.5, 0.5], [16, -16]), y: useTransform(y, [-0.5, 0.5], [12, -12]) }}
        className="glass absolute -bottom-7 -right-4 hidden rounded-2xl px-4 py-3 sm:block"
      >
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Overall</p>
        <p className="font-display text-xl font-semibold">
          <span className="text-gradient">82</span>
          <span className="text-sm text-muted"> / 100</span>
        </p>
      </motion.div>
    </motion.div>
  );
}
