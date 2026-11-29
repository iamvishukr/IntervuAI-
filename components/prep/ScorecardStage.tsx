"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ScoreRing, { scoreTone } from "@/components/ScoreRing";
import Confetti from "@/components/ui/Confetti";
import type { GeneratedQuestion, InterviewFeedback } from "@/lib/types";

const READINESS_STYLE: Record<InterviewFeedback["readiness"], string> = {
  Ready: "!border-good/40 !bg-good/15 text-good",
  "Almost ready": "!border-cyan/40 !bg-cyan/10 text-cyan",
  "Needs practice": "!border-warn/40 !bg-warn/10 text-warn",
  "Not yet": "!border-bad/40 !bg-bad/10 text-bad",
};

function toMarkdown(feedback: InterviewFeedback, questions: GeneratedQuestion[]) {
  const q = (id: number) => questions.find((x) => x.id === id);
  return [
    `# IntervuAI scorecard — ${feedback.overallScore}/100 (${feedback.readiness})`,
    "",
    feedback.verdict,
    "",
    "## Skills",
    ...feedback.categories.map((c) => `- **${c.name}: ${c.score}/10** — ${c.comment}`),
    "",
    "## What worked",
    ...feedback.strengths.map((s) => `- ${s}`),
    "",
    "## Work on this",
    ...feedback.improvements.map((s) => `- ${s}`),
    "",
    "## Question by question",
    ...feedback.questionReviews.flatMap((r) => [
      `### Q${r.questionId}. ${q(r.questionId)?.question ?? ""} — ${r.score}/10`,
      `- What you said: ${r.summary}`,
      `- Fix: ${r.feedback}`,
      `- Stronger answer: ${r.strongerAnswer}`,
      "",
    ]),
  ].join("\n");
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          setCopied(false);
        }
      }}
      className="focus-ring rounded-md px-2 py-1 text-xs font-medium text-violet-soft hover:bg-violet/10"
    >
      {copied ? "Copied ✓" : "Copy"}
    </button>
  );
}

export default function ScorecardStage({
  feedback,
  questions,
  onPracticeAgain,
  onNewSession,
}: {
  feedback: InterviewFeedback;
  questions: GeneratedQuestion[];
  onPracticeAgain: () => void;
  onNewSession: () => void;
}) {
  const [open, setOpen] = useState<number | null>(feedback.questionReviews[0]?.questionId ?? null);
  const celebrate = feedback.overallScore >= 75;

  function download() {
    const blob = new Blob([toMarkdown(feedback, questions)], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `intervuai-scorecard-${feedback.overallScore}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="pb-20"
    >
      <p className="eyebrow">Step 3 · Your scorecard</p>

      {/* Hero */}
      <div className="glass gradient-border relative mt-4 flex flex-col items-center gap-8 overflow-hidden rounded-3xl p-8 md:flex-row md:p-10">
        {celebrate && <Confetti />}
        <ScoreRing score={feedback.overallScore} label={feedback.readiness} />
        <div className="text-center md:text-left">
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, type: "spring", stiffness: 300, damping: 18 }}
            className={`chip !px-3.5 !py-1.5 text-sm font-semibold ${READINESS_STYLE[feedback.readiness]}`}
          >
            {feedback.readiness}
          </motion.span>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="mt-4 max-w-2xl font-display text-2xl font-semibold leading-snug sm:text-3xl"
          >
            {feedback.verdict}
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start"
          >
            <button onClick={onPracticeAgain} className="btn-primary">
              Practice again with new questions
            </button>
            <button onClick={download} className="btn-secondary">
              Download report
            </button>
            <button onClick={onNewSession} className="btn-secondary">
              New role
            </button>
          </motion.div>
        </div>
      </div>

      {/* Skills */}
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {feedback.categories.map((c, i) => {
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

      {/* Strengths & improvements */}
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {[
          { title: "What worked", items: feedback.strengths, color: "text-good", mark: "+" },
          { title: "Work on this", items: feedback.improvements, color: "text-warn", mark: "→" },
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

      {/* Question by question */}
      {feedback.questionReviews.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.45 }} className="mt-10">
          <h2 className="font-display text-2xl font-semibold">Question by question</h2>
          <p className="mt-1 text-sm text-muted">Open a question to see what to fix and a stronger answer written from your background.</p>
          <div className="mt-5 space-y-3">
            {feedback.questionReviews.map((r) => {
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
      )}
    </motion.section>
  );
}
