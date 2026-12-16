import { NextRequest, NextResponse } from "next/server";
import { INTERVIEW_STARTER } from "@/lib/editor-template";
import { generateJson, isMockMode, toUserError } from "@/lib/ai";
import { mockReview } from "@/lib/mock";
import { buildScorePrompt, SCORE_SYSTEM, scoreSchema, validateReview, type RawReview, type ScoreTask } from "@/lib/prompts/score";
import { getQuestion } from "@/lib/questions";
import { readStarter } from "@/lib/questions/workspace";
import { passes, type CodeReview } from "@/lib/scoring";
import { apiUser } from "@/lib/server/auth";
import { latestReview, reviewsInLastHour, saveReview, setCompleted } from "@/lib/server/progress";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_CHARS = 60_000;
const MAX_PER_HOUR = 20;

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const squash = (code: string) => code.replace(/\s+/g, "");

/** Source files only: config and the boilerplate entry file would just add noise. */
function pickSource(input: unknown): Record<string, string> {
  if (!input || typeof input !== "object") return {};
  return Object.fromEntries(
    Object.entries(input as Record<string, unknown>).filter(
      (entry): entry is [string, string] =>
        typeof entry[1] === "string" && /\.(jsx?|tsx?|css)$/.test(entry[0]) && !/^src\/main\.[jt]sx?$/.test(entry[0])
    )
  );
}

/** The last score for a question, so it's still there when someone comes back. */
export async function GET(req: NextRequest) {
  const { user, denied } = await apiUser();
  if (denied) return denied;
  try {
    return NextResponse.json({ review: await latestReview(user.id, req.nextUrl.searchParams.get("slug") ?? "") });
  } catch (err) {
    console.error("[score]", err);
    return fail("Couldn't load your last score.", 500);
  }
}

export async function POST(req: NextRequest) {
  const { user, denied } = await apiUser();
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  const files = pickSource(body?.files);
  const code = Object.entries(files).filter(([name]) => !name.endsWith(".css"));
  if (!code.some(([, text]) => text.trim())) return fail("There's no code to score yet. Write some in the IDE first.", 422);
  if (Object.values(files).join("").length > MAX_CHARS) {
    return fail("That's too much code to score at once. Remove files that aren't part of your answer.", 413);
  }

  try {
    let task: ScoreTask = null;
    const lld = body.slug ? getQuestion(String(body.slug)) : undefined;
    if (body.slug && lld?.kind !== "lld") return fail("That question doesn't take code.", 400);
    if (lld?.kind === "lld") {
      const starter = await readStarter(lld.slug);
      if (code.length === 1 && squash(code[0][1]) === squash(starter)) {
        return fail("This is still the starter code. Change it, then ask for a score.", 422);
      }
      task = { lld, starter };
    } else {
      const untouched = code.length === 1 && squash(code[0][1]) === squash(INTERVIEW_STARTER);
      if (untouched || code.some(([, text]) => text.includes("Hello from the hedgerow"))) {
        return fail("There's only sample code here so far. Write your own, then ask for a score.", 422);
      }
      if (typeof body.question === "string" && body.question.trim()) task = { question: body.question.slice(0, 2000) };
    }

    if ((await reviewsInLastHour(user.id)) >= MAX_PER_HOUR) {
      return fail(`You can score code ${MAX_PER_HOUR} times an hour. Please try again later.`, 429);
    }

    const review: CodeReview = isMockMode()
      ? validateReview(mockReview())
      : await generateJson<CodeReview>({
          system: SCORE_SYSTEM,
          prompt: buildScorePrompt(task, files),
          schema: scoreSchema,
          validate: (value) => validateReview(value as unknown as RawReview),
        });

    await saveReview(user.id, lld?.slug ?? null, review);
    const completed = Boolean(lld) && passes(review);
    if (lld && completed) await setCompleted(user.id, lld.slug, true);
    return NextResponse.json({ review, completed });
  } catch (err) {
    const e = toUserError(err);
    if (e.status === 500) console.error("[score]", err);
    return fail(e.message, e.status);
  }
}
