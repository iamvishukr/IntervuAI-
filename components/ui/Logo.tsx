import Link from "next/link";

export default function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="focus-ring group flex items-center gap-2.5 rounded-lg" aria-label="IntervuAI home">
      <span className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-[10px] bg-gradient-to-br from-violet-deep via-fuchsia-deep to-cyan-deep shadow-glow">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <path d="M4 12h2l2-6 4 12 3-9 2 3h3" />
        </svg>
      </span>
      <span className="font-display text-lg font-semibold tracking-tight">
        Intervu<span className="text-gradient">AI</span>
      </span>
    </Link>
  );
}
