import {
  AppError,
  isModelUnavailable,
  isRateLimited,
  isTimeout,
  isTransient,
  messageOf,
  OutputError,
  statusOf,
  toUserError,
} from "./errors";
import { coolDown, modelChain } from "./models";

/** Stay under Vercel's 60s function limit, leaving time to respond. */
const TOTAL_BUDGET_MS = 50_000;
const PER_CALL_MS = 20_000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Runs `fn` against each model in the chain until one succeeds.
 * - Unavailable model or exhausted quota → move to the next model right away.
 * - Overloaded / network blip → one retry on the same model, then move on.
 * - Unreadable output (our own validation errors) → one retry on the same model.
 * - Anything else (bad key, bad request) → stop and report.
 */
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
          coolDown(model);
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
