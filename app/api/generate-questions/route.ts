import { NextRequest, NextResponse } from "next/server";
import { generateJson, isMockMode, toUserError } from "@/lib/ai";
import { mockQuestions } from "@/lib/mock";
import {
  buildQuestionsPrompt,
  normalizeSettings,
  QUESTIONS_SYSTEM,
  questionSchema,
  validateQuestions,
} from "@/lib/prompts/questions";
import { apiUser } from "@/lib/server/auth";
import type { GeneratedQuestion } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const { denied } = await apiUser();
  if (denied) return denied;

  try {
    const body = await req.json();
    const jobDescription: string = body?.jobDescription ?? "";
    const resume: string = body?.resume ?? "";
    const settings = normalizeSettings(body?.settings);

    if (!jobDescription.trim() || !resume.trim()) {
      return NextResponse.json(
        { error: "Add both a job description and your resume to start." },
        { status: 400 }
      );
    }

    if (isMockMode()) {
      return NextResponse.json({ questions: mockQuestions(settings) });
    }

    const questions = await generateJson<GeneratedQuestion[]>({
      system: QUESTIONS_SYSTEM,
      prompt: buildQuestionsPrompt({ jobDescription, resume, settings }),
      schema: questionSchema,
      validate: (value) => validateQuestions(value, settings.questionCount),
    });

    if (questions.length === 0) {
      return NextResponse.json({ error: "The AI didn't return any questions. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ questions });
  } catch (err) {
    const e = toUserError(err);
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
}
