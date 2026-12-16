"use client";

import { useCallback, useRef, useState } from "react";
import { generateQuestions, scoreInterview, streamInterviewTurn } from "@/lib/api/client";
import {
  DEFAULT_SETTINGS,
  type ChatMessage,
  type GeneratedQuestion,
  type InterviewFeedback,
  type InterviewSettings,
} from "@/lib/types";

export type Stage = "setup" | "generating" | "interview" | "scoring" | "feedback";

/** Hidden first message: Gemini conversations must start with a user turn. */
const KICKOFF: ChatMessage = { role: "user", content: "Hi, I'm ready to begin the interview." };

const messageOf = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");

/** Everything about one practice session: inputs, stage, transcript and scorecard. */
export function useInterviewSession() {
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

  /** Streams Alex's next turn for the given history into the transcript. */
  const sendToInterviewer = useCallback(
    async (history: ChatMessage[]) => {
      lastSentRef.current = history;
      setError("");
      setStreaming(true);
      setMessages(history);
      const controller = new AbortController();
      abortRef.current = controller;
      let reply = "";
      try {
        await streamInterviewTurn(
          { messages: history, jobDescription, resume, questions: questionsRef.current, difficulty: settings.difficulty },
          {
            signal: controller.signal,
            onText: (text) => {
              reply = text;
              setMessages([...history, { role: "assistant", content: text }]);
            },
          }
        );
      } catch (e) {
        const aborted = e instanceof DOMException && e.name === "AbortError";
        // Keep whatever arrived; the candidate can carry on or retry.
        if (!reply.trim()) setMessages(history);
        if (!aborted) setError(messageOf(e));
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [jobDescription, resume, settings.difficulty]
  );

  async function start() {
    setError("");
    setFeedback(null);
    setStage("generating");
    try {
      const generated = await generateQuestions({ jobDescription, resume, settings });
      questionsRef.current = generated;
      setQuestions(generated);
      setStartedAt(Date.now());
      setStage("interview");
      await sendToInterviewer([KICKOFF]);
    } catch (e) {
      setError(messageOf(e));
      setStage("setup");
    }
  }

  function answer(text: string) {
    sendToInterviewer([...messages, { role: "user", content: text }]);
  }

  function retry() {
    if (lastSentRef.current.length) sendToInterviewer(lastSentRef.current);
  }

  function stop() {
    abortRef.current?.abort();
  }

  async function endAndScore() {
    stop();
    setError("");
    setStage("scoring");
    try {
      setFeedback(await scoreInterview({ messages: messages.slice(1), questions, jobDescription }));
      setStage("feedback");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError(messageOf(e));
      setStage("interview");
    }
  }

  /** Back to setup for a different role. The resume is kept. */
  function newRole() {
    stop();
    setQuestions([]);
    setMessages([]);
    setFeedback(null);
    setError("");
    setJobDescription("");
    setStage("setup");
  }

  return {
    stage,
    jobDescription,
    setJobDescription,
    resume,
    setResume,
    settings,
    setSettings,
    questions,
    /** Conversation without the hidden kickoff message. */
    messages: messages.slice(1),
    streaming,
    feedback,
    error,
    dismissError: () => setError(""),
    startedAt,
    start,
    answer,
    retry,
    stop,
    endAndScore,
    newRole,
  };
}
