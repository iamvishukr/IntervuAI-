"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccount } from "@/components/account/AccountProvider";
import type { MenuQuestion } from "@/components/menu/MenuQuestions";

interface Props {
  title: string;
  questions: MenuQuestion[];
  onNavigate: () => void;
}

/** One group of questions. On small screens it opens and closes; on wide ones it's always open. */
export default function QuestionChecklist({ title, questions, onNavigate }: Props) {
  const listId = useId();
  const pathname = usePathname();
  const { status, completed, setCompleted } = useAccount();
  const [open, setOpen] = useState(() => questions.some((q) => pathname === `/questions/${q.slug}`));
  const [error, setError] = useState("");
  const done = questions.filter((q) => completed.has(q.slug)).length;

  return (
    <section className="border-t hairline pt-2 lg:border-0 lg:pt-0">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((o) => !o)}
          className="focus-ring flex w-full items-center justify-between gap-3 rounded-lg py-2 text-left lg:pointer-events-none"
        >
          <span className="font-semibold">{title}</span>
          <span className="flex items-center gap-2 text-sm text-muted">
            {status === "in" ? `${done} of ${questions.length} done` : questions.length}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`transition-transform lg:hidden ${open ? "rotate-180" : ""}`} aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </span>
        </button>
      </h2>
      {error && (
        <p role="alert" className="text-sm text-bad">
          {error}
        </p>
      )}
      <ul id={listId} className={`mt-1 gap-x-6 2xl:columns-2 ${open ? "block" : "hidden lg:block"}`}>
        {questions.map((q) => (
          <li key={q.slug} className="flex break-inside-avoid items-center gap-1">
            {status === "in" && (
              <label className="flex h-9 w-8 shrink-0 cursor-pointer items-center">
                <input
                  type="checkbox"
                  className="focus-ring h-[18px] w-[18px] cursor-pointer accent-violet-deep"
                  aria-label={`${q.title}: completed`}
                  checked={completed.has(q.slug)}
                  onChange={(e) => {
                    setError("");
                    setCompleted(q.slug, e.target.checked).catch(() => setError("Couldn't save that. Please try again."));
                  }}
                />
              </label>
            )}
            <Link
              href={`/questions/${q.slug}`}
              onClick={onNavigate}
              aria-current={pathname === `/questions/${q.slug}` ? "page" : undefined}
              className="focus-ring min-w-0 flex-1 rounded-lg px-2 py-1.5 text-[15px] hover:bg-violet/10 aria-[current=page]:bg-violet/10 aria-[current=page]:font-semibold"
            >
              {q.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
