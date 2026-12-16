"use client";

export default function FullScreenButton({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!on)} className="btn-secondary whitespace-nowrap !px-3 !py-2" aria-label={on ? "Exit full screen" : "Full screen"}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={on ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"} />
      </svg>
      <span className="hidden sm:inline">{on ? "Exit full screen" : "Full screen"}</span>
    </button>
  );
}
