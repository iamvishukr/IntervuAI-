"use client";

import { AnimatePresence, motion } from "framer-motion";
import Orb, { ORB_LABEL, type OrbState } from "@/components/ui/Orb";
import type { InterviewSettings } from "@/lib/types";

interface Props {
  orbState: OrbState;
  ended: boolean;
  settings: InterviewSettings;
  elapsed: string;
  /** Null when the browser can't read aloud. */
  readAloud: { on: boolean; toggle: () => void } | null;
}

export default function InterviewerCard({ orbState, ended, settings, elapsed, readAloud }: Props) {
  return (
    <div className="glass gradient-border rounded-3xl p-5">
      <div className="flex items-center gap-4">
        <Orb state={orbState} size={72} />
        <div className="min-w-0">
          <p className="font-display text-lg font-semibold">Alex</p>
          <p className="text-sm text-muted">Your interviewer</p>
          <AnimatePresence mode="wait">
            <motion.p
              key={orbState}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className={`mt-1 font-mono text-[11px] uppercase tracking-widest ${orbState === "listening" ? "text-live" : orbState === "idle" ? "text-muted" : "text-violet-soft"}`}
            >
              {orbState === "idle" ? (ended ? "Interview complete" : "Your turn") : ORB_LABEL[orbState]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <span className="chip capitalize">{settings.difficulty}</span>
        <span className="chip capitalize">{settings.focus === "technical" ? "Technical" : settings.focus}</span>
        <span className="chip font-mono">⏱ {elapsed}</span>
      </div>
      {readAloud && (
        <label className="mt-4 flex cursor-pointer items-center justify-between gap-3 rounded-xl border hairline bg-canvas/40 px-3 py-2.5 text-sm">
          <span>Read questions aloud</span>
          <button
            type="button"
            role="switch"
            aria-checked={readAloud.on}
            onClick={readAloud.toggle}
            className={`focus-ring relative h-6 w-11 rounded-full transition-colors ${readAloud.on ? "bg-violet" : "bg-line/20"}`}
          >
            <motion.span
              layout
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow ${readAloud.on ? "left-[22px]" : "left-0.5"}`}
            />
          </button>
        </label>
      )}
    </div>
  );
}
