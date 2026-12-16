"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import AuthButton from "@/components/account/AuthButton";
import SiteMenu from "@/components/menu/SiteMenu";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function Nav() {
  const { scrollY } = useScroll();
  const navBg = useTransform(scrollY, [0, 80], [0, 1]);

  return (
    <header className="sticky top-0 isolate z-40">
      <motion.div style={{ opacity: navBg }} className="glass absolute inset-0 -z-10 rounded-none border-x-0 border-t-0" />
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <SiteMenu />
          <Logo />
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <a href="#how" className="hidden text-sm text-muted transition-colors hover:text-ink sm:block">
            How it works
          </a>
          <ThemeToggle />
          <Link href="/prep" className="btn-primary hidden whitespace-nowrap !px-4 !py-2.5 sm:inline-flex">
            Start practicing
          </Link>
          <AuthButton />
        </div>
      </nav>
    </header>
  );
}
