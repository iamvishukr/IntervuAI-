"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { scoreTone } from "@/components/scorecard/ScoreRing";
import CopyButton from "@/components/ui/CopyButton";
import type { GeneratedQuestion, QuestionReview } from "@/lib/types";

export default function QuestionReviews({ reviews, questions }: { reviews: QuestionReview[]; questions: GeneratedQuestion[] }) {
  const [open, setOpen] = useState<number | null>(reviews[0]?.questionId ?? null);
  if (reviews.length === 0) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.45 }} className="mt-10">
      <h2 className="font-display text-2xl font-semibold">Question by question</h2>
      <p className="mt-1 text-sm text-muted">Open a question to see what to fix and a stronger answer written from your background.</p>
      <div className="mt-5 space-y-3">
        {reviews.map((r) => {
          const q = questions.find((x) => x.id === r.questionId);
          const isOpen = open === r.questionId;
          const tone = scoreTone(r.score * 10);
          return (
            <div key={r.questionId} className="glass overflow-hidden rounded-2xl">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : r.questionId)}
                aria-expanded={isOpen}
                className="focus-ring flex w-full items-center gap-4 p-4 text-left sm:p-5"
              >
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display font-semibold ${tone.text}`} style={{ background: `${tone.from}1f` }}>
                  {r.score}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
                    Q{r.questionId} · {q?.category ?? "Question"}
                  </span>
                  <span className="mt-0.5 block text-sm font-medium leading-snug">{q?.question ?? "Question"}</span>
                </span>
                <motion.svg animate={{ rotate: isOpen ? 180 : 0 }} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-muted" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </motion.svg>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="grid gap-4 border-t hairline p-5 text-sm leading-relaxed md:grid-cols-2">
                      <div className="space-y-4">
                        <div>
                          <p className="eyebrow">What you said</p>
                          <p className="mt-1">{r.summary}</p>
                        </div>
                        <div>
                          <p className="eyebrow">What to fix</p>
                          <p className="mt-1">{r.feedback}</p>
                        </div>
                        {q?.lookingFor && (
                          <div>
                            <p className="eyebrow">What interviewers look for</p>
                            <p className="mt-1 text-muted">{q.lookingFor}</p>
                          </div>
                        )}
                      </div>
                      <div className="gradient-border rounded-2xl bg-violet/5 p-4">
                        <div className="flex items-center justify-between">
                          <p className="eyebrow !text-cyan">Stronger answer</p>
                          <CopyButton text={r.strongerAnswer} />
                        </div>
                        <p className="mt-2">{r.strongerAnswer}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
