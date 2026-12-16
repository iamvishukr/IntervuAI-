import AskedAt from "@/components/questions/AskedAt";
import BulletList from "@/components/questions/BulletList";
import CodeBlock from "@/components/questions/CodeBlock";
import QuestionMeta from "@/components/questions/QuestionMeta";
import Reveal from "@/components/questions/Reveal";
import Workspace from "@/components/questions/Workspace";
import type { LldQuestion } from "@/lib/questions";
import { getWorkspace } from "@/lib/questions/workspace";

/** The question beside the IDE on wide screens, above it on small ones. */
export default async function LldPage({ question: q }: { question: LldQuestion }) {
  const { starterUrl, solution, styles } = await getWorkspace(q);

  return (
    <div className="mx-auto grid max-w-[1760px] gap-5 px-5 py-5 lg:h-[calc(100dvh-65px)] lg:grid-cols-[minmax(360px,2fr)_minmax(0,3fr)] lg:grid-rows-[minmax(0,1fr)]">
      <article className="glass nice-scroll min-w-0 rounded-3xl p-6 lg:overflow-y-auto">
        <QuestionMeta kind={q.kind} level={q.level} minutes={q.minutes} />
        <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight sm:text-3xl">{q.title}</h1>
        <p className="mt-2 leading-relaxed text-muted">{q.summary}</p>
        <div className="mt-3">
          <AskedAt asked={q.asked} />
        </div>

        <h2 className="mt-8 font-display text-lg font-semibold">What to build</h2>
        <BulletList items={q.requirements} />

        <h2 className="mt-8 font-display text-lg font-semibold">Likely follow-ups</h2>
        <BulletList items={q.followUps} />

        <div className="mt-8 space-y-3">
          <Reveal label="Show the approach">
            <BulletList items={q.approach} />
            <h3 className="mt-6 font-semibold">Common mistakes</h3>
            <BulletList items={q.pitfalls} />
          </Reveal>
          <Reveal label="Show the solution code">
            <CodeBlock name="src/App.jsx" code={solution} />
            <CodeBlock name="Styles (already in the starter)" code={styles} />
          </Reveal>
        </div>
      </article>

      <Workspace starterUrl={starterUrl} />
    </div>
  );
}
