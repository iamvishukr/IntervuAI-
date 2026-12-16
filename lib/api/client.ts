import { STREAM_ERROR_MARKER } from "@/lib/turns";
import type { ChatMessage, Difficulty, GeneratedQuestion, InterviewFeedback, InterviewSettings } from "@/lib/types";

/** Browser-side calls to our own API routes. Every failure throws an Error with a message fit to show. */

async function readError(res: Response): Promise<string> {
  const data = await res.json().catch(() => null);
  return data?.error || `Request failed (${res.status}). Please try again.`;
}

async function post(path: string, body: unknown, signal?: AbortSignal): Promise<Response> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) throw new Error(await readError(res));
  return res;
}

export async function parseResume(file: File): Promise<{ text: string; filename: string; words: number }> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/parse-resume", { method: "POST", body: form });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Couldn't read that file.");
  return data;
}

export async function generateQuestions(body: {
  jobDescription: string;
  resume: string;
  settings: InterviewSettings;
}): Promise<GeneratedQuestion[]> {
  const data = await (await post("/api/generate-questions", body)).json();
  return data.questions;
}

export async function scoreInterview(body: {
  messages: ChatMessage[];
  questions: GeneratedQuestion[];
  jobDescription: string;
}): Promise<InterviewFeedback> {
  const data = await (await post("/api/feedback", body)).json();
  return data.feedback;
}

/**
 * Streams the interviewer's next turn. `onText` gets the whole reply so far each
 * time more arrives, starting with "" once the stream opens.
 */
export async function streamInterviewTurn(
  body: {
    messages: ChatMessage[];
    jobDescription: string;
    resume: string;
    questions: GeneratedQuestion[];
    difficulty: Difficulty;
  },
  opts: { signal: AbortSignal; onText: (text: string) => void }
): Promise<void> {
  const res = await post("/api/interview", body, opts.signal);
  const reader = res.body?.getReader();
  if (!reader) throw new Error("Your browser doesn't support streaming responses.");
  const decoder = new TextDecoder();
  let text = "";
  opts.onText(text);
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    const markerAt = text.indexOf(STREAM_ERROR_MARKER);
    if (markerAt >= 0) {
      const message = text.slice(markerAt + STREAM_ERROR_MARKER.length) || "The reply was interrupted.";
      opts.onText(text.slice(0, markerAt));
      throw new Error(message);
    }
    opts.onText(text);
  }
  if (!text.trim()) throw new Error("Alex didn't reply. Please try again.");
}
