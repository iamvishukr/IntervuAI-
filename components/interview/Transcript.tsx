"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Dots from "@/components/interview/Dots";
import type { InterviewProgress } from "@/lib/interview-progress";

interface Props {
  progress: InterviewProgress;
  total: number;
  streaming: boolean;
  scoring: boolean;
  error: string;
  onRetry: () => void;
  onDismissError: () => void;
  onEnd: () => void;
}

export default function Transcript({ progress, total, streaming, scoring, error, onRetry, onDismissError, onEnd }: Props) {
  const { turns, ended } = progress;
  const last = turns[turns.length - 1];
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const toBottom = () =>
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    toBottom();
    // Banners animate in, so scroll again once they have their full height.
    const t = window.setTimeout(toBottom, 450);
    return () => window.clearTimeout(t);
  }, [turns.length, last?.text, error, ended]);

  return (
    <div ref={scrollRef} className="nice-scroll min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-6 sm:px-6" aria-live="polite">
      {turns.length === 0 && (
        <div className="flex items-center gap-3 text-sm text-muted">
          <Dots /> Alex is joining the room…
        </div>
      )}
      {turns.map((t, i) =>
        t.role === "assistant" ? (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-w-[88%] items-start gap-3"
          >
            <span className="mt-1 h-8 w-8 shrink-0 rounded-full bg-[radial-gradient(circle_at_32%_28%,#fff,#a78bfa_35%,#7c3aed_65%,#3b0764)] shadow-glow" aria-hidden="true" />
            <div className="rounded-2xl rounded-tl-md border hairline bg-raised/70 px-4 py-3">
              <p className="mb-1 text-xs font-semibold text-violet-soft">Alex</p>
              <p className="whitespace-pre-wrap text-[15px] leading-relaxed">
                {t.text}
                {streaming && i === turns.length - 1 && t.text && (
                  <span className="ml-0.5 inline-block h-4 w-[2px] animate-blink bg-violet align-middle" />
                )}
                {streaming && i === turns.length - 1 && !t.text && <Dots />}
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="ml-auto max-w-[85%] rounded-2xl rounded-tr-md bg-gradient-to-br from-violet-deep to-fuchsia-deep px-4 py-3 text-white shadow-glow"
          >
            <p className="mb-1 text-xs font-semibold text-white/70">You</p>
            <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{t.text}</p>
          </motion.div>
        )
      )}
      {streaming && last?.role === "user" && (
        <div className="flex items-center gap-3 pl-11 text-sm text-muted">
          <Dots />
        </div>
      )}

      <AnimatePresence>
        {ended && !streaming && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className="gradient-border rounded-2xl bg-violet/10 p-5 text-center"
          >
            <p className="font-display text-lg font-semibold">That&rsquo;s a wrap 🎉</p>
            <p className="mt-1 text-sm text-muted">You answered all {total} questions. Your scorecard is ready to generate.</p>
            <button onClick={onEnd} disabled={scoring} className="btn-primary mt-4">
              {scoring ? "Scoring your answers…" : "See my scorecard"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-bad/40 bg-bad/10 px-4 py-3 text-sm"
          >
            <span className="text-bad">{error}</span>
            <span className="flex gap-2">
              <button onClick={onRetry} className="btn-secondary !px-3 !py-1.5 !text-xs">
                Retry
              </button>
              <button onClick={onDismissError} className="btn-secondary !px-3 !py-1.5 !text-xs" aria-label="Dismiss error">
                ✕
              </button>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
