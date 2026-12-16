import { NextRequest, NextResponse } from "next/server";
import { generateJson, isMockMode, toUserError } from "@/lib/ai";
import { mockFeedback } from "@/lib/mock";
import {
  buildFeedbackPrompt,
  buildTranscript,
  FEEDBACK_SYSTEM,
  feedbackSchema,
  validateFeedback,
} from "@/lib/prompts/feedback";
import { apiUser } from "@/lib/server/auth";
import type { ChatMessage, GeneratedQuestion, InterviewFeedback } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const { denied } = await apiUser();
  if (denied) return denied;

  try {
    const body = await req.json();
    const messages: ChatMessage[] = Array.isArray(body?.messages) ? body.messages : [];
    const questions: GeneratedQuestion[] = Array.isArray(body?.questions) ? body.questions : [];
    const jobDescription: string = body?.jobDescription ?? "";

    const { transcript, answered } = buildTranscript(messages);
    if (answered.length === 0) {
      return NextResponse.json(
        { error: "Answer at least one question before asking for your scorecard." },
        { status: 400 }
      );
    }

    if (isMockMode()) {
      return NextResponse.json({ feedback: mockFeedback(questions, answered) });
    }

    const feedback = await generateJson<InterviewFeedback>({
      system: FEEDBACK_SYSTEM,
      prompt: buildFeedbackPrompt({ questions, answered, jobDescription, transcript }),
      schema: feedbackSchema,
      maxOutputTokens: 8192,
      validate: (value) => validateFeedback(value, answered),
    });

    return NextResponse.json({ feedback });
  } catch (err) {
    const e = toUserError(err);
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
}
