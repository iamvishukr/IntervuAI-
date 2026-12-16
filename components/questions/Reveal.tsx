import type { ReactNode } from "react";

/** Hidden until asked for, so people can try the question first. */
export default function Reveal({ label, onOpen, children }: { label: string; onOpen?: () => void; children: ReactNode }) {
  return (
    <details
      className="group rounded-2xl border hairline bg-canvas/40"
      onToggle={onOpen && ((e) => e.currentTarget.open && onOpen())}
    >
      <summary className="focus-ring flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-4 font-semibold [&::-webkit-details-marker]:hidden">
        {label}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <div className="border-t hairline px-5 pb-5 pt-2">{children}</div>
    </details>
  );
}
