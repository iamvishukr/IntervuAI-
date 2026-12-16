"use client";

import { motion } from "framer-motion";

export default function ScorePreview() {
  const bars = [
    { name: "Communication", v: 8 },
    { name: "Technical depth", v: 7 },
    { name: "Structure (STAR)", v: 6 },
    { name: "Role fit", v: 9 },
  ];
  return (
    <div className="glass grid gap-8 rounded-3xl p-8 md:grid-cols-[auto_1fr] md:items-center">
      <div className="relative mx-auto h-40 w-40">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <defs>
            <linearGradient id="pv" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" className="text-line/10" strokeWidth="10" />
          <motion.circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            stroke="url(#pv)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 50}
            initial={{ strokeDashoffset: 2 * Math.PI * 50 }}
            whileInView={{ strokeDashoffset: 2 * Math.PI * 50 * (1 - 0.82) }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-4xl font-semibold">82</span>
          <span className="text-xs text-muted">Almost ready</span>
        </div>
      </div>
      <div className="space-y-4">
        {bars.map((b, i) => (
          <div key={b.name}>
            <div className="mb-1.5 flex justify-between text-sm">
              <span>{b.name}</span>
              <span className="font-mono text-muted">{b.v}/10</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-line/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-violet via-fuchsia to-cyan"
                initial={{ width: 0 }}
                whileInView={{ width: `${b.v * 10}%` }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + i * 0.12, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        ))}
        <div className="rounded-2xl border hairline bg-canvas/50 p-4 text-sm leading-relaxed">
          <p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-cyan">Stronger answer</p>
          “I profiled the table, virtualized rows and moved filtering server-side — interaction time dropped from ~900ms to under 100ms.”
        </div>
      </div>
    </div>
  );
}
