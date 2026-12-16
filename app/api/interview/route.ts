import { NextRequest, NextResponse } from "next/server";
import { isMockMode, openTextStream, toGeminiContents, toUserError } from "@/lib/ai";
import { mockInterviewTurn, mockStream } from "@/lib/mock";
import { buildInterviewPrompt } from "@/lib/prompts/interview";
import { STREAM_ERROR_MARKER } from "@/lib/turns";
import { apiUser } from "@/lib/server/auth";
import type { ChatMessage, Difficulty, GeneratedQuestion } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const { denied } = await apiUser();
  if (denied) return denied;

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
          system: buildInterviewPrompt({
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
