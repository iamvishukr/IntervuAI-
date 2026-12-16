"use client";

import { useEffect, useRef, useState } from "react";
import Dots from "@/components/interview/Dots";
import { CODE_EDITOR_URL } from "@/lib/config";

/**
 * Chevwren, embedded. It is a separate site, so we can't read the candidate's code
 * from here; they paste what they want to discuss into their answer.
 */
export default function CodeEditorPanel({
  open,
  openedByUser,
  onClose,
  onFocusTaken,
}: {
  open: boolean;
  openedByUser: boolean;
  onClose: () => void;
  /** The editor took the cursor while loading, without the candidate going there. */
  onFocusTaken: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const visitedRef = useRef(false);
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

  return (
    <section
      aria-label="Code editor"
      onPointerEnter={() => {
        visitedRef.current = true;
      }}
      // Hidden rather than unmounted, so closing the panel doesn't reload the editor.
      className={`glass h-[calc(100dvh-11rem)] min-h-[520px] min-w-0 flex-col overflow-hidden rounded-3xl lg:h-full lg:min-h-0 ${open ? "flex" : "hidden"}`}
    >
      <div className="flex items-center justify-between gap-3 border-b hairline px-5 py-3">
        <div className="min-w-0">
          <p className="text-sm font-medium">Code editor</p>
          <p className="text-xs text-muted">JavaScript and React. Paste code into your answer to show Alex.</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={CODE_EDITOR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="icon-btn"
            aria-label="Open the editor in a new tab"
            title="Open in a new tab"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
            </svg>
          </a>
          <button type="button" onClick={onClose} className="btn-secondary !px-4 lg:hidden">
            Back to chat
          </button>
          <button type="button" onClick={onClose} className="icon-btn hidden lg:inline-flex" aria-label="Close code editor" title="Close">
            ✕
          </button>
        </div>
      </div>
      <div className="relative min-h-0 flex-1">
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center gap-3 text-sm text-muted">
            <Dots label="Loading" /> Loading the editor…
          </div>
        )}
        <iframe
          ref={frameRef}
          src={CODE_EDITOR_URL}
          title="Chevwren code editor"
          allow="clipboard-read; clipboard-write"
          onLoad={() => setLoaded(true)}
          className="relative h-full w-full border-0"
        />
      </div>
    </section>
  );
}
