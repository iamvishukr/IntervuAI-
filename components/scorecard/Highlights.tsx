"use client";

import { motion } from "framer-motion";

export default function Highlights({ strengths, improvements }: { strengths: string[]; improvements: string[] }) {
  return (
    <div className="mt-5 grid gap-5 md:grid-cols-2">
      {[
        { title: "What worked", items: strengths, color: "text-good", mark: "+" },
        { title: "Work on this", items: improvements, color: "text-warn", mark: "→" },
      ].map((block, i) => (
        <motion.div
          key={block.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 + i * 0.1, duration: 0.45 }}
          className="glass rounded-3xl p-6"
        >
          <p className={`eyebrow !text-[11px] ${block.color}`}>{block.title}</p>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed">
            {block.items.map((s, j) => (
              <li key={j} className="flex gap-2.5">
                <span className={`font-semibold ${block.color}`}>{block.mark}</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      ))}
    </div>
  );
}
