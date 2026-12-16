import type { Metadata } from "next";
import { Suspense } from "react";
import QuestionBrowser from "@/components/questions/QuestionBrowser";
import QuestionsHeader from "@/components/questions/QuestionsHeader";
import { QUESTIONS } from "@/lib/questions";

export const metadata: Metadata = {
  title: "Frontend LLD and HLD questions by company — IntervuAI",
  description: "Frontend machine coding and system design interview questions, grouped by the companies reported to ask them.",
};

export default function QuestionsPage() {
  // Only what the cards need goes to the browser; the answers stay on their own pages.
  const cards = QUESTIONS.map(({ slug, kind, title, summary, level, minutes, asked }) => ({
    slug,
    kind,
    title,
    summary,
    level,
    minutes,
    companies: asked.map((a) => a.company),
  }));

  return (
    <main className="min-h-screen">
      <QuestionsHeader />
      <div className="mx-auto max-w-6xl px-5 py-10">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Frontend questions by company</h1>
        <p className="mt-3 max-w-3xl leading-relaxed text-muted">
          <strong className="font-semibold text-ink">LLD</strong> questions ask you to build a working component or screen.{" "}
          <strong className="font-semibold text-ink">HLD</strong> questions ask you to design a whole frontend. Company tags
          come from public candidate reports, linked on each question. Interviews change, so use them as a guide.
        </p>
        <Suspense>
          <QuestionBrowser questions={cards} />
        </Suspense>
      </div>
    </main>
  );
}
