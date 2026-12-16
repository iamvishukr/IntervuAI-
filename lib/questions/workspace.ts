import { readFile } from "node:fs/promises";
import path from "node:path";
import { deflateRawSync } from "node:zlib";
import { CODE_EDITOR_URL } from "@/lib/config";
import { projectFiles } from "@/lib/editor-template";
import type { LldQuestion } from "./types";

/** Server only: reads exercise files. next.config.mjs makes sure they are deployed. */
const read = (...parts: string[]) => readFile(path.join(process.cwd(), "content", "questions", ...parts), "utf8");

/**
 * Chevwren opens a project packed into the link: #p= plus base64url of deflated JSON.
 * This is the same format as its Share button.
 */
function editorLink(name: string, files: Record<string, string>): string {
  const packed = deflateRawSync(JSON.stringify({ name, files }), { level: 9 }).toString("base64url");
  return `${CODE_EDITOR_URL}#p=${packed}`;
}

export const readStarter = (slug: string) => read(slug, "starter.jsx");

export async function getWorkspace(q: LldQuestion) {
  const [base, styles, starter, solution] = await Promise.all([
    read("base.css"),
    read(q.slug, "styles.css"),
    readStarter(q.slug),
    read(q.slug, "solution.jsx"),
  ]);
  const css = `${base}\n${styles}`;
  return {
    solution,
    styles,
    starterUrl: editorLink(q.title, projectFiles(q.title, starter, css)),
  };
}
