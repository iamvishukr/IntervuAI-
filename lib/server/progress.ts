import { db } from "./db";
import type { CodeReview } from "@/lib/scoring";

export async function getCompleted(userId: string): Promise<string[]> {
  const { rows } = await db().query<{ slug: string }>("select slug from question_progress where user_id = $1", [userId]);
  return rows.map((r) => r.slug);
}

export async function setCompleted(userId: string, slug: string, completed: boolean): Promise<void> {
  if (completed) {
    await db().query("insert into question_progress (user_id, slug) values ($1, $2) on conflict do nothing", [userId, slug]);
  } else {
    await db().query("delete from question_progress where user_id = $1 and slug = $2", [userId, slug]);
  }
}

export async function reviewsInLastHour(userId: string): Promise<number> {
  const { rows } = await db().query<{ n: number }>(
    "select count(*)::int as n from code_review where user_id = $1 and created_at > now() - interval '1 hour'",
    [userId]
  );
  return rows[0].n;
}

/** Keeps the feedback, not the code. */
export async function saveReview(userId: string, slug: string | null, review: CodeReview): Promise<void> {
  await db().query("insert into code_review (user_id, slug, score, review) values ($1, $2, $3, $4)", [
    userId,
    slug,
    review.score,
    JSON.stringify(review),
  ]);
}

export async function latestReview(userId: string, slug: string): Promise<CodeReview | null> {
  const { rows } = await db().query<{ review: CodeReview }>(
    "select review from code_review where user_id = $1 and slug = $2 order by created_at desc limit 1",
    [userId, slug]
  );
  return rows[0]?.review ?? null;
}
