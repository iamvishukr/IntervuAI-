import { HLD_QUESTIONS } from "./hld";
import { LLD_QUESTIONS } from "./lld";
import { COMPANIES, type CompanyId, type Question } from "./types";

export * from "./types";

export const QUESTIONS: Question[] = [...LLD_QUESTIONS, ...HLD_QUESTIONS];

export const KIND_LABEL = { lld: "LLD", hld: "HLD" } as const;

export function getQuestion(slug: string): Question | undefined {
  return QUESTIONS.find((q) => q.slug === slug);
}

/** Companies with at least one question, most questions first. */
export function companyCounts(questions: Pick<Question, "asked">[]): { id: CompanyId; name: string; count: number }[] {
  return (Object.keys(COMPANIES) as CompanyId[])
    .map((id) => ({ id, name: COMPANIES[id], count: questions.filter((q) => q.asked.some((a) => a.company === id)).length }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

type Neighbour = { slug: string; title: string } | null;
export interface Neighbours {
  previous: Neighbour;
  next: Neighbour;
}

/** The questions before and after this one, within LLD or HLD. */
export function getNeighbours(question: Question): Neighbours {
  const list = QUESTIONS.filter((q) => q.kind === question.kind);
  const i = list.findIndex((q) => q.slug === question.slug);
  const at = (index: number): Neighbour => (list[index] ? { slug: list[index].slug, title: list[index].title } : null);
  return { previous: at(i - 1), next: at(i + 1) };
}
