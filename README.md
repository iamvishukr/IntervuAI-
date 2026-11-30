# IntervuAI — Rehearse the interview before it's real.

An AI mock-interview platform. Upload your resume and paste a job description, choose how many questions, how tough and what to focus on, then take a live interview with "Alex" — an AI interviewer who streams replies, asks follow-ups when you're vague, and can listen to spoken answers. Finish with an honest scorecard that includes a stronger sample answer for every question.

Built with **Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Gemini API** — free tier, no credit card.

## Features

- **Tailored questions** — 4, 6 or 8 questions built from your resume and the job post, including a probe on the gap between them. Choose difficulty (friendly / realistic / tough) and focus (mixed / technical / behavioral).
- **Live streaming interviewer** — one question at a time, at most one follow-up per question, streamed token by token. Stop a reply mid-stream or retry a failed turn.
- **Reliable progress tracking** — every interviewer turn starts with a `[Q#]` / `[END]` marker (hidden in the UI), so the question rail and progress bar stay correct even with follow-ups.
- **Voice mode** — answer by speaking (Web Speech API) and have Alex read questions aloud. Works in Chrome and Edge; falls back to typing elsewhere.
- **Honest scorecard** — 0–100 score with a readiness label, four skill ratings, strengths and fixes, plus a per-question review with a "stronger answer" written from your own background. Download it as Markdown.
- **Resilient AI layer** — tries `gemini-2.5-flash`, then `gemini-3.5-flash`, then `gemini-3.1-flash-lite`. A busy, slow, rate-limited or retired model hands off to the next one right away and is skipped for a minute, every call is time-boxed to stay under Vercel's 60s limit, and errors are shown as plain messages.
- **Light & dark themes**, an animated landing page, and reduced-motion support.
- **Zero database, zero auth** — nothing you paste is stored.

## Getting started

```bash
npm install
cp .env.example .env.local   # then add GEMINI_API_KEY
npm run dev
```

Get a free key at https://aistudio.google.com/apikey and put it in `.env.local`:

```
GEMINI_API_KEY=AIza...
```

### Working on the UI without a key

```bash
MOCK_AI=1 npm run dev
```

Mock mode runs the full flow (questions, streamed interview, scorecard) with built-in sample data — no key, no quota.

## Deploy to Vercel

1. Import the repo at https://vercel.com/new.
2. Add `GEMINI_API_KEY` under **Settings → Environment Variables**.
3. Deploy. All API routes set `maxDuration = 60`.

## Architecture

```
app/
├── page.tsx                     # Landing page
├── prep/page.tsx                # Flow controller: setup → generating → interview → scorecard
└── api/
    ├── parse-resume/            # PDF/DOCX/TXT upload → text
    ├── generate-questions/      # JD + resume + settings → tailored questions (JSON schema)
    ├── interview/               # history → streamed interviewer turn ([Q#] markers)
    └── feedback/                # transcript → scorecard + per-question reviews (JSON schema)
components/
├── prep/                        # SetupStage, GeneratingStage, InterviewStage, ScorecardStage
└── ui/                          # Orb, Aurora, Segmented, ThemeToggle, Confetti, Logo
lib/
├── gemini.ts                    # Model fallback, thinking config, retries, friendly errors, streaming
├── turns.ts                     # [Q#]/[END] marker parsing (client + server)
├── useSpeech.ts                 # Dictation + read-aloud hooks
├── mock.ts                      # Offline mock AI (MOCK_AI=1)
└── types.ts
```

**Design decisions worth knowing**

- **Thinking budget is explicit.** Thinking tokens count against `maxOutputTokens`. Interview turns use minimal thinking so replies are never cut off; scoring uses a small budget for better judgement.
- **The client uses the `v1beta` API.** `@google/genai` defaults to `v1`, which rejects system instructions — the cause of the AI failing before this refactor.
- **Errors surface before streaming starts.** The interview route waits for the first chunk before returning, so quota or key errors become proper HTTP errors (and can fall back to another model) instead of a half-written reply.
- **Structured output for anything parsed.** Questions and feedback use `responseSchema`, are validated and clamped server-side, and are retried once if unreadable.

## Environment variables

| Variable         | Required | Description                                                               |
| ---------------- | -------- | ------------------------------------------------------------------------- |
| `GEMINI_API_KEY` | Yes      | Free Gemini API key from Google AI Studio                                 |
| `GEMINI_MODEL`   | No       | Comma-separated models to try first (defaults are always tried after)     |
| `MOCK_AI`        | No       | `1` to use the built-in mock AI for local UI work                         |

## License

MIT
