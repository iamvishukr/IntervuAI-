"use client";

import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import Stepper from "@/components/Stepper";
import SetupStage from "@/components/prep/SetupStage";
import GeneratingStage from "@/components/prep/GeneratingStage";
import InterviewStage from "@/components/prep/InterviewStage";
import ScorecardStage from "@/components/prep/ScorecardStage";
import { STREAM_ERROR_MARKER } from "@/lib/turns";
import {
  DEFAULT_SETTINGS,
  type ChatMessage,
  type GeneratedQuestion,
  type InterviewFeedback,
  type InterviewSettings,
} from "@/lib/types";

type Stage = "setup" | "generating" | "interview" | "scoring" | "feedback";

/** Hidden first message: Gemini conversations must start with a user turn. */
const KICKOFF: ChatMessage = { role: "user", content: "Hi, I'm ready to begin the interview." };

async function readError(res: Response): Promise<string> {
  const data = await res.json().catch(() => null);
  return data?.error || `Request failed (${res.status}). Please try again.`;
}

export default function PrepPage() {
  const [stage, setStage] = useState<Stage>("setup");
  const [jobDescription, setJobDescription] = useState("");
  const [resume, setResume] = useState("");
  const [settings, setSettings] = useState<InterviewSettings>(DEFAULT_SETTINGS);
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [feedback, setFeedback] = useState<InterviewFeedback | null>(null);
  const [error, setError] = useState("");
  const [startedAt, setStartedAt] = useState(Date.now());

  const abortRef = useRef<AbortController | null>(null);
  const lastSentRef = useRef<ChatMessage[]>([]);
  const questionsRef = useRef<GeneratedQuestion[]>([]);

  const stepIndex: 0 | 1 | 2 = stage === "setup" || stage === "generating" ? 0 : stage === "feedback" ? 2 : 1;

  /** Streams Alex's next turn for the given history into the transcript. */
  const sendToInterviewer = useCallback(
    async (history: ChatMessage[]) => {
      lastSentRef.current = history;
      setError("");
      setStreaming(true);
      setMessages(history);
      const controller = new AbortController();
      abortRef.current = controller;
      let acc = "";
      try {
        const res = await fetch("/api/interview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: history,
            jobDescription,
            resume,
            questions: questionsRef.current,
            difficulty: settings.difficulty,
          }),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(await readError(res));
        const reader = res.body?.getReader();
        if (!reader) throw new Error("Your browser doesn't support streaming responses.");
        const decoder = new TextDecoder();
        setMessages([...history, { role: "assistant", content: "" }]);
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          const markerAt = acc.indexOf(STREAM_ERROR_MARKER);
          if (markerAt >= 0) {
            const message = acc.slice(markerAt + STREAM_ERROR_MARKER.length) || "The reply was interrupted.";
            acc = acc.slice(0, markerAt);
            throw new Error(message);
          }
          setMessages([...history, { role: "assistant", content: acc }]);
        }
        if (!acc.trim()) throw new Error("Alex didn't reply. Please try again.");
      } catch (e) {
        const aborted = e instanceof DOMException && e.name === "AbortError";
        if (acc.trim()) {
          // Keep whatever arrived; the candidate can carry on or retry.
          setMessages([...history, { role: "assistant", content: acc }]);
        } else {
          setMessages(history);
        }
        if (!aborted) setError(e instanceof Error ? e.message : "Something went wrong.");
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [jobDescription, resume, settings.difficulty]
  );

  async function startSession() {
    setError("");
    setFeedback(null);
    setStage("generating");
    try {
      const res = await fetch("/api/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription, resume, settings }),
      });
      if (!res.ok) throw new Error(await readError(res));
      const data = await res.json();
      questionsRef.current = data.questions;
      setQuestions(data.questions);
      setStartedAt(Date.now());
      setStage("interview");
      await sendToInterviewer([KICKOFF]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setStage("setup");
    }
  }

  function retry() {
    const history = lastSentRef.current;
    if (history.length) sendToInterviewer(history);
  }

  async function endAndScore() {
    abortRef.current?.abort();
    setError("");
    setStage("scoring");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: messages.slice(1), questions, jobDescription }),
      });
      if (!res.ok) throw new Error(await readError(res));
      const data = await res.json();
      setFeedback(data.feedback);
      setStage("feedback");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setStage("interview");
    }
  }

  function resetTo(keepInputs: boolean) {
    abortRef.current?.abort();
    setQuestions([]);
    setMessages([]);
    setFeedback(null);
    setError("");
    if (!keepInputs) setJobDescription("");
    setStage("setup");
  }

  const inInterview = stage === "interview" || stage === "scoring";

  return (
    <main className="flex min-h-screen flex-col">
      <header className="glass sticky top-0 z-40 rounded-none border-x-0 border-t-0">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <Logo />
          <div className="hidden md:block">
            <Stepper current={stepIndex} />
          </div>
          <div className="flex items-center gap-3">
            <AnimatePresence>
              {inInterview && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="chip !border-live/40 !bg-live/10 font-mono text-[11px] uppercase tracking-widest text-live"
                >
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-live" /> Live
                </motion.span>
              )}
            </AnimatePresence>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-8">
        <div className="mb-6 md:hidden">
          <Stepper current={stepIndex} />
        </div>

        <AnimatePresence>
          {error && !inInterview && (
            <motion.div
              initial={{ opacity: 0, y: -8, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -8, height: 0 }}
              role="alert"
              className="overflow-hidden"
            >
              <div className="mb-6 flex items-start justify-between gap-4 rounded-2xl border border-bad/40 bg-bad/10 px-4 py-3 text-sm text-bad">
                <span>{error}</span>
                <button onClick={() => setError("")} aria-label="Dismiss error" className="focus-ring shrink-0 rounded px-1 hover:text-ink">
                  ✕
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {stage === "setup" && (
            <SetupStage
              key="setup"
              jobDescription={jobDescription}
              setJobDescription={setJobDescription}
              resume={resume}
              setResume={setResume}
              settings={settings}
              setSettings={setSettings}
              onStart={startSession}
            />
          )}

          {stage === "generating" && <GeneratingStage key="generating" />}

          {inInterview && (
            <InterviewStage
              key="interview"
              questions={questions}
              messages={messages.slice(1)}
              streaming={streaming}
              scoring={stage === "scoring"}
              error={error}
              settings={settings}
              startedAt={startedAt}
              onSend={(text) => sendToInterviewer([...messages, { role: "user", content: text }])}
              onStop={() => abortRef.current?.abort()}
              onRetry={retry}
              onDismissError={() => setError("")}
              onEnd={endAndScore}
            />
          )}

          {stage === "feedback" && feedback && (
            <ScorecardStage
              key="feedback"
              feedback={feedback}
              questions={questions}
              onPracticeAgain={startSession}
              onNewSession={() => resetTo(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
