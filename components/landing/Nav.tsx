"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function Nav() {
  const { scrollY } = useScroll();
  const navBg = useTransform(scrollY, [0, 80], [0, 1]);

  return (
    <header className="sticky top-0 z-40">
      <motion.div style={{ opacity: navBg }} className="glass absolute inset-0 rounded-none border-x-0 border-t-0" />
      <nav className="relative mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Logo />
        <div className="flex items-center gap-2 sm:gap-3">
          <a href="#how" className="hidden text-sm text-muted transition-colors hover:text-ink sm:block">
            How it works
          </a>
          <Link href="/questions" className="hidden text-sm text-muted transition-colors hover:text-ink sm:block">
            Questions
          </Link>
          <ThemeToggle />
          <Link href="/prep" aria-label="Start practicing" className="btn-primary !gap-1 whitespace-nowrap !px-4 !py-2.5">
            Start<span className="hidden sm:inline">practicing</span>
          </Link>
          <Link href="/ide" className="btn-secondary !px-4" aria-label="Open the IDE">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
            </svg>
            <span className="hidden sm:inline">IDE</span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
