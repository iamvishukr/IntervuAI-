import { NextRequest, NextResponse } from "next/server";
import { getQuestion } from "@/lib/questions";
import { apiUser } from "@/lib/server/auth";
import { setCompleted } from "@/lib/server/progress";

export async function POST(req: NextRequest) {
  const { user, denied } = await apiUser();
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  const question = getQuestion(String(body?.slug ?? ""));
  if (!question || typeof body.completed !== "boolean") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  try {
    await setCompleted(user.id, question.slug, body.completed);
    return NextResponse.json({ completed: body.completed });
  } catch (err) {
    console.error("[progress]", err);
    return NextResponse.json({ error: "Couldn't save that. Please try again." }, { status: 500 });
  }
}
