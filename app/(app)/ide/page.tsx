import type { Metadata } from "next";
import SiteHeader from "@/components/menu/SiteHeader";
import ScoredEditor from "@/components/scoring/ScoredEditor";

export const metadata: Metadata = {
  title: "IDE — IntervuAI",
  description: "Write and run JavaScript and React in your browser, and get your code scored.",
};

export default function IdePage() {
  return (
    <main className="flex h-[100dvh] flex-col">
      <SiteHeader />
      <ScoredEditor />
    </main>
  );
}
