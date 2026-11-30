"use client";

import { motion } from "framer-motion";

const STEPS = ["Brief", "Interview", "Scorecard"];

export default function Stepper({ current }: { current: 0 | 1 | 2 }) {
  return (
    <ol className="flex items-center gap-2" aria-label={`Step ${current + 1} of 3: ${STEPS[current]}`}>
      {STEPS.map((label, i) => {
        const done = current > i;
        const active = current === i;
        return (
          <li key={label} className="flex items-center gap-2">
            {i > 0 && (
              <span className="relative h-[2px] w-6 overflow-hidden rounded-full bg-line/10 sm:w-10" aria-hidden="true">
                <motion.span
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-violet to-cyan"
                  initial={false}
                  animate={{ width: current >= i ? "100%" : "0%" }}
                  transition={{ duration: 0.6, ease: "easeInOut" }}
                />
              </span>
            )}
            <span className="flex items-center gap-2">
              <motion.span
                initial={false}
                animate={{ scale: active ? 1.08 : 1 }}
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold transition-colors duration-300 ${
                  done || active
                    ? "bg-gradient-to-br from-violet-deep to-fuchsia-deep text-white shadow-glow"
                    : "border hairline bg-raised text-muted"
                }`}
              >
                {done ? "✓" : i + 1}
              </motion.span>
              <span className={`hidden text-xs font-medium sm:inline ${active ? "text-ink" : "text-muted"}`}>{label}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
