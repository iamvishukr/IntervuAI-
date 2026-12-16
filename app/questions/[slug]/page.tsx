import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HldPage from "@/components/questions/HldPage";
import LldPage from "@/components/questions/LldPage";
import QuestionsHeader from "@/components/questions/QuestionsHeader";
import { getQuestion, QUESTIONS } from "@/lib/questions";

// Every question page is built ahead of time; unknown addresses are a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return QUESTIONS.map(({ slug }) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const q = getQuestion(params.slug);
  return q ? { title: `${q.title} — IntervuAI`, description: q.summary } : {};
}

export default function QuestionPage({ params }: { params: { slug: string } }) {
  const q = getQuestion(params.slug);
  if (!q) notFound();
  return (
    <main className="min-h-screen">
      <QuestionsHeader />
      {q.kind === "lld" ? <LldPage question={q} /> : <HldPage question={q} />}
    </main>
  );
}
