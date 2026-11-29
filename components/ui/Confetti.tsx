"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";

const COLORS = ["#8B5CF6", "#22D3EE", "#F472B6", "#34D399", "#FBBF24"];

/** A one-shot burst of confetti for strong scores. */
export default function Confetti({ count = 46 }: { count?: number }) {
  const reduce = useReducedMotion();
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.2;
        const dist = 140 + ((i * 53) % 160);
        return {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 80,
          rotate: (i * 97) % 360,
          color: COLORS[i % COLORS.length],
          w: 6 + (i % 3) * 3,
          h: i % 2 ? 6 : 12,
          delay: (i % 6) * 0.02,
        };
      }),
    [count]
  );
  if (reduce) return null;
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2 z-20" aria-hidden="true">
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute rounded-[2px]"
          style={{ width: p.w, height: p.h, background: p.color }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.6 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 220], opacity: [1, 1, 0], rotate: p.rotate + 360, scale: 1 }}
          transition={{ duration: 1.8, delay: 0.6 + p.delay, ease: [0.16, 1, 0.3, 1] }}
        />
      ))}
    </div>
  );
}
