"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { authRequest } from "@/lib/api/client";

const COPY = {
  login: {
    title: "Log in",
    button: "Log in",
    busy: "Logging in…",
    swap: "New here?",
    swapLink: "Create an account",
    swapHref: "/signup",
  },
  signup: {
    title: "Create your account",
    button: "Sign up",
    busy: "Creating your account…",
    swap: "Already have an account?",
    swapLink: "Log in",
    swapHref: "/login",
  },
};

export default function AuthForm({ mode, next, available }: { mode: "login" | "signup"; next: string; available: boolean }) {
  const copy = COPY[mode];
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const wrongLogin = mode === "login" && /invalid email or password/i.test(error);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { name, email, password } = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    setError("");
    try {
      if (mode === "login") await authRequest("sign-in/email", { email, password });
      else await authRequest("sign-up/email", { name: name.trim(), email, password });
      window.location.assign(next);
    } catch (err) {
      setError(err instanceof Error ? err.message.replace(/([^.!?])$/, "$1.") : "That didn't work. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="glass w-full max-w-md rounded-3xl p-7 sm:p-9">
      <h1 className="font-display text-3xl font-semibold tracking-tight">{copy.title}</h1>
      <p className="mt-2 leading-relaxed text-muted">
        You need an account for mock interviews, questions, the IDE and code scores. It&rsquo;s free.
      </p>

      {!available && (
        <p role="alert" className="mt-5 rounded-xl border border-warn/40 bg-warn/10 px-4 py-3 text-sm">
          Accounts aren&rsquo;t set up on this site yet. If you run it, add DATABASE_URL and BETTER_AUTH_SECRET, then redeploy.
        </p>
      )}

      <form onSubmit={submit} className="mt-6 space-y-4">
        {mode === "signup" && (
          <label className="block text-sm font-medium">
            Name
            <input name="name" required maxLength={80} autoComplete="name" className="field mt-1.5 !px-4 !py-3" />
          </label>
        )}
        <label className="block text-sm font-medium">
          Email
          <input name="email" type="email" required autoComplete="email" className="field mt-1.5 !px-4 !py-3" />
        </label>
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-pressed={showPassword}
              className="focus-ring rounded text-sm text-muted hover:text-ink"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            minLength={mode === "signup" ? 8 : undefined}
            maxLength={128}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            aria-describedby={mode === "signup" ? "password-hint" : undefined}
            className="field mt-1.5 !px-4 !py-3"
          />
          {mode === "signup" && (
            <p id="password-hint" className="mt-1.5 text-sm text-muted">
              At least 8 characters.
            </p>
          )}
        </div>
        {error && (
          <p role="alert" className="rounded-xl border border-bad/40 bg-bad/10 px-4 py-3 text-sm">
            {error}
            {wrongLogin && " If you haven't signed up yet, create an account first."}
          </p>
        )}
        <button type="submit" disabled={busy || !available} className="btn-primary w-full">
          {busy ? copy.busy : copy.button}
        </button>
      </form>

      <p className="mt-6 text-sm text-muted">
        {copy.swap}{" "}
        <Link
          href={`${copy.swapHref}${next === "/" ? "" : `?next=${encodeURIComponent(next)}`}`}
          className="focus-ring rounded font-medium text-ink underline decoration-violet/60 underline-offset-4"
        >
          {copy.swapLink}
        </Link>
      </p>
    </div>
  );
}
