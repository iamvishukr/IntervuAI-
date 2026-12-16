import { Type } from "@google/genai";
import { OutputError } from "@/lib/ai/errors";
import { DEFAULT_SETTINGS, type GeneratedQuestion, type InterviewSettings } from "@/lib/types";

export const questionSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.NUMBER },
      category: { type: Type.STRING },
      question: { type: Type.STRING },
      lookingFor: { type: Type.STRING },
    },
    required: ["id", "category", "question", "lookingFor"],
  },
};

/** Falls back to defaults for anything the client sent that we don't recognise. */
export function normalizeSettings(input: Partial<InterviewSettings> | undefined): InterviewSettings {
  const count = Number(input?.questionCount);
  return {
    questionCount: count === 4 || count === 8 ? count : 6,
    difficulty:
      input?.difficulty === "friendly" || input?.difficulty === "tough"
        ? input.difficulty
        : DEFAULT_SETTINGS.difficulty,
    focus:
      input?.focus === "technical" || input?.focus === "behavioral" ? input.focus : DEFAULT_SETTINGS.focus,
  };
}

function mixFor(settings: InterviewSettings): string {
  const n = settings.questionCount;
  if (settings.focus === "technical") {
    return `${n - 1} technical questions specific to the role's stack and responsibilities, plus 1 question probing a gap or risk you notice between the resume and the job description.`;
  }
  if (settings.focus === "behavioral") {
    return `${n - 1} behavioral questions that probe the candidate's actual listed experience (ownership, conflict, failure, impact, collaboration), plus 1 question probing a gap or risk you notice between the resume and the job description.`;
  }
  const technical = Math.round(n / 3);
  const behavioral = Math.round(n / 3);
  const scenario = n - technical - behavioral - 1;
  return `${technical} technical (specific to the role's stack), ${behavioral} behavioral (probing the candidate's actual listed experience), ${scenario} role/scenario question(s), and 1 question probing a gap or risk you notice between the resume and the job description.`;
}

const DIFFICULTY_NOTE: Record<InterviewSettings["difficulty"], string> = {
  friendly: "Keep questions approachable, as in an early screening call.",
  realistic: "Pitch questions at the level of a real interview loop for this role.",
  tough: "Make questions demanding, as in a final-round interview at a top company. Prefer questions that require trade-offs, depth and numbers.",
};

export const QUESTIONS_SYSTEM =
  "You are an expert technical recruiter and interview coach. You write sharp, specific interview questions that reference the candidate's real experience. Respond only with the requested JSON.";

export function buildQuestionsPrompt(opts: {
  jobDescription: string;
  resume: string;
  settings: InterviewSettings;
}): string {
  const { jobDescription, resume, settings } = opts;
  const n = settings.questionCount;
  return `Generate exactly ${n} interview questions for this candidate and role.

Mix: ${mixFor(settings)}
Difficulty: ${DIFFICULTY_NOTE[settings.difficulty]}

Rules:
- Each question must be answerable out loud in 1-3 minutes. One question per item, no multi-part lists.
- Reference specifics from the resume or job description where it helps (projects, tools, responsibilities).
- Order them the way a real interviewer would: warm-up first, hardest in the middle, gap probe near the end.

Return a JSON array of ${n} objects:
- "id": number 1-${n}
- "category": short label such as "Technical", "Behavioral", "Scenario", "Gap probe"
- "question": the question text
- "lookingFor": one sentence on what a strong answer would cover

JOB DESCRIPTION:
${jobDescription.slice(0, 8000)}

CANDIDATE RESUME:
${resume.slice(0, 8000)}`;
}

/** Keeps usable questions and renumbers them 1..n. */
export function validateQuestions(value: GeneratedQuestion[], n: number): GeneratedQuestion[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new OutputError("Model returned no questions.");
  }
  return value
    .filter((q) => q && typeof q.question === "string" && q.question.trim())
    .slice(0, n)
    .map((q, i) => ({
      id: i + 1,
      category: String(q.category || "General").slice(0, 24),
      question: q.question.trim(),
      lookingFor: String(q.lookingFor || "").trim(),
    }));
}
