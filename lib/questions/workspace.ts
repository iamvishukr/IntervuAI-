import { readFile } from "node:fs/promises";
import path from "node:path";
import { deflateRawSync } from "node:zlib";
import { CODE_EDITOR_URL } from "@/lib/config";
import type { LldQuestion } from "./types";

/** Server only: reads exercise files. next.config.mjs makes sure they are deployed. */
const read = (...parts: string[]) => readFile(path.join(process.cwd(), "content", "questions", ...parts), "utf8");

const INDEX_HTML = (title: string) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`;

const MAIN_JSX = `import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')).render(<App />)
`;

const PACKAGE_JSON = (name: string) =>
  `${JSON.stringify({ name, private: true, type: "module", dependencies: { react: "^19.0.0", "react-dom": "^19.0.0" } }, null, 2)}\n`;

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
    starterUrl: editorLink(q.title, {
      "src/App.jsx": starter,
      "src/index.css": css,
      "src/main.jsx": MAIN_JSX,
      "index.html": INDEX_HTML(q.title),
      "package.json": PACKAGE_JSON(q.slug),
    }),
  };
}
