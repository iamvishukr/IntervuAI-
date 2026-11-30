"use client";

import { motion, useReducedMotion } from "framer-motion";

export type OrbState = "idle" | "thinking" | "speaking" | "listening";

const LABEL: Record<OrbState, string> = {
  idle: "Waiting",
  thinking: "Thinking",
  speaking: "Speaking",
  listening: "Listening",
};

/**
 * The interviewer's "face": a glowing gradient sphere whose motion tells you
 * what Alex is doing — breathing when idle, spinning when thinking,
 * pulsing when speaking, and ringed in pink while listening to you.
 */
export default function Orb({ state = "idle", size = 96 }: { state?: OrbState; size?: number }) {
  const reduce = useReducedMotion();
  const active = state !== "idle";

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`Interviewer: ${LABEL[state]}`}>
      {/* Expanding rings while speaking or listening */}
      {(state === "speaking" || state === "listening") && !reduce && (
        <>
          {[0, 0.6, 1.2].map((delay) => (
            <span
              key={delay}
              className={`absolute inset-0 animate-pulseRing rounded-full border-2 ${state === "listening" ? "border-live/60" : "border-violet/60"}`}
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
        </>
      )}

      {/* Conic halo that spins while thinking */}
      <motion.div
        className="absolute -inset-1.5 rounded-full opacity-80 blur-[6px]"
        style={{
          background:
            state === "listening"
              ? "conic-gradient(from 0deg, #f472b6, #8b5cf6, #f472b6)"
              : "conic-gradient(from 0deg, #8b5cf6, #22d3ee, #d946ef, #8b5cf6)",
        }}
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ repeat: Infinity, ease: "linear", duration: state === "thinking" ? 2.2 : 9 }}
      />

      {/* Core sphere */}
      <motion.div
        className="absolute inset-0 overflow-hidden rounded-full"
        style={{
          background:
            "radial-gradient(circle at 32% 28%, #ffffff 0%, #e9d5ff 10%, #a78bfa 32%, #7c3aed 58%, #3b0764 100%)",
          boxShadow: "inset -8px -10px 24px rgba(30,0,60,0.55), 0 10px 40px -8px rgba(139,92,246,0.7)",
        }}
        animate={
          reduce
            ? undefined
            : state === "speaking"
              ? { scale: [1, 1.06, 0.98, 1.04, 1] }
              : { scale: active ? [1, 1.03, 1] : [1, 1.02, 1] }
        }
        transition={{ repeat: Infinity, duration: state === "speaking" ? 0.9 : 3.2, ease: "easeInOut" }}
      >
        {/* Inner swirl */}
        <motion.div
          className="absolute -inset-1/4 opacity-60 mix-blend-screen"
          style={{
            background:
              "conic-gradient(from 90deg at 50% 50%, transparent 0deg, rgba(34,211,238,0.65) 70deg, transparent 140deg, rgba(244,114,182,0.55) 230deg, transparent 300deg)",
          }}
          animate={reduce ? undefined : { rotate: -360 }}
          transition={{ repeat: Infinity, ease: "linear", duration: state === "thinking" ? 3 : 12 }}
        />
      </motion.div>
    </div>
  );
}

export { LABEL as ORB_LABEL };
