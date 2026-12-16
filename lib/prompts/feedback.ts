import { Type } from "@google/genai";
import { OutputError } from "@/lib/ai/errors";
import { parseTurn } from "@/lib/turns";
import type { ChatMessage, GeneratedQuestion, InterviewFeedback, Readiness } from "@/lib/types";

const READINESS: Readiness[] = ["Ready", "Almost ready", "Needs practice", "Not yet"];

export const feedbackSchema = {
  type: Type.OBJECT,
  properties: {
    overallScore: { type: Type.NUMBER },
    readiness: { type: Type.STRING, enum: READINESS },
    verdict: { type: Type.STRING },
    categories: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          score: { type: Type.NUMBER },
          comment: { type: Type.STRING },
        },
        required: ["name", "score", "comment"],
      },
    },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
    questionReviews: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          questionId: { type: Type.NUMBER },
          score: { type: Type.NUMBER },
          summary: { type: Type.STRING },
          feedback: { type: Type.STRING },
          strongerAnswer: { type: Type.STRING },
        },
        required: ["questionId", "score", "summary", "feedback", "strongerAnswer"],
      },
    },
  },
  required: ["overallScore", "readiness", "verdict", "categories", "strengths", "improvements", "questionReviews"],
};

const clamp = (n: unknown, max: number) => Math.max(0, Math.min(max, Math.round(Number(n) || 0)));

/** Builds a transcript that labels each exchange with its planned question. */
export function buildTranscript(messages: ChatMessage[]) {
  let current = 0;
  const answered = new Set<number>();
  const lines: string[] = [];
  for (const m of messages) {
    if (m.role === "assistant") {
      const turn = parseTurn(m.content);
      if (turn.questionId) current = turn.questionId;
      else if (!current && !turn.ended) current = 1; // unmarked opening turn asks Q1
      lines.push(`INTERVIEWER${current ? ` (Q${current})` : ""}: ${turn.text}`);
    } else {
      if (current) answered.add(current);
      lines.push(`CANDIDATE${current ? ` (answering Q${current})` : ""}: ${m.content}`);
    }
  }
  return { transcript: lines.join("\n\n"), answered: Array.from(answered) };
}

export const FEEDBACK_SYSTEM =
  "You are a senior hiring manager writing candid, specific, constructive interview feedback. You never inflate scores. Respond only with the requested JSON.";

export function buildFeedbackPrompt(opts: {
  questions: GeneratedQuestion[];
  answered: number[];
  jobDescription: string;
  transcript: string;
}): string {
  const { questions, answered, jobDescription, transcript } = opts;
  const questionList = questions
    .filter((q) => answered.includes(q.id))
    .map((q) => `Q${q.id}. ${q.question}\n   A strong answer covers: ${q.lookingFor || "n/a"}`)
    .join("\n");

  return `Evaluate this mock interview against the job description.

Scoring guide (be honest — short or generic answers score low):
- 90-100: would clearly pass a real loop. 75-89: solid, minor gaps. 55-74: mixed. Below 55: not ready yet.
- "readiness": "Ready" (85+), "Almost ready" (70-84), "Needs practice" (50-69), "Not yet" (<50).

Return JSON with:
- "overallScore": 0-100
- "readiness": one of ${READINESS.map((r) => `"${r}"`).join(", ")}
- "verdict": one candid sentence
- "categories": exactly 4 items named "Communication", "Technical depth", "Structure (STAR)", "Role fit", each with "score" 0-10 and one specific "comment"
- "strengths": 2-3 short specific strings
- "improvements": 2-3 short actionable strings
- "questionReviews": one item per answered question (${answered.map((n) => `Q${n}`).join(", ")}), each with
  "questionId" (number), "score" 0-10, "summary" (one sentence: what the candidate actually said),
  "feedback" (one or two sentences: what to fix), and "strongerAnswer" (a 50-90 word model answer in first person that uses the candidate's real background from the transcript — do not invent employers or numbers they didn't mention; use placeholders like [X%] instead).

QUESTIONS ANSWERED
${questionList}

JOB DESCRIPTION
${jobDescription.slice(0, 5000)}

TRANSCRIPT
${transcript.slice(0, 16000)}`;
}

/** Clamps scores, fills gaps and drops reviews for questions that weren't answered. */
export function validateFeedback(value: InterviewFeedback, answered: number[]): InterviewFeedback {
  if (typeof value?.overallScore !== "number" || !Array.isArray(value?.categories)) {
    throw new OutputError("Model returned malformed feedback.");
  }
  const score = clamp(value.overallScore, 100);
  return {
    overallScore: score,
    readiness: READINESS.includes(value.readiness)
      ? value.readiness
      : score >= 85
        ? "Ready"
        : score >= 70
          ? "Almost ready"
          : score >= 50
            ? "Needs practice"
            : "Not yet",
    verdict: String(value.verdict || "").trim(),
    categories: value.categories.slice(0, 4).map((c) => ({
      name: String(c.name),
      score: clamp(c.score, 10),
      comment: String(c.comment || ""),
    })),
    strengths: (value.strengths || []).map(String).slice(0, 3),
    improvements: (value.improvements || []).map(String).slice(0, 3),
    questionReviews: (value.questionReviews || [])
      .filter((r) => answered.includes(Number(r.questionId)))
      .map((r) => ({
        questionId: Number(r.questionId),
        score: clamp(r.score, 10),
        summary: String(r.summary || ""),
        feedback: String(r.feedback || ""),
        strongerAnswer: String(r.strongerAnswer || ""),
      })),
  };
}
