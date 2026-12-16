"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccount } from "@/components/account/AccountProvider";
import { useMenuQuestions } from "@/components/menu/MenuQuestions";
import QuestionChecklist from "@/components/menu/QuestionChecklist";

const PAGES = [
  { href: "/prep", name: "Mock interview", about: "Practice live with Alex" },
  { href: "/ide", name: "IDE", about: "Write and run React" },
  { href: "/questions", name: "Questions by company", about: "Filter by company and level" },
];

/** The menu button and its panel: every page and every question, with ticks for finished ones. */
export default function SiteMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { status } = useAccount();
  const { lld, hld } = useMenuQuestions();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    // Clicks inside the IDE never reach this page, but they do take focus away from it.
    const onBlur = () => document.activeElement instanceof HTMLIFrameElement && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("blur", onBlur);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("blur", onBlur);
    };
  }, [open]);

  return (
    <div ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="icon-btn"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
        </svg>
      </button>

      {open && (
        <nav
          id="site-menu"
          aria-label="Site"
          className="nice-scroll absolute inset-x-0 top-full max-h-[calc(100dvh-65px)] overflow-y-auto border-b hairline bg-surface shadow-card"
        >
          <div className="mx-auto grid max-w-[1760px] gap-x-10 gap-y-2 px-5 py-6 lg:grid-cols-[220px_1fr_1fr]">
            <ul className="space-y-1">
              {PAGES.map((p) => (
                <li key={p.href}>
                  <Link
                    href={p.href}
                    onClick={() => setOpen(false)}
                    aria-current={pathname === p.href ? "page" : undefined}
                    className="focus-ring -mx-3 block rounded-xl px-3 py-2 hover:bg-violet/10 aria-[current=page]:bg-violet/10"
                  >
                    <span className="block font-semibold">{p.name}</span>
                    <span className="block text-sm text-muted">{p.about}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <QuestionChecklist title="LLD questions" questions={lld} onNavigate={() => setOpen(false)} />
            <QuestionChecklist title="HLD questions" questions={hld} onNavigate={() => setOpen(false)} />
            {status === "out" && (
              <p className="pt-2 text-sm text-muted lg:col-start-2 lg:col-end-4">
                <Link href="/login" className="focus-ring rounded font-medium text-ink underline decoration-violet/60 underline-offset-4">
                  Log in
                </Link>{" "}
                to open questions and tick off the ones you&rsquo;ve done.
              </p>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
