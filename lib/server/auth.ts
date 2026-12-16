import { betterAuth } from "better-auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { db } from "./db";
import { safeNext } from "@/lib/safe-next";

/** Accounts need a database and a signing secret. Without them the site says so instead of crashing. */
export function authConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.BETTER_AUTH_SECRET);
}

/** Only the addresses this deployment really has. A "*.vercel.app" wildcard would trust everyone's sites. */
function allowedHosts(): string[] {
  const own = [
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_URL,
    ...(process.env.SITE_HOSTS ?? "").split(","),
  ];
  const local = process.env.VERCEL ? [] : ["localhost:*", "127.0.0.1:*"];
  return [...own, ...local].map((h) => h?.trim()).filter((h): h is string => Boolean(h));
}

function createAuth() {
  return betterAuth({
    database: db(),
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: { allowedHosts: allowedHosts(), protocol: process.env.VERCEL ? "https" : "http" },
    emailAndPassword: { enabled: true, minPasswordLength: 8 },
    session: { cookieCache: { enabled: true, maxAge: 5 * 60 } },
    // Kept in the database because each serverless instance has its own memory.
    rateLimit: { enabled: process.env.NODE_ENV === "production", storage: "database" },
  });
}

let cached: ReturnType<typeof createAuth> | null = null;

/** Created on first use, so building the site doesn't need a database. */
export function getAuth() {
  if (!cached) cached = createAuth();
  return cached;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export async function getUser(): Promise<User | null> {
  if (!authConfigured()) return null;
  const session = await getAuth().api.getSession({ headers: headers() });
  return session ? { id: session.user.id, name: session.user.name, email: session.user.email } : null;
}

/** For pages: sends visitors to log in, then back to where they were going. */
export async function requireUser(): Promise<User> {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(safeNext(headers().get("x-path")))}`);
  return user;
}

/** For API routes: returns the user, or the response to send back. */
export async function apiUser(): Promise<{ user: User; denied?: never } | { user?: never; denied: NextResponse }> {
  if (!authConfigured()) {
    return { denied: NextResponse.json({ error: "Accounts aren't set up on this site yet." }, { status: 503 }) };
  }
  const user = await getUser();
  return user ? { user } : { denied: NextResponse.json({ error: "Please log in to continue." }, { status: 401 }) };
}
