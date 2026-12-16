"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import InterviewPreview from "./InterviewPreview";
import { reveal } from "./reveal";
import RotatingWord from "./RotatingWord";

export default function Hero() {
  return (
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
  );
}
