import { ApiError } from "@google/genai";

/** An error whose message is safe to show to the user. */
export class AppError extends Error {
  constructor(message: string, public status = 500) {
    super(message);
    this.name = "AppError";
  }
}

/** Model output we couldn't use (empty, truncated, malformed). Retryable. */
export class OutputError extends Error {}

/* ---------- Classification ---------- */

export function statusOf(err: unknown): number | undefined {
  if (err instanceof ApiError) return err.status;
  if (err instanceof AppError) return err.status;
  const text = err instanceof Error ? err.message : String(err);
  const match = text.match(/"code"\s*:\s*(\d{3})/) || text.match(/\b(4\d\d|5\d\d)\b/);
  return match ? Number(match[1]) : undefined;
}

export function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : String(err ?? "");
}

export function isModelUnavailable(err: unknown): boolean {
  const status = statusOf(err);
  const text = messageOf(err).toLowerCase();
  return (
    status === 404 ||
    text.includes("not found") ||
    text.includes("no longer available") ||
    text.includes("is not supported") ||
    text.includes("deprecated")
  );
}

export function isTimeout(err: unknown): boolean {
  const name = err instanceof Error ? err.name : "";
  const text = messageOf(err).toLowerCase();
  return name === "AbortError" || name === "TimeoutError" || text.includes("aborted") || text.includes("timeout");
}

export function isRateLimited(err: unknown): boolean {
  const text = messageOf(err).toLowerCase();
  return statusOf(err) === 429 || text.includes("resource_exhausted") || text.includes("quota");
}

export function isTransient(err: unknown): boolean {
  const status = statusOf(err);
  const text = messageOf(err).toLowerCase();
  return (
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    text.includes("overloaded") ||
    text.includes("unavailable") ||
    text.includes("fetch failed") ||
    text.includes("econnreset") ||
    text.includes("timed out")
  );
}

/** Turns any SDK/network error into a short message a user can act on. */
export function toUserError(err: unknown): AppError {
  if (err instanceof AppError) return err;
  const status = statusOf(err);
  const text = messageOf(err).toLowerCase();

  if (status === 401 || status === 403 || text.includes("api key not valid") || text.includes("permission")) {
    return new AppError(
      "The Gemini API key was rejected. Check that GEMINI_API_KEY is set correctly and the key is active in Google AI Studio.",
      500
    );
  }
  if (isTimeout(err)) {
    return new AppError("Gemini took too long to answer. Please try again.", 504);
  }
  if (isRateLimited(err)) {
    return new AppError(
      "The free Gemini quota is busy right now. Wait about 30 seconds, then try again.",
      429
    );
  }
  if (text.includes("fetch failed") || text.includes("econnreset") || text.includes("enotfound")) {
    return new AppError("Couldn't reach Gemini right now. Check the server's connection and try again.", 503);
  }
  if (isTransient(err)) {
    return new AppError("Gemini is overloaded at the moment. Please try again in a few seconds.", 503);
  }
  if (isModelUnavailable(err)) {
    return new AppError(
      "None of the configured Gemini models are available. Set GEMINI_MODEL to a current model ID.",
      502
    );
  }
  if (text.includes("safety") || text.includes("blocked")) {
    return new AppError("The AI declined to answer that. Try rephrasing your message.", 400);
  }
  return new AppError("Something went wrong talking to the AI. Please try again.", 500);
}
