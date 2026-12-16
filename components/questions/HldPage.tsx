import AskedAt from "@/components/questions/AskedAt";
import BulletList from "@/components/questions/BulletList";
import QuestionMeta from "@/components/questions/QuestionMeta";
import Reveal from "@/components/questions/Reveal";
import type { HldQuestion } from "@/lib/questions";

export default function HldPage({ question: q }: { question: HldQuestion }) {
  return (
    <article className="mx-auto max-w-3xl px-5 py-10">
      <QuestionMeta kind={q.kind} level={q.level} minutes={q.minutes} />
      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{q.title}</h1>
      <p className="mt-3 text-lg leading-relaxed text-muted">{q.summary}</p>
      <div className="mt-3">
        <AskedAt asked={q.asked} />
      </div>

      <h2 className="mt-10 font-display text-xl font-semibold">What it must do</h2>
      <BulletList items={q.requirements} />

      <h2 className="mt-10 font-display text-xl font-semibold">Ask these first</h2>
      <BulletList items={q.clarify} />

      <h2 className="mt-10 font-display text-xl font-semibold">A worked answer</h2>
      <p className="mt-2 leading-relaxed text-muted">
        Talk through each part yourself, then open it to compare. There are other good answers.
      </p>
      <div className="mt-4 space-y-3">
        {q.answer.map((part) => (
          <Reveal key={part.title} label={part.title}>
            <BulletList items={part.points} />
          </Reveal>
        ))}
      </div>

      <h2 className="mt-10 font-display text-xl font-semibold">Likely follow-ups</h2>
      <BulletList items={q.followUps} />
    </article>
  );
}
