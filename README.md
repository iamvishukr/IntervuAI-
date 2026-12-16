# IntervuAI — Rehearse the interview before it's real.

An AI mock-interview platform. Upload your resume and paste a job description, choose how many questions, how tough and what to focus on, then take a live interview with "Alex" — an AI interviewer who streams replies, asks follow-ups when you're vague, and can listen to spoken answers. Finish with an honest scorecard that includes a stronger sample answer for every question.

Built with **Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Gemini API** — free tier, no credit card.

## Features

- **Tailored questions** — 4, 6 or 8 questions built from your resume and the job post, including a probe on the gap between them. Choose difficulty (friendly / realistic / tough) and focus (mixed / technical / behavioral).
- **Live streaming interviewer** — one question at a time, at most one follow-up per question, streamed token by token. Stop a reply mid-stream or retry a failed turn.
- **Reliable progress tracking** — every interviewer turn starts with a `[Q#]` / `[END]` marker (hidden in the UI), so the question rail and progress bar stay correct even with follow-ups.
- **Voice mode** — answer by speaking (Web Speech API) and have Alex read questions aloud. Works in Chrome and Edge; falls back to typing elsewhere.
- **Code editor beside the chat** — our [Chevwren](https://chevwren.vercel.app) IDE opens in a column next to the interview to write and run JavaScript and React. Alex can't see the editor, so paste code into your answer to discuss it. The same IDE opens full-size at `/ide`, from the button on the landing page.
- **Questions by company** — `/questions` has frontend LLD (build it in the IDE, with starter code and a solution) and HLD (worked system design answers). Company tags link to the public report they come from.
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
├── page.tsx                  # Landing page (composes components/landing)
├── prep/page.tsx             # Picks the screen for the current stage
├── ide/page.tsx              # The code editor, full-size
├── questions/                # Question list and one static page per question
└── api/                      # Thin routes: check input → build prompt → call lib/ai
    ├── parse-resume/         # PDF/DOCX/TXT upload → text
    ├── generate-questions/   # JD + resume + settings → tailored questions
    ├── interview/            # history → streamed interviewer turn ([Q#] markers)
    └── feedback/             # transcript → scorecard + per-question reviews
components/
├── landing/                  # One file per landing section, copy in content.ts
├── session/                  # Header, stepper and error banner around /prep
├── setup/                    # Brief form, resume upload, generating screen
├── interview/                # Interview layout, transcript, composer, CodeEditorPanel
├── editor/                   # The embedded Chevwren frame, shared by /ide and the interview
├── questions/                # Question list, filters, LLD workspace, HLD answer
├── scorecard/                # Score ring, skills, highlights, question reviews
└── ui/                       # Shared pieces: Orb, Aurora, Segmented, ThemeToggle…
content/questions/<slug>/       # LLD starter.jsx, solution.jsx and styles.css
hooks/
├── useInterviewSession.ts    # All state for one session: stage, transcript, scorecard
├── useCodeEditor.ts          # When the editor column is open
└── useDictation, useReadAloud, useElapsed
lib/
├── ai/                       # Only place that talks to the model: fallback, JSON, streaming, errors
├── prompts/                  # Prompt, schema and output validation for each AI task
├── api/client.ts             # Browser calls to our API routes
├── questions/                # Question data, company sources, IDE starter links
├── interview-progress.ts     # Current question and progress, from the turn markers
├── turns.ts                  # [Q#]/[END] marker parsing (client + server)
├── scorecard-markdown.ts     # Downloadable report
├── mock.ts                   # Offline mock AI (MOCK_AI=1)
└── config.ts, sample.ts, types.ts
```

**Design decisions worth knowing**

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
| `NEXT_PUBLIC_CODE_EDITOR_URL` | No | Code editor to embed (default `https://chevwren.vercel.app/`)      |

## License

MIT
