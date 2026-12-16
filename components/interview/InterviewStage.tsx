"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import CodeEditorPanel from "@/components/interview/CodeEditorPanel";
import Composer from "@/components/interview/Composer";
import ConversationHeader from "@/components/interview/ConversationHeader";
import InterviewerCard from "@/components/interview/InterviewerCard";
import QuestionRail from "@/components/interview/QuestionRail";
import Transcript from "@/components/interview/Transcript";
import type { OrbState } from "@/components/ui/Orb";
import { useCodeEditor } from "@/hooks/useCodeEditor";
import { useDictation } from "@/hooks/useDictation";
import { useElapsed } from "@/hooks/useElapsed";
import { useReadAloud } from "@/hooks/useReadAloud";
import { getInterviewProgress } from "@/lib/interview-progress";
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

export default function InterviewStage(p: Props) {
  const [draft, setDraft] = useState("");
  const [readAloud, setReadAloud] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const elapsed = useElapsed(p.startedAt);
  const tts = useReadAloud();
  const dictation = useDictation((text) => setDraft((d) => (d ? `${d.trimEnd()} ${text}` : text)));
  const editor = useCodeEditor(p.settings.focus);

  const total = p.questions.length;
  const progress = useMemo(() => getInterviewProgress(p.messages, total), [p.messages, total]);
  const { turns, ended } = progress;
  const last = turns[turns.length - 1];
  const waitingForFirstToken = p.streaming && (!last || last.role === "user" || !last.text);
  const canType = !p.streaming && !p.scoring && !ended;

  const orbState: OrbState = dictation.listening
    ? "listening"
    : waitingForFirstToken
      ? "thinking"
      : p.streaming || tts.speaking
        ? "speaking"
        : "idle";

  // Read the interviewer's turn aloud once it has finished streaming.
  const wasStreaming = useRef(false);
  useEffect(() => {
    if (wasStreaming.current && !p.streaming && readAloud && last?.role === "assistant" && last.text) {
      tts.speak(last.text);
    }
    if (!wasStreaming.current && p.streaming) tts.cancel();
    wasStreaming.current = p.streaming;
  }, [p.streaming, readAloud, last, tts]);

  // Put the cursor back in the answer box when it's the candidate's turn,
  // unless they're in the middle of writing code.
  useEffect(() => {
    if (p.streaming || ended || document.activeElement instanceof HTMLIFrameElement) return;
    inputRef.current?.focus();
  }, [p.streaming, ended]);

  function send() {
    const text = draft.trim();
    if (!text || !canType) return;
    if (dictation.listening) dictation.stop();
    tts.cancel();
    setDraft("");
    p.onSend(text);
  }

  function toggleReadAloud() {
    setReadAloud((r) => !r);
    tts.cancel();
  }

  return (
    <motion.section
      data-editor={editor.open ? "open" : "closed"}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`grid min-h-0 flex-1 gap-5 lg:h-[calc(100dvh-8.5rem)] lg:flex-none lg:grid-rows-[minmax(0,1fr)] ${
        editor.open
          ? "lg:grid-cols-[minmax(340px,2fr)_minmax(0,3fr)] xl:grid-cols-[260px_minmax(340px,2fr)_minmax(0,3fr)]"
          : "lg:grid-cols-[300px_minmax(0,1fr)]"
      }`}
    >
      {/* With the editor open, the sidebar only fits on extra-wide screens. */}
      <aside
        className={`nice-scroll min-h-0 flex-col gap-5 lg:overflow-y-auto lg:pr-1 ${editor.open ? "hidden xl:flex" : "flex"}`}
      >
        <InterviewerCard
          orbState={orbState}
          ended={ended}
          settings={p.settings}
          elapsed={elapsed}
          readAloud={tts.supported ? { on: readAloud, toggle: toggleReadAloud } : null}
        />
        <QuestionRail questions={p.questions} progress={progress} />
      </aside>

      <div
        className={`glass h-[calc(100dvh-11rem)] min-h-[520px] min-w-0 flex-col overflow-hidden rounded-3xl lg:h-full lg:min-h-0 ${
          editor.open ? "hidden lg:flex" : "flex"
        }`}
      >
        <ConversationHeader
          progress={progress}
          total={total}
          streaming={p.streaming}
          scoring={p.scoring}
          editorOpen={editor.open}
          onOpenEditor={editor.show}
          onEnd={p.onEnd}
        />
        <Transcript
          progress={progress}
          total={total}
          streaming={p.streaming}
          scoring={p.scoring}
          error={p.error}
          onRetry={p.onRetry}
          onDismissError={p.onDismissError}
          onEnd={p.onEnd}
        />
        <Composer
          inputRef={inputRef}
          draft={draft}
          onDraft={setDraft}
          canType={canType}
          streaming={p.streaming}
          ended={ended}
          dictation={dictation}
          onBeforeListen={tts.cancel}
          onSend={send}
          onStop={p.onStop}
        />
      </div>

      {editor.mounted && (
        <CodeEditorPanel
          open={editor.open}
          question={p.questions.find((q) => q.id === progress.currentQ)?.question}
          openedByUser={editor.openedByUser}
          onClose={editor.hide}
          onFocusTaken={() => inputRef.current?.focus()}
        />
      )}
    </motion.section>
  );
}
