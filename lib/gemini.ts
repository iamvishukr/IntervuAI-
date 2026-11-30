import { ApiError, GoogleGenAI, ThinkingLevel } from "@google/genai";
import type { Content, ThinkingConfig } from "@google/genai";
import type { ChatMessage } from "@/lib/types";

/**
 * Models are tried in order. The first one that answers wins.
 * - gemini-2.5-flash: fast and dependable on the free tier. If Google retires it,
 *   the 404 is instant and the next model takes over.
 * - gemini-3.5-flash: newest Flash model; often busy (503) on the free tier.
 * - gemini-3.1-flash-lite: cheapest stable model, separate free-tier quota.
 * Set GEMINI_MODEL (comma-separated) to put your own models first.
 */
const DEFAULT_MODELS = ["gemini-2.5-flash", "gemini-3.5-flash", "gemini-3.1-flash-lite"];

/**
 * Models that just failed with overload, quota or a timeout are skipped for a
 * minute (per server instance), so later requests don't wait on them again.
 */
const COOLDOWN_MS = 60_000;
const coolingUntil = new Map<string, number>();

export function modelChain(): string[] {
  const fromEnv = (process.env.GEMINI_MODEL || "")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  const all = Array.from(new Set([...fromEnv, ...DEFAULT_MODELS]));
  const now = Date.now();
  const ready = all.filter((m) => (coolingUntil.get(m) ?? 0) <= now);
  // If everything is cooling down, try them all anyway.
  return ready.length ? [...ready, ...all.filter((m) => !ready.includes(m))] : all;
}

export function isMockMode(): boolean {
  return process.env.MOCK_AI === "1";
}

let cachedClient: GoogleGenAI | null = null;

export function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AppError(
      "The AI isn't configured yet: GEMINI_API_KEY is missing. Add your free key from https://aistudio.google.com/apikey to .env.local (or your Vercel environment variables).",
      500
    );
  }
  // v1beta is required: the v1 API rejects system instructions, JSON schemas and thinking config.
  if (!cachedClient) cachedClient = new GoogleGenAI({ apiKey, apiVersion: "v1beta" });
  return cachedClient;
}

/** An error whose message is safe to show to the user. */
export class AppError extends Error {
  constructor(message: string, public status = 500) {
    super(message);
    this.name = "AppError";
  }
}

type Effort = "fast" | "careful";

/**
 * Thinking tokens count against maxOutputTokens, so an unbounded thinking budget
 * can leave nothing for the actual answer. Gemini 2.5 takes a token budget;
 * Gemini 3.x takes a thinking level (Pro models don't support MINIMAL).
 */
function thinkingFor(model: string, effort: Effort): ThinkingConfig {
  if (model.startsWith("gemini-2.5")) {
    return { thinkingBudget: effort === "fast" ? 0 : 1024 };
  }
  const isPro = model.includes("pro");
  if (effort === "fast") {
    return { thinkingLevel: isPro ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL };
  }
  return { thinkingLevel: ThinkingLevel.LOW };
}

/* ------------------------------------------------------------------ */
/* Error classification                                                */
/* ------------------------------------------------------------------ */

function statusOf(err: unknown): number | undefined {
  if (err instanceof ApiError) return err.status;
  if (err instanceof AppError) return err.status;
  const text = err instanceof Error ? err.message : String(err);
  const match = text.match(/"code"\s*:\s*(\d{3})/) || text.match(/\b(4\d\d|5\d\d)\b/);
  return match ? Number(match[1]) : undefined;
}

function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : String(err ?? "");
}

function isModelUnavailable(err: unknown): boolean {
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

function isTimeout(err: unknown): boolean {
  const name = err instanceof Error ? err.name : "";
  const text = messageOf(err).toLowerCase();
  return name === "AbortError" || name === "TimeoutError" || text.includes("aborted") || text.includes("timeout");
}

function isRateLimited(err: unknown): boolean {
  const text = messageOf(err).toLowerCase();
  return statusOf(err) === 429 || text.includes("resource_exhausted") || text.includes("quota");
}

function isTransient(err: unknown): boolean {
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

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Runs `fn` against each model in the chain until one succeeds.
 * - Unavailable model or exhausted quota → move to the next model right away.
 * - Overloaded / network blip → one retry on the same model, then move on.
 * - Unreadable output (our own validation errors) → one retry on the same model.
 * - Anything else (bad key, bad request) → stop and report.
 */
/** Stay under Vercel's 60s function limit, leaving time to respond. */
const TOTAL_BUDGET_MS = 50_000;
const PER_CALL_MS = 20_000;

export async function withModelFallback<T>(
  fn: (model: string, timeoutMs: number) => Promise<T>
): Promise<T> {
  const started = Date.now();
  let lastError: unknown;
  outer: for (const model of modelChain()) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const remaining = TOTAL_BUDGET_MS - (Date.now() - started);
      if (remaining < 4_000) break outer;
      try {
        return await fn(model, Math.min(PER_CALL_MS, remaining));
      } catch (err) {
        lastError = err;
        console.warn(
          `[gemini] ${model} attempt ${attempt + 1} failed (${statusOf(err) ?? "no status"}): ${messageOf(err).slice(0, 500)}`
        );
        if (isModelUnavailable(err)) break;
        // Busy, out of quota or slow: skip this model for a while and try the next one now.
        if (isRateLimited(err) || isTimeout(err) || isTransient(err)) {
          coolingUntil.set(model, Date.now() + COOLDOWN_MS);
          break;
        }
        // Unreadable output: one more try on the same model.
        if (err instanceof OutputError && attempt === 0) {
          await sleep(400);
          continue;
        }
        if (err instanceof OutputError) break;
        throw toUserError(err);
      }
    }
  }
  throw toUserError(lastError ?? new AppError("Gemini took too long to answer. Please try again.", 504));
}

/** Model output we couldn't use (empty, truncated, malformed). Retryable. */
export class OutputError extends Error {}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** Maps our chat messages to Gemini's content format (Gemini uses "model", not "assistant"). */
export function toGeminiContents(messages: ChatMessage[]): Content[] {
  return messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
}

/**
 * Parses model output as JSON. With a response schema this is usually a straight
 * JSON.parse, but we still defend against markdown fences and stray prose.
 */
export function parseModelJson<T>(raw: string): T {
  if (!raw || !raw.trim()) throw new OutputError("The model returned an empty response.");
  const cleaned = raw.replace(/```json/gi, "").replace(/```/g, "").trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    // fall through to bracket extraction
  }
  const start = cleaned.search(/[[{]/);
  const end = Math.max(cleaned.lastIndexOf("}"), cleaned.lastIndexOf("]"));
  if (start >= 0 && end > start) {
    try {
      return JSON.parse(cleaned.slice(start, end + 1)) as T;
    } catch {
      // fall through
    }
  }
  throw new OutputError("The model returned a response that couldn't be read.");
}

/** Structured (JSON) generation with model fallback, retries and validation. */
export async function generateJson<T>(opts: {
  system: string;
  prompt: string;
  schema: unknown;
  validate: (value: T) => T;
  maxOutputTokens?: number;
}): Promise<T> {
  const client = getClient();
  return withModelFallback(async (model, timeoutMs) => {
    const result = await client.models.generateContent({
      model,
      contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
      config: {
        abortSignal: AbortSignal.timeout(timeoutMs),
        systemInstruction: opts.system,
        responseMimeType: "application/json",
        responseSchema: opts.schema as never,
        thinkingConfig: thinkingFor(model, "careful"),
        maxOutputTokens: opts.maxOutputTokens ?? 8192,
      },
    });
    const parsed = parseModelJson<T>(result.text || "");
    return opts.validate(parsed);
  });
}

/**
 * Opens a streaming chat completion. The first chunk is awaited before
 * returning, so API errors (bad key, quota, unavailable model) surface here —
 * where we can still fall back to another model or return a proper HTTP error —
 * instead of halfway through a streamed response.
 */
export async function openTextStream(opts: {
  system: string;
  contents: Content[];
  maxOutputTokens?: number;
}): Promise<AsyncGenerator<string>> {
  const client = getClient();
  return withModelFallback(async (model, timeoutMs) => {
    // Only the wait for the first chunk is time-boxed; once text flows it may finish.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(timeoutMs, 15_000));
    const stream = await client.models.generateContentStream({
      model,
      contents: opts.contents,
      config: {
        abortSignal: controller.signal,
        systemInstruction: opts.system,
        thinkingConfig: thinkingFor(model, "fast"),
        maxOutputTokens: opts.maxOutputTokens ?? 1024,
        temperature: model.startsWith("gemini-2.5") ? 0.8 : undefined,
      },
    });
    const iterator = stream[Symbol.asyncIterator]();
    let first: IteratorResult<{ text?: string }>;
    try {
      first = await iterator.next();
    } finally {
      clearTimeout(timer);
    }
    async function* chunks(): AsyncGenerator<string> {
      if (!first.done && first.value.text) yield first.value.text;
      if (first.done) return;
      while (true) {
        const next = await iterator.next();
        if (next.done) return;
        if (next.value.text) yield next.value.text;
      }
    }
    return chunks();
  });
}

export { STREAM_ERROR_MARKER } from "@/lib/turns";
