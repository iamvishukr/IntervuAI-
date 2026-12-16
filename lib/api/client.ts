import { STREAM_ERROR_MARKER } from "@/lib/turns";
import type { CodeReview } from "@/lib/scoring";
import type { ChatMessage, Difficulty, GeneratedQuestion, InterviewFeedback, InterviewSettings } from "@/lib/types";

/** Browser-side calls to our own API routes. Every failure throws an Error with a message fit to show. */

async function readError(res: Response): Promise<string> {
  // The session ended while the page was open.
  if (res.status === 401) window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname)}`);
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
  if (!res.ok) throw new Error(await readError(res));
  return res.json();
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

export interface Account {
  user: { name: string; email: string } | null;
  completed: string[];
}

export async function fetchAccount(): Promise<Account> {
  const res = await fetch("/api/me");
  if (!res.ok) throw new Error(await readError(res));
  return res.json();
}

export async function saveCompleted(slug: string, completed: boolean): Promise<void> {
  await post("/api/progress", { slug, completed });
}

export async function scoreCode(body: {
  files: Record<string, string>;
  slug?: string;
  question?: string;
}): Promise<{ review: CodeReview; completed: boolean }> {
  return (await post("/api/score", body)).json();
}

export async function fetchLastReview(slug: string): Promise<CodeReview | null> {
  const res = await fetch(`/api/score?slug=${encodeURIComponent(slug)}`);
  if (!res.ok) throw new Error(await readError(res));
  return (await res.json()).review;
}

/** Log in, sign up or log out. Throws with the server's reason when it fails. */
export async function authRequest(action: "sign-in/email" | "sign-up/email" | "sign-out", body: object = {}): Promise<void> {
  const res = await fetch(`/api/auth/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.ok) return;
  if (res.status === 429) throw new Error("Too many tries. Wait a minute, then try again.");
  const data = await res.json().catch(() => null);
  throw new Error(data?.message || "That didn't work. Please try again.");
}
