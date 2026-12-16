"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const R = 64;
const CIRC = 2 * Math.PI * R;

export function scoreTone(score: number): { from: string; to: string; text: string } {
  if (score >= 75) return { from: "#34D399", to: "#22D3EE", text: "text-good" };
  if (score >= 55) return { from: "#8B5CF6", to: "#22D3EE", text: "text-violet-soft" };
  if (score >= 40) return { from: "#FBBF24", to: "#F472B6", text: "text-warn" };
  return { from: "#FB7185", to: "#F472B6", text: "text-bad" };
}

export default function ScoreRing({ score, label }: { score: number; label?: string }) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(reduce ? clamped : 0);
  const tone = scoreTone(clamped);

  useEffect(() => {
    if (reduce) {
      setDisplay(clamped);
      return;
    }
    const duration = 1500;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setDisplay(Math.round((1 - Math.pow(1 - t, 3)) * clamped));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [clamped, reduce]);

  return (
    <div className="relative h-44 w-44 shrink-0" role="img" aria-label={`Overall score ${clamped} out of 100${label ? `, ${label}` : ""}`}>
      <div className="absolute inset-4 rounded-full blur-2xl" style={{ background: `radial-gradient(circle, ${tone.from}55, transparent 70%)` }} />
      <svg viewBox="0 0 160 160" className="relative h-full w-full -rotate-90">
        <defs>
          <linearGradient id="score-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={tone.from} />
            <stop offset="100%" stopColor={tone.to} />
          </linearGradient>
        </defs>
        <circle cx="80" cy="80" r={R} fill="none" stroke="currentColor" className="text-line/10" strokeWidth="11" />
        <motion.circle
          cx="80"
          cy="80"
          r={R}
          fill="none"
          stroke="url(#score-grad)"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          initial={{ strokeDashoffset: CIRC }}
          animate={{ strokeDashoffset: CIRC * (1 - clamped / 100) }}
          transition={{ duration: reduce ? 0 : 1.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-5xl font-semibold tabular-nums">{display}</span>
        <span className="text-xs text-muted">out of 100</span>
      </div>
    </div>
  );
}
