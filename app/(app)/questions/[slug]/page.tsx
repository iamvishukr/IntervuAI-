import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HldPage from "@/components/questions/HldPage";
import LldPage from "@/components/questions/LldPage";
import SiteHeader from "@/components/menu/SiteHeader";
import { getQuestion } from "@/lib/questions";

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const q = getQuestion(params.slug);
  return q ? { title: `${q.title} — IntervuAI`, description: q.summary } : {};
}

export default function QuestionPage({ params }: { params: { slug: string } }) {
  const q = getQuestion(params.slug);
  if (!q) notFound();
  return (
    <main className="min-h-screen">
      <SiteHeader />
      {q.kind === "lld" ? <LldPage question={q} /> : <HldPage question={q} />}
    </main>
  );
}
