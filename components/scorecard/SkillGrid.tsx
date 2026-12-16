"use client";

import { motion } from "framer-motion";
import { scoreTone } from "@/components/scorecard/ScoreRing";
import type { FeedbackCategory } from "@/lib/types";

export default function SkillGrid({ categories }: { categories: FeedbackCategory[] }) {
  return (
    <div className="mt-5 grid gap-5 md:grid-cols-2">
      {categories.map((c, i) => {
        const tone = scoreTone(c.score * 10);
        return (
          <motion.div
            key={c.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="glass rounded-3xl p-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-semibold">{c.name}</span>
              <span className={`font-display text-lg font-semibold ${tone.text}`}>
                {c.score}
                <span className="text-sm text-muted">/10</span>
              </span>
            </div>
            <div className="mb-3 h-2 overflow-hidden rounded-full bg-line/10">
              <motion.div
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${tone.from}, ${tone.to})` }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, c.score * 10)}%` }}
                transition={{ delay: 0.6 + i * 0.1, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <p className="text-sm leading-relaxed text-muted">{c.comment}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
