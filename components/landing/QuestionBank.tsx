import Link from "next/link";
import { companyCounts, QUESTIONS } from "@/lib/questions";

const count = (kind: "lld" | "hld") => QUESTIONS.filter((q) => q.kind === kind).length;

export default function QuestionBank() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24">
      <div className="glass gradient-border rounded-3xl p-7 sm:p-10">
        <h2 className="max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Practice frontend questions by company
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted">
          {count("lld")} build-it questions with starter code in the IDE, and {count("hld")} frontend system design
          questions with worked answers.
        </p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {companyCounts(QUESTIONS).map((c) => (
            <li key={c.id}>
              <Link href={`/questions?company=${c.id}`} className="focus-ring chip !px-4 !py-2 text-sm hover:!border-violet/60">
                {c.name} <span className="font-mono text-xs text-muted">{c.count}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/questions" className="btn-primary mt-8">
          See all questions
        </Link>
      </div>
    </section>
  );
}
