import { GoogleGenAI } from "@google/genai";
import { AppError } from "./errors";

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
