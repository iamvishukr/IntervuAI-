/** Where our Chevwren IDE is deployed. next.config.mjs passes requests through to it. */
export const CODE_EDITOR_ORIGIN = (process.env.CODE_EDITOR_ORIGIN || "https://chevwren.vercel.app").replace(/\/$/, "");

/**
 * The IDE's address on this site. Serving it from here lets us read the code people
 * write (see lib/editor-projects.ts), which the browser forbids across sites.
 */
export const CODE_EDITOR_URL = "/editor";
