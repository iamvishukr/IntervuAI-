"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { SAMPLE_TURNS } from "./content";

export default function TypingTurn() {
  const reduce = useReducedMotion();
  const [q, setQ] = useState(0);
  const [chars, setChars] = useState(reduce ? SAMPLE_TURNS[0].length : 0);
  useEffect(() => {
    if (reduce) return;
    const full = SAMPLE_TURNS[q];
    if (chars < full.length) {
      const t = setTimeout(() => setChars((c) => c + 1), 28);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setChars(0);
      setQ((n) => (n + 1) % SAMPLE_TURNS.length);
    }, 3200);
    return () => clearTimeout(t);
  }, [chars, q, reduce]);
  const typing = chars < SAMPLE_TURNS[q].length;
  return (
    <div>
      <p className="min-h-[4.5rem] text-[15px] leading-relaxed text-ink">
        {SAMPLE_TURNS[q].slice(0, chars)}
        <span className="ml-0.5 inline-block h-4 w-[2px] animate-blink bg-violet align-middle" />
      </p>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
        {typing ? "Alex is speaking…" : "Your turn"}
      </p>
    </div>
  );
}
