import type { Metadata } from "next";
import Link from "next/link";
import CodeEditorFrame from "@/components/editor/CodeEditorFrame";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";

export const metadata: Metadata = {
  title: "IDE — IntervuAI",
  description: "Write and run JavaScript and React in your browser.",
};

export default function IdePage() {
  return (
    <main className="flex h-[100dvh] flex-col">
      <header className="glass rounded-none border-x-0 border-t-0">
        <div className="flex items-center justify-between gap-4 px-5 py-3">
          <Logo />
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link href="/prep" aria-label="Start practicing" className="btn-primary !gap-1 whitespace-nowrap !px-4 !py-2.5">
              Start<span className="hidden sm:inline">practicing</span>
            </Link>
          </div>
        </div>
      </header>
      <CodeEditorFrame />
    </main>
  );
}
