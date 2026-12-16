# IntervuAI — Rehearse the interview before it's real.

An AI mock-interview platform. Upload your resume and paste a job description, choose how many questions, how tough and what to focus on, then take a live interview with "Alex" — an AI interviewer who streams replies, asks follow-ups when you're vague, and can listen to spoken answers. Finish with an honest scorecard that includes a stronger sample answer for every question.

Built with **Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Gemini API** — free tier, no credit card.

## Features

- **Tailored questions** — 4, 6 or 8 questions built from your resume and the job post, including a probe on the gap between them. Choose difficulty (friendly / realistic / tough) and focus (mixed / technical / behavioral).
- **Live streaming interviewer** — one question at a time, at most one follow-up per question, streamed token by token. Stop a reply mid-stream or retry a failed turn.
- **Reliable progress tracking** — every interviewer turn starts with a `[Q#]` / `[END]` marker (hidden in the UI), so the question rail and progress bar stay correct even with follow-ups.
- **Voice mode** — answer by speaking (Web Speech API) and have Alex read questions aloud. Works in Chrome and Edge; falls back to typing elsewhere.
- **Code editor** — our [Chevwren](https://chevwren.vercel.app) IDE, beside the interview chat, on each LLD question and full-size at `/ide`. It can fill the whole screen, and on LLD questions the split can be dragged. Each interview gets its own project. Alex can't see the editor, so paste code into your answer to discuss it.
- **Code scores** — "Score my code" gives a mark out of 10 for requirements, modularity, code quality, edge cases and accessibility, with a reason for each and what to improve.
- **Progress** — every question has a checkbox in the menu. LLD questions are ticked off at 6/10 or more, HLD questions once every part of the answer has been opened, and either can be changed by hand.
- **Questions by company** — `/questions` has frontend LLD (build it in the IDE, with starter code and a solution) and HLD (worked system design answers). Company tags link to the public report they come from.
- **Honest scorecard** — 0–100 score with a readiness label, four skill ratings, strengths and fixes, plus a per-question review with a "stronger answer" written from your own background. Download it as Markdown.
- **Resilient AI layer** — tries `gemini-2.5-flash`, then `gemini-3.5-flash`, then `gemini-3.1-flash-lite`. A busy, slow, rate-limited or retired model hands off to the next one right away and is skipped for a minute, every call is time-boxed to stay under Vercel's 60s limit, and errors are shown as plain messages.
- **Light & dark themes**, an animated landing page, and reduced-motion support.
- **Accounts** — email and password. Mock interviews, questions, the IDE and scores need a login. Resumes, interview answers and submitted code aren't stored; completed questions and score feedback are.

## Getting started

You need a Postgres database and a free [Gemini key](https://aistudio.google.com/apikey).

```bash
npm install
cp .env.example .env.local   # then fill in the values
node --env-file=.env.local scripts/migrate.mjs   # creates the tables
npm run dev
```

### Working on the UI without a key

```bash
MOCK_AI=1 npm run dev
```

Mock mode runs the full flow (questions, streamed interview, scorecard, code scores) with built-in sample data, so it needs no Gemini key. You still need a database to log in.

## Deploy to Vercel

1. Import the repo at https://vercel.com/new.
2. Under **Storage**, create a Neon Postgres database and connect it to the project for Production and Preview. This sets `DATABASE_URL`.
3. Under **Settings → Environment Variables**, add `GEMINI_API_KEY` and `BETTER_AUTH_SECRET`.
4. Deploy. Each build creates any missing tables first. API routes that call the AI set `maxDuration = 60`.

Without a database the site still builds, but nobody can log in.

## Architecture

```
app/
├── page.tsx                  # Landing page (composes components/landing)
├── login/, signup/           # Accounts
├── (app)/                    # Needs a login (checked in layout.tsx)
│   ├── prep/                 # Mock interview: picks the screen for the current stage
│   ├── ide/                  # The code editor, full-size
│   └── questions/            # Question list, and one page per question
├── preview.html/             # Sandboxed page where the IDE runs code
└── api/                      # Thin routes: check login → check input → call lib
    ├── auth/, me/, progress/ # Accounts and completed questions
    ├── score/                # Code → marks, reasons and improvements
    ├── parse-resume/         # PDF/DOCX/TXT upload → text
    ├── generate-questions/   # JD + resume + settings → tailored questions
    ├── interview/            # history → streamed interviewer turn ([Q#] markers)
    └── feedback/             # transcript → scorecard + per-question reviews
components/
├── account/, menu/           # Login forms, account state, header, hamburger menu and checklist
├── landing/                  # One file per landing section, copy in content.ts
├── session/, setup/          # Around and before the interview
├── interview/                # Interview layout, transcript, composer, editor panel
├── scorecard/                # Interview scorecard
├── questions/                # Question list, LLD workspace, HLD answer
├── scoring/, editor/         # Code score result, and the embedded IDE
└── ui/                       # Shared pieces: Orb, Aurora, Segmented, ThemeToggle…
content/questions/<slug>/     # LLD starter.jsx, solution.jsx and styles.css
hooks/                        # useInterviewSession, useCodeScore, useCodeEditor, useDictation…
lib/
├── server/                   # Database, sessions, progress (never sent to the browser)
├── ai/                       # Only place that talks to the model: fallback, JSON, streaming, errors
├── prompts/                  # Prompt, schema and output validation for each AI task
├── questions/                # Question data, company sources, IDE starter links
├── scoring.ts                # Criteria, weights and the pass mark
├── editor-projects.ts        # Reads the code people write in the IDE
└── api/client.ts             # Browser calls to our API routes
middleware.ts                 # Sends signed-out visitors to /login
scripts/                      # schema.sql and the migration that runs before each build
```

**Design decisions worth knowing**

- **The IDE is served from our own address.** `next.config.mjs` passes `/editor` through to Chevwren. Browsers only let a page read storage from its own site, so this is what makes one-click scoring possible. If Chevwren changes how it saves projects, update `lib/editor-projects.ts`.
- **Code in the IDE runs in a sandbox.** `/preview.html` sends a `sandbox` policy, so code from a shared project can't use the logged-in user's session. Don't remove it.
- **The total score isn't picked by the AI.** The model marks five areas and `lib/scoring.ts` works out the total, so the same marks always give the same score.

- **Thinking budget is explicit.** Thinking tokens count against `maxOutputTokens`. Interview turns use minimal thinking so replies are never cut off; scoring uses a small budget for better judgement.
- **The client uses the `v1beta` API.** `@google/genai` defaults to `v1`, which rejects system instructions — the cause of the AI failing before this refactor.
- **Errors surface before streaming starts.** The interview route waits for the first chunk before returning, so quota or key errors become proper HTTP errors (and can fall back to another model) instead of a half-written reply.
- **Structured output for anything parsed.** Questions and feedback use `responseSchema`, are validated and clamped server-side, and are retried once if unreadable.

## Adding a question

1. Add an entry to `lib/questions/lld.ts` or `lib/questions/hld.ts`. Tag a company only with a public source in `lib/questions/sources.ts` that names the question.
2. For LLD, also add `starter.jsx`, `solution.jsx` and `styles.css` in `content/questions/<slug>/`.

Write the question and answer in your own words.

## Environment variables

| Variable         | Required | Description                                                               |
| ---------------- | -------- | ------------------------------------------------------------------------- |
| `GEMINI_API_KEY` | Yes      | Free Gemini API key from Google AI Studio                                 |
| `GEMINI_MODEL`   | No       | Comma-separated models to try first (defaults are always tried after)     |
| `MOCK_AI`        | No       | `1` to use the built-in mock AI for local UI work                         |
| `DATABASE_URL` | Yes | Postgres connection string. Neon sets it for you |
| `BETTER_AUTH_SECRET` | Yes | Signs login sessions. Any long random text, such as `openssl rand -base64 32` |
| `SITE_HOSTS` | No | Comma-separated custom domains, if the site has any besides the main one |
| `CODE_EDITOR_ORIGIN` | No | Where the IDE is deployed (default `https://chevwren.vercel.app`) |

## License

MIT
