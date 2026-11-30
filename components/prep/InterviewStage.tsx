"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Orb, { ORB_LABEL, type OrbState } from "@/components/ui/Orb";
import { parseTurn } from "@/lib/turns";
import { useDictation, useReadAloud } from "@/lib/useSpeech";
import type { ChatMessage, GeneratedQuestion, InterviewSettings } from "@/lib/types";

interface Props {
  questions: GeneratedQuestion[];
  /** Conversation without the hidden kickoff message. */
  messages: ChatMessage[];
  streaming: boolean;
  scoring: boolean;
  error: string;
  settings: InterviewSettings;
  startedAt: number;
  onSend: (text: string) => void;
  onStop: () => void;
  onRetry: () => void;
  onDismissError: () => void;
  onEnd: () => void;
}

function useElapsed(since: number) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.floor((now - since) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function Dots() {
  return (
    <span className="inline-flex items-center gap-1 py-1" aria-label="Alex is thinking">
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-1.5 w-1.5 animate-dot rounded-full bg-violet" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </span>
  );
}

export default function InterviewStage(p: Props) {
  const [draft, setDraft] = useState("");
  const [readAloud, setReadAloud] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const elapsed = useElapsed(p.startedAt);
  const tts = useReadAloud();
  const dictation = useDictation((text) => setDraft((d) => (d ? `${d.trimEnd()} ${text}` : text)));

  /* ---------- Derive interview progress from the turn markers ---------- */
  const { turns, currentQ, answered, ended } = useMemo(() => {
    let q = 0;
    let done = false;
    const answeredSet = new Set<number>();
    const parsed = p.messages.map((m) => {
      if (m.role === "assistant") {
        const t = parseTurn(m.content);
        if (t.questionId) q = t.questionId;
        else if (!q && !t.ended && t.text) q = 1; // unmarked opening turn asks Q1
        if (t.ended) done = true;
        return { role: m.role, text: t.text, pending: t.pendingMarker, q };
      }
      if (q) answeredSet.add(q);
      return { role: m.role, text: m.content, pending: false, q };
    });
    return { turns: parsed, currentQ: q || 1, answered: answeredSet, ended: done };
  }, [p.messages]);

  const total = p.questions.length;
  const answeredCount = ended ? total : answered.size;
  const last = turns[turns.length - 1];
  const waitingForFirstToken = p.streaming && (!last || last.role === "user" || !last.text);

  const orbState: OrbState = dictation.listening
    ? "listening"
    : waitingForFirstToken
      ? "thinking"
      : p.streaming || tts.speaking
        ? "speaking"
        : "idle";

  /* ---------- Effects ---------- */
  useEffect(() => {
    const toBottom = () =>
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    toBottom();
    // Banners animate in, so scroll again once they have their full height.
    const t = window.setTimeout(toBottom, 450);
    return () => window.clearTimeout(t);
  }, [turns.length, last?.text, p.error, ended]);

  // Read the interviewer's turn aloud once it has finished streaming.
  const wasStreaming = useRef(false);
  useEffect(() => {
    if (wasStreaming.current && !p.streaming && readAloud && last?.role === "assistant" && last.text) {
      tts.speak(last.text);
    }
    if (!wasStreaming.current && p.streaming) tts.cancel();
    wasStreaming.current = p.streaming;
  }, [p.streaming, readAloud, last, tts]);

  // Put the cursor back in the answer box when it's the candidate's turn.
  useEffect(() => {
    if (!p.streaming && !ended) inputRef.current?.focus();
  }, [p.streaming, ended]);

  function send() {
    const text = draft.trim();
    if (!text || p.streaming || p.scoring || ended) return;
    if (dictation.listening) dictation.stop();
    tts.cancel();
    setDraft("");
    p.onSend(text);
  }

  const canType = !p.streaming && !p.scoring && !ended;
  const answerWords = draft.trim() ? draft.trim().split(/\s+/).length : 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="grid min-h-0 flex-1 gap-5 lg:h-[calc(100dvh-8.5rem)] lg:flex-none lg:grid-cols-[300px_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]"
    >
      {/* ---------------- Sidebar ---------------- */}
      <aside className="nice-scroll flex min-h-0 flex-col gap-5 lg:overflow-y-auto lg:pr-1">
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
            <span className="chip capitalize">{p.settings.difficulty}</span>
            <span className="chip capitalize">{p.settings.focus === "technical" ? "Technical" : p.settings.focus}</span>
            <span className="chip font-mono">⏱ {elapsed}</span>
          </div>
          {tts.supported && (
            <label className="mt-4 flex cursor-pointer items-center justify-between gap-3 rounded-xl border hairline bg-canvas/40 px-3 py-2.5 text-sm">
              <span>Read questions aloud</span>
              <button
                type="button"
                role="switch"
                aria-checked={readAloud}
                onClick={() => {
                  setReadAloud((r) => !r);
                  tts.cancel();
                }}
                className={`focus-ring relative h-6 w-11 rounded-full transition-colors ${readAloud ? "bg-violet" : "bg-line/20"}`}
              >
                <motion.span
                  layout
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow ${readAloud ? "left-[22px]" : "left-0.5"}`}
                />
              </button>
            </label>
          )}
        </div>

        <div className="glass hidden rounded-3xl p-5 lg:block">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold">Questions</p>
            <span className="font-mono text-xs text-muted">
              {answeredCount}/{total}
            </span>
          </div>
          <ol className="space-y-2">
            {p.questions.map((q) => {
              const isDone = answered.has(q.id) && (q.id < currentQ || ended);
              const isCurrent = !ended && q.id === currentQ;
              return (
                <li
                  key={q.id}
                  className={`flex items-start gap-3 rounded-xl p-2.5 transition-colors duration-300 ${isCurrent ? "bg-violet/10 ring-1 ring-violet/30" : ""}`}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                      isDone
                        ? "bg-good/15 text-good"
                        : isCurrent
                          ? "bg-gradient-to-br from-violet-deep to-fuchsia-deep text-white"
                          : "border hairline text-muted"
                    }`}
                  >
                    {isDone ? "✓" : q.id}
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted">{q.category}</p>
                    <p className={`mt-0.5 text-xs leading-snug ${isCurrent ? "text-ink" : "text-muted"}`}>
                      {isDone || isCurrent ? q.question : "Revealed when Alex asks it"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </aside>

      {/* ---------------- Conversation ---------------- */}
      <div className="glass flex h-[calc(100dvh-11rem)] min-h-[520px] flex-col overflow-hidden rounded-3xl lg:h-full lg:min-h-0">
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
          <button
            onClick={p.onEnd}
            disabled={p.streaming || answered.size === 0 || p.scoring}
            className={ended ? "btn-primary" : "btn-secondary hover:!border-bad/60 hover:!text-bad"}
          >
            {p.scoring ? "Scoring…" : ended ? "See my scorecard" : "End & score"}
          </button>
        </div>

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
                    {p.streaming && i === turns.length - 1 && t.text && (
                      <span className="ml-0.5 inline-block h-4 w-[2px] animate-blink bg-violet align-middle" />
                    )}
                    {p.streaming && i === turns.length - 1 && !t.text && <Dots />}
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
          {p.streaming && last?.role === "user" && (
            <div className="flex items-center gap-3 pl-11 text-sm text-muted">
              <Dots />
            </div>
          )}

          <AnimatePresence>
            {ended && !p.streaming && (
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className="gradient-border rounded-2xl bg-violet/10 p-5 text-center"
              >
                <p className="font-display text-lg font-semibold">That&rsquo;s a wrap 🎉</p>
                <p className="mt-1 text-sm text-muted">You answered all {total} questions. Your scorecard is ready to generate.</p>
                <button onClick={p.onEnd} disabled={p.scoring} className="btn-primary mt-4">
                  {p.scoring ? "Scoring your answers…" : "See my scorecard"}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {p.error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-bad/40 bg-bad/10 px-4 py-3 text-sm"
              >
                <span className="text-bad">{p.error}</span>
                <span className="flex gap-2">
                  <button onClick={p.onRetry} className="btn-secondary !px-3 !py-1.5 !text-xs">
                    Retry
                  </button>
                  <button onClick={p.onDismissError} className="btn-secondary !px-3 !py-1.5 !text-xs" aria-label="Dismiss error">
                    ✕
                  </button>
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ---------------- Composer ---------------- */}
        <div className="border-t hairline p-3 sm:p-4">
          {(dictation.listening || dictation.error) && (
            <p className={`mb-2 px-1 text-xs ${dictation.error ? "text-bad" : "text-live"}`}>
              {dictation.error || (dictation.interim ? `Hearing: “${dictation.interim}”` : "Listening… speak your answer")}
            </p>
          )}
          <div
            className={`flex items-end gap-2 rounded-2xl border bg-canvas/50 p-2 transition-colors ${
              dictation.listening ? "border-live/50" : "hairline focus-within:border-violet/60"
            }`}
          >
            <textarea
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder={ended ? "The interview is over — open your scorecard." : canType ? "Type your answer…" : "Alex is speaking…"}
              rows={2}
              disabled={!canType}
              className="nice-scroll max-h-48 min-h-[3rem] flex-1 resize-none bg-transparent px-2 py-2 text-[15px] leading-relaxed outline-none placeholder:text-muted/60 disabled:opacity-60"
              aria-label="Your answer"
            />
            {dictation.supported && (
              <button
                type="button"
                onClick={() => {
                  if (dictation.listening) dictation.stop();
                  else {
                    tts.cancel();
                    dictation.start();
                  }
                }}
                disabled={!canType && !dictation.listening}
                className={`icon-btn !h-11 !w-11 ${dictation.listening ? "!border-live/60 !bg-live/15 !text-live" : ""}`}
                aria-label={dictation.listening ? "Stop voice input" : "Answer by voice"}
                title={dictation.listening ? "Stop voice input" : "Answer by voice"}
              >
                {dictation.listening ? (
                  <span className="flex h-4 items-center gap-[2px]" aria-hidden="true">
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className="h-full w-[3px] animate-wave rounded-full bg-live" style={{ animationDelay: `${i * 0.12}s` }} />
                    ))}
                  </span>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3" />
                  </svg>
                )}
              </button>
            )}
            {p.streaming ? (
              <button type="button" onClick={p.onStop} className="icon-btn !h-11 !w-11" aria-label="Stop Alex's reply" title="Stop">
                <span className="h-3.5 w-3.5 rounded-[3px] bg-ink" />
              </button>
            ) : (
              <motion.button
                type="button"
                onClick={send}
                disabled={!draft.trim() || !canType}
                whileTap={{ scale: 0.92 }}
                className="btn-primary !h-11 !w-11 !rounded-xl !p-0"
                aria-label="Send answer"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </motion.button>
            )}
          </div>
          <div className="mt-2 flex justify-between px-1 text-[11px] text-muted">
            <span>{answerWords > 0 ? `${answerWords} words · aim for 80–200` : "Tip: Situation → Action → Result"}</span>
            <span className="hidden sm:inline">Enter to send · Shift+Enter for a new line</span>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
