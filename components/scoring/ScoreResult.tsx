import Dots from "@/components/ui/Dots";
import type { CodeScore } from "@/hooks/useCodeScore";
import { CRITERIA } from "@/lib/scoring";

function tone(score: number) {
  if (score >= 8) return { bar: "bg-good", border: "border-good/60" };
  if (score >= 6) return { bar: "bg-cyan", border: "border-cyan/60" };
  if (score >= 4) return { bar: "bg-warn", border: "border-warn/60" };
  return { bar: "bg-bad", border: "border-bad/60" };
}

/** A score out of 10, the reason behind each mark, and what to change next. */
export default function ScoreResult({ result }: { result: CodeScore }) {
  const { status, review, error, previous, completed } = result;
  const change = review && previous !== null ? Math.round((review.score - previous) * 10) / 10 : 0;

  if (status === "scoring") {
    return (
      <div className="flex items-center gap-3 py-10 text-muted" role="status">
        <Dots label="Scoring" /> Reading your code. This usually takes 10 to 30 seconds.
      </div>
    );
  }

  return (
    <div>
      {status === "error" && (
        <p role="alert" className="mb-5 rounded-xl border border-bad/40 bg-bad/10 px-4 py-3 text-sm">
          {error}
        </p>
      )}
      {!review && status !== "error" && (
        <p className="py-6 leading-relaxed text-muted">
          Write your answer in the IDE, then choose &ldquo;Score my code&rdquo;. You&rsquo;ll get a mark out of 10 with the
          reasons and what to improve.
        </p>
      )}
      {review && (
        <div aria-live="polite">
          <div className="flex items-center gap-5">
            <p className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl border-2 ${tone(review.score).border}`}>
              <span className="font-display text-3xl font-semibold leading-none">{review.score}</span>
              <span className="mt-1 text-xs text-muted">out of 10</span>
            </p>
            <div>
              <p className="text-lg leading-snug">{review.verdict}</p>
              {change !== 0 && (
                <p className="mt-1 text-sm text-muted">
                  {change > 0 ? "Up" : "Down"} {Math.abs(change)} from {previous}
                </p>
              )}
              {completed && <p className="mt-1 text-sm">✓ Marked as completed</p>}
            </div>
          </div>

          <h3 className="mt-7 font-display text-lg font-semibold">Why this score</h3>
          <ul className="mt-3 space-y-4">
            {CRITERIA.map(({ id, name }) => {
              const c = review.criteria.find((x) => x.id === id);
              if (!c) return null;
              return (
                <li key={id}>
                  <div className="flex justify-between gap-4 text-sm font-semibold">
                    <span>{name}</span>
                    <span className="font-mono">{c.score}/10</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line/10" aria-hidden="true">
                    <div className={`h-full rounded-full ${tone(c.score).bar}`} style={{ width: `${c.score * 10}%` }} />
                  </div>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{c.reason}</p>
                </li>
              );
            })}
          </ul>

          {review.improvements.length > 0 && (
            <>
              <h3 className="mt-8 font-display text-lg font-semibold">What to improve</h3>
              <ol className="mt-3 list-decimal space-y-3 pl-5 leading-relaxed marker:text-muted">
                {review.improvements.map((i) => (
                  <li key={i.title}>
                    <strong className="font-semibold">{i.title}.</strong> {i.detail}
                  </li>
                ))}
              </ol>
            </>
          )}

          {review.strengths.length > 0 && (
            <>
              <h3 className="mt-8 font-display text-lg font-semibold">What you did well</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed marker:text-good">
                {review.strengths.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </>
          )}

          <p className="mt-8 text-sm leading-relaxed text-muted">
            Scored by AI, which reads your code but doesn&rsquo;t run it. Marks can vary a little between tries.
          </p>
        </div>
      )}
    </div>
  );
}
