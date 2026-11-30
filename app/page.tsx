"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import Orb from "@/components/ui/Orb";

const ROTATING = ["technical round", "behavioral round", "hiring manager", "final loop"];

const ROLES = [
  "Frontend Engineer",
  "SDE-2",
  "Product Manager",
  "Data Analyst",
  "UX Designer",
  "Backend Engineer",
  "Full-stack Developer",
  "DevOps Engineer",
  "Business Analyst",
  "ML Engineer",
];

const SAMPLE_TURNS = [
  "Your resume says Form Tasks cut setup time by 40%. How did you measure that?",
  "Walk me through how you'd keep a 10,000-row table fast with live filters.",
  "Tell me about a time you disagreed with a designer. What happened next?",
];

const STEPS = [
  {
    title: "Brief the interviewer",
    body: "Drop in your resume and paste the job post. Pick how many questions, how tough, and what to focus on.",
    icon: "M9 12h6M9 16h6M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
  },
  {
    title: "Take the interview",
    body: "Alex asks one question at a time, follows up when you're vague, and streams replies live. Type or speak.",
    icon: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
  },
  {
    title: "Get your scorecard",
    body: "An honest 0–100 score, four skill ratings, and a stronger sample answer for every question you took.",
    icon: "M4 19V9M10 19V5M16 19v-7M22 19H2",
  },
];

const FEATURES = [
  {
    title: "Questions built from your resume",
    body: "Every question references your real projects and the job post — including a probe on the gap between them.",
    span: "md:col-span-2",
  },
  {
    title: "Speak your answers",
    body: "Turn on the mic and answer out loud, like the real thing. Alex can read questions aloud too.",
    span: "",
  },
  {
    title: "Follow-ups like a real panel",
    body: "Vague answer? Alex digs in once, then moves on. Choose friendly, realistic or tough.",
    span: "",
  },
  {
    title: "Stronger answers, written for you",
    body: "Your scorecard rewrites each answer using your own background, so you know exactly what “good” sounds like.",
    span: "md:col-span-2",
  },
];

function RotatingWord() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((n) => (n + 1) % ROTATING.length), 2400);
    return () => clearInterval(t);
  }, [reduce]);
  return (
    <span className="relative inline-flex h-[1.15em] overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={ROTATING[i]}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="text-gradient whitespace-nowrap"
        >
          {ROTATING[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function TypingTurn() {
  const reduce = useReducedMotion();
  const [q, setQ] = useState(0);
  const [chars, setChars] = useState(reduce ? SAMPLE_TURNS[0].length : 0);
  useEffect(() => {
    if (reduce) return;
    const full = SAMPLE_TURNS[q];
    if (chars < full.length) {
      const t = setTimeout(() => setChars((c) => c + 1), 28);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setChars(0);
      setQ((n) => (n + 1) % SAMPLE_TURNS.length);
    }, 3200);
    return () => clearTimeout(t);
  }, [chars, q, reduce]);
  const typing = chars < SAMPLE_TURNS[q].length;
  return (
    <div>
      <p className="min-h-[4.5rem] text-[15px] leading-relaxed text-ink">
        {SAMPLE_TURNS[q].slice(0, chars)}
        <span className="ml-0.5 inline-block h-4 w-[2px] animate-blink bg-violet align-middle" />
      </p>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
        {typing ? "Alex is speaking…" : "Your turn"}
      </p>
    </div>
  );
}

/** The hero's signature visual: a live interview room card that tilts toward the cursor. */
function InterviewPreview() {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { stiffness: 150, damping: 18 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-10, 10]), { stiffness: 150, damping: 18 });

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-md [perspective:1200px]"
      onPointerMove={(e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left) / r.width - 0.5);
        y.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      aria-hidden="true"
    >
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className="glass gradient-border relative rounded-3xl p-6">
        <div className="mb-5 flex items-center justify-between">
          <span className="chip">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-live" /> Live · Q3 of 6
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Behavioral</span>
        </div>
        <div className="flex items-start gap-4">
          <Orb state="speaking" size={56} />
          <div className="min-w-0 flex-1">
            <p className="mb-1.5 text-sm font-semibold">Alex · Interviewer</p>
            <TypingTurn />
          </div>
        </div>
        <div className="mt-6 flex items-center gap-3 rounded-2xl border hairline bg-canvas/50 px-4 py-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-live/15 text-live">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3" />
            </svg>
          </span>
          <div className="flex h-6 flex-1 items-center gap-[3px]">
            {Array.from({ length: 28 }).map((_, i) => (
              <span
                key={i}
                className="w-[3px] flex-1 origin-center animate-wave rounded-full bg-gradient-to-t from-violet to-cyan"
                style={{ height: `${30 + ((i * 37) % 70)}%`, animationDelay: `${(i % 7) * 0.09}s` }}
              />
            ))}
          </div>
          <span className="font-mono text-[11px] text-muted">0:42</span>
        </div>
      </motion.div>

      {/* Floating score chips */}
      <motion.div
        style={{ x: useTransform(x, [-0.5, 0.5], [-14, 14]), y: useTransform(y, [-0.5, 0.5], [-10, 10]) }}
        className="glass absolute -left-10 top-28 hidden animate-float rounded-2xl px-4 py-3 sm:block"
      >
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Communication</p>
        <p className="font-display text-xl font-semibold text-good">8.5</p>
      </motion.div>
      <motion.div
        style={{ x: useTransform(x, [-0.5, 0.5], [16, -16]), y: useTransform(y, [-0.5, 0.5], [12, -12]) }}
        className="glass absolute -bottom-7 -right-4 hidden rounded-2xl px-4 py-3 sm:block"
      >
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">Overall</p>
        <p className="font-display text-xl font-semibold">
          <span className="text-gradient">82</span>
          <span className="text-sm text-muted"> / 100</span>
        </p>
      </motion.div>
    </motion.div>
  );
}

function ScorePreview() {
  const bars = [
    { name: "Communication", v: 8 },
    { name: "Technical depth", v: 7 },
    { name: "Structure (STAR)", v: 6 },
    { name: "Role fit", v: 9 },
  ];
  return (
    <div className="glass grid gap-8 rounded-3xl p-8 md:grid-cols-[auto_1fr] md:items-center">
      <div className="relative mx-auto h-40 w-40">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <defs>
            <linearGradient id="pv" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" className="text-line/10" strokeWidth="10" />
          <motion.circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            stroke="url(#pv)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 50}
            initial={{ strokeDashoffset: 2 * Math.PI * 50 }}
            whileInView={{ strokeDashoffset: 2 * Math.PI * 50 * (1 - 0.82) }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-4xl font-semibold">82</span>
          <span className="text-xs text-muted">Almost ready</span>
        </div>
      </div>
      <div className="space-y-4">
        {bars.map((b, i) => (
          <div key={b.name}>
            <div className="mb-1.5 flex justify-between text-sm">
              <span>{b.name}</span>
              <span className="font-mono text-muted">{b.v}/10</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-line/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-violet via-fuchsia to-cyan"
                initial={{ width: 0 }}
                whileInView={{ width: `${b.v * 10}%` }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + i * 0.12, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        ))}
        <div className="rounded-2xl border hairline bg-canvas/50 p-4 text-sm leading-relaxed">
          <p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-cyan">Stronger answer</p>
          “I profiled the table, virtualized rows and moved filtering server-side — interaction time dropped from ~900ms to under 100ms.”
        </div>
      </div>
    </div>
  );
}

const reveal = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
};

export default function Home() {
  const { scrollY } = useScroll();
  const navBg = useTransform(scrollY, [0, 80], [0, 1]);

  return (
    <main className="min-h-screen overflow-x-hidden">
      {/* Nav */}
      <header className="sticky top-0 z-40">
        <motion.div style={{ opacity: navBg }} className="glass absolute inset-0 rounded-none border-x-0 border-t-0" />
        <nav className="relative mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Logo />
          <div className="flex items-center gap-3">
            <a href="#how" className="hidden text-sm text-muted transition-colors hover:text-ink sm:block">
              How it works
            </a>
            <ThemeToggle />
            <Link href="/prep" className="btn-primary !px-4 !py-2.5">
              Start practicing
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="grid-bg absolute inset-0 -z-10" aria-hidden="true" />
        <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 pb-24 pt-12 md:pt-20 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.1 } } }}>
            <motion.span variants={reveal} className="chip">
              <span className="h-1.5 w-1.5 rounded-full bg-good" />
              Free · No sign-up · Powered by Gemini
            </motion.span>
            <motion.h1
              variants={reveal}
              className="mt-6 font-display text-[2.6rem] font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-[4.2rem]"
            >
              Rehearse your
              <br />
              <RotatingWord />
              <br />
              before it&rsquo;s real.
            </motion.h1>
            <motion.p variants={reveal} className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              IntervuAI reads your resume and the job description, interviews you like a real panel — follow-ups and
              all — then tells you honestly how it went and how to answer better.
            </motion.p>
            <motion.div variants={reveal} className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/prep" className="btn-primary !px-7 !py-3.5 text-base">
                Start a mock interview
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <a href="#how" className="btn-secondary !py-3.5">
                See how it works
              </a>
            </motion.div>
            <motion.ul variants={reveal} className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted">
              {["Tailored questions", "Live streaming replies", "Voice answers", "Honest scorecard"].map((s) => (
                <li key={s} className="flex items-center gap-2">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34D399" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                  {s}
                </li>
              ))}
            </motion.ul>
          </motion.div>

          <InterviewPreview />
        </div>
      </section>

      {/* Role marquee */}
      <section className="border-y hairline py-5" aria-label="Roles people practice for">
        <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
          <div className="flex w-max animate-marquee gap-3">
            {[...ROLES, ...ROLES].map((r, i) => (
              <span key={i} className="chip whitespace-nowrap !px-4 !py-1.5 text-sm text-muted">
                {r}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }} variants={reveal}>
          <p className="eyebrow">How a session runs</p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Ten minutes from job post to a scorecard you can act on.
          </h2>
        </motion.div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -6 }}
              className="glass group relative rounded-3xl p-7"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet/25 to-cyan/20 text-violet-soft ring-1 ring-violet/30 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={s.icon} />
                  </svg>
                </span>
                <span className="font-display text-5xl font-semibold text-line/10">0{i + 1}</span>
              </div>
              <h3 className="mt-6 font-display text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="grid gap-5 md:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: (i % 2) * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className={`glass gradient-border rounded-3xl p-7 ${f.span}`}
            >
              <h3 className="font-display text-xl font-semibold">{f.title}</h3>
              <p className="mt-2 max-w-xl leading-relaxed text-muted">{f.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Scorecard preview */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }} variants={reveal}>
          <p className="eyebrow">The scorecard</p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Not just a number. A better answer for every question.
          </h2>
        </motion.div>
        <div className="mt-10">
          <ScorePreview />
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-deep via-fuchsia-deep to-cyan-deep p-10 text-center text-white sm:p-16"
        >
          <div className="absolute -right-24 -top-24 h-72 w-72 animate-spinSlow rounded-full border border-white/20" aria-hidden="true" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 animate-spinSlow rounded-full border border-white/10" aria-hidden="true" />
          <h2 className="relative font-display text-3xl font-semibold tracking-tight sm:text-5xl">
            The worst place to practice is the real interview.
          </h2>
          <p className="relative mx-auto mt-4 max-w-lg text-white/80">Run your first mock in the next ten minutes. Free, private, no account.</p>
          <Link
            href="/prep"
            className="focus-ring relative mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-semibold text-violet-deep shadow-lg transition-transform hover:-translate-y-0.5"
          >
            Start practicing now
          </Link>
        </motion.div>
      </section>

      <footer className="border-t hairline py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 text-sm text-muted sm:flex-row">
          <Logo />
          <p>Nothing you paste is stored. Built by Vishal with Next.js and Gemini.</p>
        </div>
      </footer>
    </main>
  );
}
