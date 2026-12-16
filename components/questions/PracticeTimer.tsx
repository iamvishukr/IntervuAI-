"use client";

import { useEffect, useState } from "react";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Counts up from when coding starts, against the time you'd get in an interview. */
export default function PracticeTimer({ minutes }: { minutes: number }) {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);
  const over = seconds > minutes * 60;

  useEffect(() => {
    if (!running) return;
    // Measured from the clock, because browsers slow timers down in background tabs.
    const startedAt = Date.now() - seconds * 1000;
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `seconds` is only the starting point
  }, [running]);

  return (
    <button
      type="button"
      onClick={() => setRunning((r) => !r)}
      aria-label={running ? "Pause timer" : "Resume timer"}
      title={running ? "Pause timer" : "Resume timer"}
      className="focus-ring flex items-center gap-2 whitespace-nowrap rounded-lg px-2 py-2 font-mono text-sm hover:bg-violet/10"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d={running ? "M6 5h4v14H6zM14 5h4v14h-4z" : "M7 5l12 7-12 7z"} />
      </svg>
      <span className={over ? "font-semibold text-warn" : ""}>{clock(seconds)}</span>
      <span className="hidden text-muted sm:inline">/ {minutes}:00</span>
    </button>
  );
}
