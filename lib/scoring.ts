/** The five things code is scored on. Weights add up to 100. */
export const CRITERIA = [
  { id: "correctness", name: "Meets the requirements", weight: 30 },
  { id: "modularity", name: "Modularity", weight: 25 },
  { id: "quality", name: "Code quality", weight: 20 },
  { id: "robustness", name: "Edge cases and performance", weight: 15 },
  { id: "accessibility", name: "Accessibility", weight: 10 },
] as const;

export type CriterionId = (typeof CRITERIA)[number]["id"];

export interface CodeReview {
  /** 0 - 10, one decimal */
  score: number;
  verdict: string;
  criteria: { id: CriterionId; score: number; reason: string }[];
  strengths: string[];
  improvements: { title: string; detail: string }[];
}

/** A question is ticked off automatically from this score up. */
export const PASS_SCORE = 6;

/**
 * Weighted average, worked out here rather than by the model so the same marks always
 * give the same total. Tidy code that doesn't work can't score well: the total is at
 * most three points above the requirements mark.
 */
export function overallScore(scores: Record<CriterionId, number>): number {
  const average = CRITERIA.reduce((sum, c) => sum + scores[c.id] * c.weight, 0) / 100;
  return Math.round(Math.min(average, scores.correctness + 3) * 10) / 10;
}

export function passes(review: CodeReview): boolean {
  const correctness = review.criteria.find((c) => c.id === "correctness")?.score ?? 0;
  return review.score >= PASS_SCORE && correctness >= PASS_SCORE;
}
