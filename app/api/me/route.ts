import { NextResponse } from "next/server";
import { getUser } from "@/lib/server/auth";
import { getCompleted } from "@/lib/server/progress";

export const dynamic = "force-dynamic";

/** Who is logged in, and which questions they've completed. */
export async function GET() {
  try {
    const user = await getUser();
    if (!user) return NextResponse.json({ user: null, completed: [] });
    return NextResponse.json({ user: { name: user.name, email: user.email }, completed: await getCompleted(user.id) });
  } catch (err) {
    console.error("[me]", err);
    return NextResponse.json({ error: "Couldn't load your account." }, { status: 500 });
  }
}
