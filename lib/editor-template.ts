/** The files every IDE project starts with, around the given App. */
export function projectFiles(title: string, app: string, css: string): Record<string, string> {
  return {
    "src/App.jsx": app,
    "src/index.css": css,
    "src/main.jsx": `import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')).render(<App />)
`,
    "index.html": `<!doctype html>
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
`,
    "package.json": `${JSON.stringify(
      { name: "answer", private: true, type: "module", dependencies: { react: "^19.0.0", "react-dom": "^19.0.0" } },
      null,
      2
    )}\n`,
  };
}

/** What the IDE opens with during a mock interview. */
export const INTERVIEW_STARTER = `export default function App() {
  // Write code here when a question calls for it.
  return <p>Ready</p>
}
`;

export const INTERVIEW_STYLES = `body { margin: 0; padding: 24px; font: 16px/1.5 system-ui, sans-serif; }
`;
