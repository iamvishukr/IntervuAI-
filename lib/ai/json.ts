import { getClient } from "./client";
import { OutputError } from "./errors";
import { withModelFallback } from "./fallback";
import { thinkingFor } from "./models";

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
