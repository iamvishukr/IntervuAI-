/**
 * Offline mock of the AI, used only when MOCK_AI=1.
 * Lets you work on the UI without an API key or spending quota.
 */
import type {
  ChatMessage,
  GeneratedQuestion,
  InterviewFeedback,
  InterviewSettings,
} from "@/lib/types";
import type { RawReview } from "@/lib/prompts/score";
import { parseTurn } from "@/lib/turns";

const BANK: Omit<GeneratedQuestion, "id">[] = [
  {
    category: "Technical",
    question: "Walk me through how you'd keep a large data table fast when it has 10,000 rows and live filters.",
    lookingFor: "Virtualization, memoization, server-side filtering, measuring before optimizing.",
  },
  {
    category: "Behavioral",
    question: "Tell me about a feature you owned end to end. What would you do differently today?",
    lookingFor: "Clear ownership, concrete decisions, a measurable result and honest reflection.",
  },
  {
    category: "Technical",
    question: "How does streaming a response from an LLM to the browser work in a Next.js app?",
    lookingFor: "Route handlers, ReadableStream, incremental rendering, cancellation and error states.",
  },
  {
    category: "Scenario",
    question: "A designer and a backend engineer disagree on an API shape that blocks your sprint. What do you do?",
    lookingFor: "Facilitating a decision, trade-offs, unblocking with a temporary contract.",
  },
  {
    category: "Behavioral",
    question: "Describe a production bug you caused. How did you find it and what changed afterwards?",
    lookingFor: "Ownership, debugging steps, communication, prevention.",
  },
  {
    category: "Gap probe",
    question: "The role asks for mentoring juniors. Where has that shown up in your work so far?",
    lookingFor: "Specific examples of reviews, pairing or onboarding, even if informal.",
  },
  {
    category: "Technical",
    question: "When would you reach for Context, and when for Redux Toolkit or a server-state library?",
    lookingFor: "Re-render cost, server vs client state, team scale.",
  },
  {
    category: "Scenario",
    question: "Your page's LCP jumped from 1.8s to 4s after a release. How do you investigate?",
    lookingFor: "Measure, compare builds, check images/fonts/bundles, roll back if needed.",
  },
];

export function mockQuestions(settings: InterviewSettings): GeneratedQuestion[] {
  return BANK.slice(0, settings.questionCount).map((q, i) => ({ ...q, id: i + 1 }));
}

export function mockInterviewTurn(messages: ChatMessage[], questions: GeneratedQuestion[]): string {
  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  const current = lastAssistant ? parseTurn(lastAssistant.content).questionId ?? 0 : 0;
  const next = current + 1;
  if (!lastAssistant) {
    return `[Q1] Hi, I'm Alex — thanks for making the time today. Let's dive straight in. ${questions[0]?.question ?? ""}`;
  }
  if (next > questions.length) {
    return "[END] That's everything from me — thank you, you gave me a lot to think about. Hit “See my scorecard” whenever you're ready.";
  }
  const reactions = ["Got it, thanks.", "Nice — that's a clear example.", "Okay, makes sense.", "Interesting, thanks for the detail."];
  return `[Q${next}] ${reactions[next % reactions.length]} ${questions[next - 1].question}`;
}

export function mockFeedback(questions: GeneratedQuestion[], answeredIds: number[]): InterviewFeedback {
  const reviewed = questions.filter((q) => answeredIds.includes(q.id));
  return {
    overallScore: 78,
    readiness: "Almost ready",
    verdict: "Solid fundamentals and clear examples — tighten your stories with numbers and you're interview-ready.",
    categories: [
      { name: "Communication", score: 8, comment: "Answers were easy to follow and stayed on topic." },
      { name: "Technical depth", score: 7, comment: "Good grasp of rendering; go one level deeper on trade-offs." },
      { name: "Structure (STAR)", score: 7, comment: "Situations were clear, results were sometimes missing." },
      { name: "Role fit", score: 9, comment: "Your ERP and AI work map directly onto this role." },
    ],
    strengths: [
      "Concrete examples from real projects instead of generic statements.",
      "Explained technical choices in plain language.",
    ],
    improvements: [
      "Close every story with a measurable result.",
      "Name the trade-off you rejected, not just the option you chose.",
    ],
    questionReviews: reviewed.map((q, i) => ({
      questionId: q.id,
      score: [8, 7, 9, 6, 8, 7, 8, 7][i % 8],
      summary: "You described the approach you took and the outcome at a high level.",
      feedback: "Good structure. Add one number that shows impact and one trade-off you considered.",
      strongerAnswer:
        "Situation: our order table froze with 10k rows. Action: I profiled renders, virtualized the list, memoized row cells and moved filtering server-side. Result: interaction time dropped from ~900ms to under 100ms, and support tickets about slowness stopped.",
    })),
  };
}

/** Streams a string in small chunks to imitate token streaming. */
export async function* mockStream(text: string): AsyncGenerator<string> {
  const words = text.split(/(\s+)/);
  for (const word of words) {
    await new Promise((r) => setTimeout(r, 18));
    yield word;
  }
}

export function mockReview(): RawReview {
  return {
    verdict: "A working answer with clear state, held back by one large component.",
    criteria: [
      { id: "correctness", score: 8, reason: "App covers every requirement, though jumping between items quickly isn't handled." },
      { id: "modularity", score: 6, reason: "App holds the data, the logic and all the markup, so no part can be reused alone." },
      { id: "quality", score: 7, reason: "Names are clear, but the same class string is repeated three times." },
      { id: "robustness", score: 6, reason: "The timer is cleaned up, but an empty list would crash the first render." },
      { id: "accessibility", score: 5, reason: "The controls are buttons, but they have no labels for screen readers." },
    ],
    strengths: ["Derived values are worked out during render instead of being stored."],
    improvements: [
      { title: "Split App into smaller parts", detail: "Move the list item into its own component that takes props. App then only owns state, and the item can be tested alone." },
      { title: "Handle an empty list", detail: "Return a short message when there are no items. At the moment items[0].id fails." },
    ],
  };
}
