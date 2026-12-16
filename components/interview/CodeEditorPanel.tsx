"use client";

import { useEffect, useRef, useState } from "react";
import ScoredEditor from "@/components/scoring/ScoredEditor";
import FullScreenButton from "@/components/ui/FullScreenButton";
import { createProject } from "@/lib/editor-projects";
import { INTERVIEW_STARTER, INTERVIEW_STYLES, projectFiles } from "@/lib/editor-template";
import { FULL_SCREEN_CLASS, useFullScreen } from "@/hooks/useFullScreen";

/**
 * The IDE beside the chat. Code can be scored here against the question on the table.
 * Alex doesn't see it: candidates paste what they want to discuss into their answer.
 */
export default function CodeEditorPanel({
  open,
  question,
  openedByUser,
  onClose,
  onFocusTaken,
}: {
  open: boolean;
  /** The question Alex is asking, so the code is scored against it. */
  question?: string;
  openedByUser: boolean;
  onClose: () => void;
  /** The editor took the cursor while loading, without the candidate going there. */
  onFocusTaken: () => void;
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const visitedRef = useRef(false);
  // Each interview gets its own project, so it never opens or changes a saved answer.
  // This runs during the first render because it has to happen before the IDE loads.
  useState(() => {
    const when = new Date().toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
    const name = `Mock interview, ${when}`;
    createProject(name, projectFiles(name, INTERVIEW_STARTER, INTERVIEW_STYLES));
  });
  const { on: full, setOn: setFull } = useFullScreen();
  const onFocusTakenRef = useRef(onFocusTaken);
  onFocusTakenRef.current = onFocusTaken;

  // Chevwren focuses itself when it loads. If it opened on its own, give the cursor
  // back until the candidate points at the panel or tabs into it.
  useEffect(() => {
    if (openedByUser) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") visitedRef.current = true;
    };
    const onBlur = () =>
      window.setTimeout(() => {
        if (visitedRef.current || !frameRef.current || document.activeElement !== frameRef.current) return;
        frameRef.current.blur();
        onFocusTakenRef.current();
      });
    window.addEventListener("keydown", onKey);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("blur", onBlur);
    };
  }, [openedByUser]);

  function close() {
    setFull(false);
    onClose();
  }

  return (
    <section
      aria-label="Code editor"
      onPointerEnter={() => {
        visitedRef.current = true;
      }}
      // Hidden rather than unmounted, so closing the panel doesn't reload the editor.
      className={`min-w-0 flex-col overflow-hidden ${open ? "flex" : "hidden"} ${
        full ? FULL_SCREEN_CLASS : "glass h-[calc(100dvh-11rem)] min-h-[520px] rounded-3xl lg:h-full lg:min-h-0"
      }`}
    >
      <div className="flex items-center justify-between gap-3 border-b hairline px-5 py-3">
        <div className="min-w-0">
          {/* The chat is out of sight in full screen, so keep the question in view. */}
          <p className={`text-sm font-medium ${full ? "line-clamp-2" : ""}`}>{(full && question) || "Code editor"}</p>
          <p className="text-xs text-muted">JavaScript and React. Paste code into your answer to show Alex.</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <FullScreenButton on={full} onChange={setFull} />
          <button type="button" onClick={close} className="btn-secondary whitespace-nowrap !px-4 lg:hidden">
            Back to chat
          </button>
          <button type="button" onClick={close} className="icon-btn hidden lg:inline-flex" aria-label="Close code editor" title="Close">
            ✕
          </button>
        </div>
      </div>
      <ScoredEditor ref={frameRef} question={question} />
    </section>
  );
}
