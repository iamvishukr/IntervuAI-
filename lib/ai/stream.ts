import type { Content } from "@google/genai";
import type { ChatMessage } from "@/lib/types";
import { getClient } from "./client";
import { withModelFallback } from "./fallback";
import { thinkingFor } from "./models";

/** Maps our chat messages to Gemini's content format (Gemini uses "model", not "assistant"). */
export function toGeminiContents(messages: ChatMessage[]): Content[] {
  return messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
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
