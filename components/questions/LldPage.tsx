import CompleteToggle from "@/components/account/CompleteToggle";
import AskedAt from "@/components/questions/AskedAt";
import BulletList from "@/components/questions/BulletList";
import CodeBlock from "@/components/questions/CodeBlock";
import QuestionMeta from "@/components/questions/QuestionMeta";
import QuestionNav from "@/components/questions/QuestionNav";
import Reveal from "@/components/questions/Reveal";
import LldWorkspace from "@/components/questions/LldWorkspace";
import { getNeighbours, type LldQuestion } from "@/lib/questions";
import { getWorkspace } from "@/lib/questions/workspace";

/** The question beside the IDE on wide screens, above it on small ones. */
export default async function LldPage({ question: q }: { question: LldQuestion }) {
  const { starterUrl, solution, styles } = await getWorkspace(q);
  const neighbours = getNeighbours(q);

  return (
    <LldWorkspace slug={q.slug} minutes={q.minutes} starterUrl={starterUrl} next={neighbours.next}>
      <article>
        <QuestionMeta kind={q.kind} level={q.level} minutes={q.minutes}>
          <CompleteToggle slug={q.slug} />
        </QuestionMeta>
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

        <QuestionNav {...neighbours} />
      </article>
    </LldWorkspace>
  );
}
