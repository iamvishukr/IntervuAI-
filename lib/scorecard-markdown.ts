import type { GeneratedQuestion, InterviewFeedback } from "@/lib/types";

/** The downloadable version of the scorecard. */
export function scorecardToMarkdown(feedback: InterviewFeedback, questions: GeneratedQuestion[]) {
  const q = (id: number) => questions.find((x) => x.id === id);
  return [
    `# IntervuAI scorecard — ${feedback.overallScore}/100 (${feedback.readiness})`,
    "",
    feedback.verdict,
    "",
    "## Skills",
    ...feedback.categories.map((c) => `- **${c.name}: ${c.score}/10** — ${c.comment}`),
    "",
    "## What worked",
    ...feedback.strengths.map((s) => `- ${s}`),
    "",
    "## Work on this",
    ...feedback.improvements.map((s) => `- ${s}`),
    "",
    "## Question by question",
    ...feedback.questionReviews.flatMap((r) => [
      `### Q${r.questionId}. ${q(r.questionId)?.question ?? ""} — ${r.score}/10`,
      `- What you said: ${r.summary}`,
      `- Fix: ${r.feedback}`,
      `- Stronger answer: ${r.strongerAnswer}`,
      "",
    ]),
  ].join("\n");
}
