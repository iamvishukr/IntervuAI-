/**
 * Reads what people write in the Chevwren IDE.
 *
 * Chevwren keeps its projects in localStorage, and /editor is on our own origin, so we
 * can read them. Its format: "hw:index" lists projects with the latest first, and
 * "hw:p:<id>" holds one project. It saves 300 ms after an edit and opens the first
 * project in the list when it loads.
 */
export interface EditorProject {
  id: string;
  name: string;
  files: Record<string, string>;
}

const SAVE_DELAY_MS = 450;

function readJson<T>(key: string, fallback: T): T {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? "null") as T) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is full or blocked. The IDE shows its own warning about unsaved work.
  }
}

const projectList = () => readJson<{ id: string }[]>("hw:index", []);

export function getProject(id: string | null | undefined): EditorProject | null {
  const project = id ? readJson<EditorProject | null>(`hw:p:${id}`, null) : null;
  return project?.files ? project : null;
}

/** The project open in the IDE right now. */
export const currentProjectId = (): string | null => projectList()[0]?.id ?? null;

/** Makes the IDE open this project the next time it loads. */
export function openNext(id: string): void {
  const list = projectList();
  const entry = list.find((p) => p.id === id);
  if (entry) writeJson("hw:index", [entry, ...list.filter((p) => p.id !== id)]);
}

/** Adds a project that the IDE opens the next time it loads. */
export function createProject(name: string, files: Record<string, string>): void {
  const id = Math.random().toString(36).slice(2, 10);
  writeJson(`hw:p:${id}`, { id, name, files, open: ["src/App.jsx"], active: "src/App.jsx" });
  writeJson("hw:index", [{ id, name, at: Date.now() }, ...projectList()]);
}

/** Waits for the IDE to save the latest edit, then reads the project. */
export async function readProject(id?: string | null): Promise<EditorProject | null> {
  await new Promise((resolve) => setTimeout(resolve, SAVE_DELAY_MS));
  return getProject(id ?? currentProjectId());
}

/* ---------- Which project belongs to which question ---------- */

const LINKS_KEY = "intervuai-question-projects";

export const projectForQuestion = (slug: string): string | null => {
  const id = readJson<Record<string, string>>(LINKS_KEY, {})[slug];
  return getProject(id) ? id : null;
};

export function linkProject(slug: string, id: string): void {
  writeJson(LINKS_KEY, { ...readJson<Record<string, string>>(LINKS_KEY, {}), [slug]: id });
}
