"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Orb from "@/components/ui/Orb";

const LINES = [
  "Reading your resume…",
  "Studying the job post…",
  "Spotting the gaps between them…",
  "Writing questions just for you…",
  "Briefing Alex, your interviewer…",
];

export default function GeneratingStage() {
  const [line, setLine] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setLine((l) => Math.min(l + 1, LINES.length - 1)), 1700);
    return () => clearInterval(t);
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.4 }}
      className="flex flex-1 flex-col items-center justify-center py-20 text-center"
      aria-live="polite"
    >
      <div className="relative flex h-48 w-48 items-center justify-center">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute rounded-full border border-violet/30"
            style={{ width: 120 + i * 40, height: 120 + i * 40 }}
            animate={{ rotate: i % 2 ? -360 : 360 }}
            transition={{ repeat: Infinity, ease: "linear", duration: 10 + i * 4 }}
          >
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-cyan shadow-[0_0_12px_#22D3EE]" />
          </motion.span>
        ))}
        <Orb state="thinking" size={104} />
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={line}
          initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
          transition={{ duration: 0.35 }}
          className="mt-10 font-display text-2xl font-semibold"
        >
          {LINES[line]}
        </motion.p>
      </AnimatePresence>
      <div className="mt-6 h-1.5 w-64 overflow-hidden rounded-full bg-line/10">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-violet via-fuchsia to-cyan"
          initial={{ width: "6%" }}
          animate={{ width: "92%" }}
          transition={{ duration: 9, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <p className="mt-3 text-sm text-muted">Usually takes 5–10 seconds</p>
    </motion.section>
  );
}
