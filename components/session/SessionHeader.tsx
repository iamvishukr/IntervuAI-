"use client";

import { AnimatePresence, motion } from "framer-motion";
import AuthButton from "@/components/account/AuthButton";
import SiteMenu from "@/components/menu/SiteMenu";
import Stepper from "@/components/session/Stepper";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function SessionHeader({ step, live }: { step: 0 | 1 | 2; live: boolean }) {
  return (
    <header className="glass sticky top-0 z-40 rounded-none border-x-0 border-t-0">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <div className="flex items-center gap-3">
          <SiteMenu />
          <Logo />
        </div>
        <div className="hidden md:block">
          <Stepper current={step} />
        </div>
        <div className="flex items-center gap-3">
          <AnimatePresence>
            {live && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="chip !border-live/40 !bg-live/10 font-mono text-[11px] uppercase tracking-widest text-live"
              >
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-live" /> Live
              </motion.span>
            )}
          </AnimatePresence>
          <ThemeToggle />
          <AuthButton />
        </div>
      </div>
    </header>
  );
}
