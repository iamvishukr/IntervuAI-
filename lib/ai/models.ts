import { ThinkingLevel } from "@google/genai";
import type { ThinkingConfig } from "@google/genai";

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

/** Skip this model for a while; the next one in the chain takes over. */
export function coolDown(model: string): void {
  coolingUntil.set(model, Date.now() + COOLDOWN_MS);
}

export type Effort = "fast" | "careful";

/**
 * Thinking tokens count against maxOutputTokens, so an unbounded thinking budget
 * can leave nothing for the actual answer. Gemini 2.5 takes a token budget;
 * Gemini 3.x takes a thinking level (Pro models don't support MINIMAL).
 */
export function thinkingFor(model: string, effort: Effort): ThinkingConfig {
  if (model.startsWith("gemini-2.5")) {
    return { thinkingBudget: effort === "fast" ? 0 : 1024 };
  }
  const isPro = model.includes("pro");
  if (effort === "fast") {
    return { thinkingLevel: isPro ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL };
  }
  return { thinkingLevel: ThinkingLevel.LOW };
}
