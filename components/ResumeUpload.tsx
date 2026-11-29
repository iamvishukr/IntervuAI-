"use client";

import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface Props {
  value: string;
  onChange: (text: string) => void;
}

type UploadState =
  | { kind: "idle" }
  | { kind: "uploading"; filename: string }
  | { kind: "done"; filename: string; words: number }
  | { kind: "error"; message: string };

const ACCEPT = ".pdf,.docx,.txt,.md";
const BOX = "flex h-[232px] flex-col items-center justify-center rounded-2xl px-6 text-center";

function countWords(text: string) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export default function ResumeUpload({ value, onChange }: Props) {
  const [state, setState] = useState<UploadState>({ kind: "idle" });
  const [dragOver, setDragOver] = useState(false);
  const [pasteMode, setPasteMode] = useState(false);
  const [showText, setShowText] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setState({ kind: "uploading", filename: file.name });
      setShowText(false);
      try {
        const form = new FormData();
        form.append("file", file);
        const res = await fetch("/api/parse-resume", { method: "POST", body: form });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Couldn't read that file.");
        onChange(data.text);
        setState({ kind: "done", filename: data.filename, words: data.words });
      } catch (e) {
        onChange("");
        setState({ kind: "error", message: e instanceof Error ? e.message : "Couldn't read that file." });
      }
    },
    [onChange]
  );

  function clear() {
    onChange("");
    setState({ kind: "idle" });
    setShowText(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  if (pasteMode) {
    return (
      <div>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste your resume text here…"
          className="field h-[232px] resize-none"
          autoFocus
        />
        <div className="mt-2 flex items-center justify-between text-xs text-muted">
          <button type="button" onClick={() => setPasteMode(false)} className="focus-ring rounded font-medium hover:text-ink">
            ← Upload a file instead
          </button>
          <span className="font-mono">{countWords(value).toLocaleString()} words</span>
        </div>
      </div>
    );
  }

  // Resume text present without an uploaded file (e.g. the sample, or pasted earlier).
  const fromText = state.kind !== "done" && state.kind !== "uploading" && value.trim().length > 0;
  const card = state.kind === "done" || fromText;

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        id="resume-file"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      <AnimatePresence mode="wait" initial={false}>
        {card ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className={`${BOX} glass !items-stretch !justify-between !text-left`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <motion.span
                  initial={{ scale: 0, rotate: -40 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 320, damping: 14, delay: 0.1 }}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-good/15 text-good"
                  aria-hidden="true"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                </motion.span>
                <div className="min-w-0">
                  <p className="truncate font-medium">{state.kind === "done" ? state.filename : "Resume text"}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    Read successfully · {(state.kind === "done" ? state.words : countWords(value)).toLocaleString()} words
                  </p>
                </div>
              </div>
              <button type="button" onClick={clear} aria-label="Remove resume" className="icon-btn !h-8 !w-8 hover:!text-bad">
                ✕
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden">
              <AnimatePresence initial={false} mode="wait">
                {showText ? (
                  <motion.textarea
                    key="text"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="field nice-scroll mt-3 h-full resize-none !p-3 text-xs"
                    aria-label="Extracted resume text"
                  />
                ) : (
                  <motion.p
                    key="preview"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="mt-3 line-clamp-4 text-xs leading-relaxed text-muted"
                  >
                    {value}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => setShowText((s) => !s)}
              className="focus-ring mt-3 self-start rounded text-xs font-medium text-violet-soft hover:underline"
            >
              {showText ? "Done reviewing" : "Review or edit the text"}
            </button>
          </motion.div>
        ) : state.kind === "uploading" ? (
          <motion.div
            key="uploading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`${BOX} border border-dashed border-violet/50 bg-violet/5`}
            aria-live="polite"
          >
            <div className="h-1.5 w-40 overflow-hidden rounded-full bg-line/10">
              <div className="h-full w-full animate-shimmer bg-[linear-gradient(90deg,transparent,#8B5CF6,#22D3EE,transparent)] bg-[length:200%_100%]" />
            </div>
            <p className="mt-4 text-sm text-muted">
              Reading <span className="font-medium text-ink">{state.filename}</span>…
            </p>
          </motion.div>
        ) : (
          <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.label
              htmlFor="resume-file"
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handleFile(file);
              }}
              animate={{ scale: dragOver ? 1.02 : 1 }}
              transition={{ duration: 0.18 }}
              className={`${BOX} group cursor-pointer border-2 border-dashed transition-colors duration-200 ${
                dragOver ? "border-violet bg-violet/10" : "hairline bg-canvas/40 hover:border-violet/50 hover:bg-violet/5"
              }`}
            >
              <motion.span
                animate={{ y: dragOver ? -6 : 0 }}
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet/25 to-cyan/20 text-violet-soft ring-1 ring-violet/30 transition-transform duration-300 group-hover:-translate-y-1"
                aria-hidden="true"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
                </svg>
              </motion.span>
              <p className="mt-4 text-sm font-medium">{dragOver ? "Drop it here" : "Drop your resume, or click to browse"}</p>
              <p className="mt-1.5 text-xs text-muted">PDF · Word (.docx) · TXT — up to 8 MB</p>
            </motion.label>
            <div className="mt-2 flex items-start justify-between gap-3">
              <button type="button" onClick={() => setPasteMode(true)} className="focus-ring shrink-0 rounded text-xs font-medium text-muted hover:text-ink">
                Paste text instead
              </button>
              {state.kind === "error" && (
                <motion.p initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} role="alert" className="text-right text-xs text-bad">
                  {state.message}
                </motion.p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
