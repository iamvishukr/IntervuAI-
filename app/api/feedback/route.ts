import { NextRequest, NextResponse } from "next/server";
import { Type } from "@google/genai";
import { generateJson, isMockMode, OutputError, toUserError } from "@/lib/gemini";
import { mockFeedback } from "@/lib/mock";
import { parseTurn } from "@/lib/turns";
import type {
  ChatMessage,
  GeneratedQuestion,
  InterviewFeedback,
  Readiness,
} from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const READINESS: Readiness[] = ["Ready", "Almost ready", "Needs practice", "Not yet"];

const feedbackSchema = {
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
function buildTranscript(messages: ChatMessage[]) {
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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const messages: ChatMessage[] = Array.isArray(body?.messages) ? body.messages : [];
    const questions: GeneratedQuestion[] = Array.isArray(body?.questions) ? body.questions : [];
    const jobDescription: string = body?.jobDescription ?? "";

    const { transcript, answered } = buildTranscript(messages);
    if (answered.length === 0) {
      return NextResponse.json(
        { error: "Answer at least one question before asking for your scorecard." },
        { status: 400 }
      );
    }

    if (isMockMode()) {
      return NextResponse.json({ feedback: mockFeedback(questions, answered) });
    }

    const questionList = questions
      .filter((q) => answered.includes(q.id))
      .map((q) => `Q${q.id}. ${q.question}\n   A strong answer covers: ${q.lookingFor || "n/a"}`)
      .join("\n");

    const feedback = await generateJson<InterviewFeedback>({
      system:
        "You are a senior hiring manager writing candid, specific, constructive interview feedback. You never inflate scores. Respond only with the requested JSON.",
      prompt: `Evaluate this mock interview against the job description.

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
${transcript.slice(0, 16000)}`,
      schema: feedbackSchema,
      maxOutputTokens: 8192,
      validate: (value) => {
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
      },
    });

    return NextResponse.json({ feedback });
  } catch (err) {
    const e = toUserError(err);
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
}
