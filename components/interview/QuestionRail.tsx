import type { InterviewProgress } from "@/lib/interview-progress";
import type { GeneratedQuestion } from "@/lib/types";

/** The question list. Upcoming questions stay hidden until Alex asks them. */
export default function QuestionRail({ questions, progress }: { questions: GeneratedQuestion[]; progress: InterviewProgress }) {
  const { answered, answeredCount, currentQ, ended } = progress;
  return (
    <div className="glass hidden rounded-3xl p-5 lg:block">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-semibold">Questions</p>
        <span className="font-mono text-xs text-muted">
          {answeredCount}/{questions.length}
        </span>
      </div>
      <ol className="space-y-2">
        {questions.map((q) => {
          const isDone = answered.has(q.id) && (q.id < currentQ || ended);
          const isCurrent = !ended && q.id === currentQ;
          return (
            <li
              key={q.id}
              className={`flex items-start gap-3 rounded-xl p-2.5 transition-colors duration-300 ${isCurrent ? "bg-violet/10 ring-1 ring-violet/30" : ""}`}
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                  isDone
                    ? "bg-good/15 text-good"
                    : isCurrent
                      ? "bg-gradient-to-br from-violet-deep to-fuchsia-deep text-white"
                      : "border hairline text-muted"
                }`}
              >
                {isDone ? "✓" : q.id}
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-widest text-muted">{q.category}</p>
                <p className={`mt-0.5 text-xs leading-snug ${isCurrent ? "text-ink" : "text-muted"}`}>
                  {isDone || isCurrent ? q.question : "Revealed when Alex asks it"}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
