"use client";

import { motion } from "framer-motion";
import type { InterviewProgress } from "@/lib/interview-progress";

interface Props {
  progress: InterviewProgress;
  total: number;
  streaming: boolean;
  scoring: boolean;
  editorOpen: boolean;
  onOpenEditor: () => void;
  onEnd: () => void;
}

export default function ConversationHeader({ progress, total, streaming, scoring, editorOpen, onOpenEditor, onEnd }: Props) {
  const { answered, answeredCount, currentQ, ended } = progress;
  return (
    <div className="flex items-center justify-between gap-4 border-b hairline px-5 py-3.5">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-sm">
          <span className="h-2 w-2 animate-pulse rounded-full bg-live" />
          <span className="font-medium">{ended ? "Interview complete" : `Question ${Math.min(currentQ, total)} of ${total}`}</span>
        </div>
        <div className="mt-2 h-1.5 max-w-xs overflow-hidden rounded-full bg-line/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-violet via-fuchsia to-cyan"
            animate={{ width: `${(answeredCount / Math.max(total, 1)) * 100}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {!editorOpen && (
          <button onClick={onOpenEditor} className="btn-secondary !px-4">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
            </svg>
            <span className="hidden sm:inline">Code editor</span>
            <span className="sr-only sm:hidden">Open code editor</span>
          </button>
        )}
        <button
          onClick={onEnd}
          disabled={streaming || answered.size === 0 || scoring}
          className={ended ? "btn-primary" : "btn-secondary hover:!border-bad/60 hover:!text-bad"}
        >
          {scoring ? "Scoring…" : ended ? "See my scorecard" : "End & score"}
        </button>
      </div>
    </div>
  );
}
