/**
 * The app's only door to a language model. Routes use these helpers and never
 * touch the Gemini SDK, so another provider (or our own model) can be added here
 * without changing the rest of the app.
 */
export { isMockMode } from "./client";
export { AppError, OutputError, toUserError } from "./errors";
export { generateJson } from "./json";
export { openTextStream, toGeminiContents } from "./stream";
