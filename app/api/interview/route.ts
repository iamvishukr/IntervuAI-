import { NextRequest, NextResponse } from "next/server";
import {
  isMockMode,
  openTextStream,
  STREAM_ERROR_MARKER,
  toGeminiContents,
  toUserError,
} from "@/lib/gemini";
import { mockInterviewTurn, mockStream } from "@/lib/mock";
import type { ChatMessage, Difficulty, GeneratedQuestion } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const STYLE: Record<Difficulty, string> = {
  friendly:
    "Warm and encouraging, like an early screening call. Follow up only if an answer is very thin.",
  realistic:
    "Professional and fair, like a real interview loop. Follow up when an answer is vague or misses the result.",
  tough:
    "Demanding, like a final round at a top company. Push for specifics, numbers and trade-offs; challenge weak reasoning politely but directly.",
};

function buildSystemPrompt(opts: {
  jobDescription: string;
  resume: string;
  questions: GeneratedQuestion[];
  difficulty: Difficulty;
}): string {
  const list = opts.questions.map((q) => `Q${q.id}. [${q.category}] ${q.question}`).join("\n");
  const last = opts.questions.length;
  return `You are "Alex", an experienced interviewer running a realistic mock interview over chat.

STYLE
${STYLE[opts.difficulty]}

JOB DESCRIPTION
${opts.jobDescription.slice(0, 6000)}

CANDIDATE RESUME
${opts.resume.slice(0, 6000)}

PLANNED QUESTIONS (ask in this order)
${list}

TURN FORMAT — REQUIRED
Begin EVERY reply with a marker, then your message:
- "[Q<n>]" where n is the planned question you are asking or following up on in this reply.
- "[END]" only when the interview is over.
Never put the marker anywhere else, never explain it, never reveal the planned list.

FLOW
- First reply: one warm sentence introducing yourself, then ask Q1. Start with "[Q1]".
- After each answer: a brief, natural reaction (a few words, no praise inflation), then either
  (a) ONE short follow-up on the same question if the answer was vague, missed the result, or skipped the "how" — keep the same [Q<n>] marker; or
  (b) move to the next planned question with the next marker.
- Ask at most one follow-up per planned question, then move on.
- If the candidate asks to skip or says they don't know, acknowledge it kindly and move on.
- If the candidate asks a clarifying question, answer it in one sentence and restate the question (same marker).
- After Q${last} is answered (including any follow-up), reply with "[END]", thank them in one or two sentences and tell them they can open their scorecard.
- If the candidate goes off-topic, steer back to the current question.

RULES
- One question per turn. Never list multiple questions.
- Under 90 words per turn. Conversational plain text — no markdown, no bullet points, no headings.
- Stay in character. Don't coach, score or summarize performance during the interview.`;
}

export async function POST(req: NextRequest) {
  let body: {
    messages?: ChatMessage[];
    jobDescription?: string;
    resume?: string;
    questions?: GeneratedQuestion[];
    difficulty?: Difficulty;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  const questions = Array.isArray(body.questions) ? body.questions : [];
  const difficulty: Difficulty =
    body.difficulty === "friendly" || body.difficulty === "tough" ? body.difficulty : "realistic";

  if (messages.length === 0 || messages[0].role !== "user") {
    return NextResponse.json({ error: "The conversation must start with the candidate." }, { status: 400 });
  }
  if (questions.length === 0) {
    return NextResponse.json({ error: "No interview questions were provided." }, { status: 400 });
  }

  let chunks: AsyncGenerator<string>;
  try {
    chunks = isMockMode()
      ? mockStream(mockInterviewTurn(messages.slice(1), questions))
      : await openTextStream({
          system: buildSystemPrompt({
            jobDescription: body.jobDescription ?? "",
            resume: body.resume ?? "",
            questions,
            difficulty,
          }),
          // Keep the context bounded on long interviews: the kickoff + the latest turns.
          contents: toGeminiContents(messages.length > 40 ? [messages[0], ...messages.slice(-39)] : messages),
          maxOutputTokens: 1024,
        });
  } catch (err) {
    const e = toUserError(err);
    return NextResponse.json({ error: e.message }, { status: e.status });
  }

  const encoder = new TextEncoder();
  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = 0;
      try {
        for await (const text of chunks) {
          sent += text.length;
          controller.enqueue(encoder.encode(text));
        }
        if (sent === 0) {
          controller.enqueue(
            encoder.encode(`${STREAM_ERROR_MARKER}The interviewer didn't reply. Please try again.`)
          );
        }
      } catch (err) {
        controller.enqueue(encoder.encode(`${STREAM_ERROR_MARKER}${toUserError(err).message}`));
      } finally {
        controller.close();
      }
    },
    async cancel() {
      await chunks.return?.(undefined);
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
