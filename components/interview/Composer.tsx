"use client";

import type { RefObject } from "react";
import { motion } from "framer-motion";
import type { useDictation } from "@/hooks/useDictation";

interface Props {
  inputRef: RefObject<HTMLTextAreaElement>;
  draft: string;
  onDraft: (text: string) => void;
  canType: boolean;
  streaming: boolean;
  ended: boolean;
  dictation: ReturnType<typeof useDictation>;
  /** Called just before the mic opens, to silence anything being read aloud. */
  onBeforeListen: () => void;
  onSend: () => void;
  onStop: () => void;
}

export default function Composer({
  inputRef,
  draft,
  onDraft,
  canType,
  streaming,
  ended,
  dictation,
  onBeforeListen,
  onSend,
  onStop,
}: Props) {
  const answerWords = draft.trim() ? draft.trim().split(/\s+/).length : 0;

  return (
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
          onChange={(e) => onDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              onSend();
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
                onBeforeListen();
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
        {streaming ? (
          <button type="button" onClick={onStop} className="icon-btn !h-11 !w-11" aria-label="Stop Alex's reply" title="Stop">
            <span className="h-3.5 w-3.5 rounded-[3px] bg-ink" />
          </button>
        ) : (
          <motion.button
            type="button"
            onClick={onSend}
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
  );
}
