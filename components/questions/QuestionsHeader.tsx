import Link from "next/link";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function QuestionsHeader() {
  return (
    <header className="glass sticky top-0 z-40 rounded-none border-x-0 border-t-0">
      <div className="mx-auto flex max-w-[1760px] items-center justify-between gap-4 px-5 py-3">
        <Logo />
        <nav className="flex items-center gap-3 sm:gap-4">
          <Link href="/questions" className="focus-ring rounded text-sm text-muted transition-colors hover:text-ink">
            Questions
          </Link>
          <ThemeToggle />
          <Link href="/prep" aria-label="Start practicing" className="btn-primary !gap-1 whitespace-nowrap !px-4 !py-2.5">
            Start<span className="hidden sm:inline">practicing</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
