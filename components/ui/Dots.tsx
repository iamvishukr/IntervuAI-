/** Three bouncing dots for anything we're waiting on. */
export default function Dots({ label = "Alex is thinking" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 py-1" aria-label={label}>
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-1.5 w-1.5 animate-dot rounded-full bg-violet" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </span>
  );
}
