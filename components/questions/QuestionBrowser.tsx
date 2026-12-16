"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAccount } from "@/components/account/AccountProvider";
import QuestionMeta from "@/components/questions/QuestionMeta";
import Segmented from "@/components/ui/Segmented";
import { COMPANIES, type CompanyId, type Level, type QuestionKind } from "@/lib/questions/types";

export interface QuestionCard {
  slug: string;
  kind: QuestionKind;
  title: string;
  summary: string;
  level: Level;
  minutes: number;
  companies: CompanyId[];
}

const KINDS = [
  { value: "all", label: "All" },
  { value: "lld", label: "LLD" },
  { value: "hld", label: "HLD" },
];
const LEVELS = ["all", "Easy", "Medium", "Hard"].map((value) => ({ value, label: value === "all" ? "Any" : value }));

/** Filters live in the URL, so a filtered list can be shared and Back works. */
export default function QuestionBrowser({ questions }: { questions: QuestionCard[] }) {
  const params = useSearchParams();
  const { completed } = useAccount();
  const pick = (key: string, allowed: string[]) => {
    const value = params.get(key);
    return value && allowed.includes(value) ? value : "all";
  };
  const kind = pick("type", ["lld", "hld"]);
  const level = pick("level", ["Easy", "Medium", "Hard"]);
  const company = pick("company", Object.keys(COMPANIES));

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value === "all") next.delete(key);
    else next.set(key, value);
    const query = next.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }

  // Company counts follow the other two filters, so a chip never promises more than it shows.
  const pool = questions.filter((q) => (kind === "all" || q.kind === kind) && (level === "all" || q.level === level));
  const shown = pool.filter((q) => company === "all" || q.companies.includes(company as CompanyId));
  const chips = [
    { id: "all", name: "All companies", count: pool.length },
    ...(Object.keys(COMPANIES) as CompanyId[]).map((id) => ({
      id: id as string,
      name: COMPANIES[id] as string,
      count: pool.filter((q) => q.companies.includes(id)).length,
    })),
  ];

  return (
    <>
      <div className="glass mt-8 rounded-3xl p-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Segmented label="Type" value={kind} options={KINDS} onChange={(v) => setFilter("type", v)} />
          <Segmented label="Difficulty" value={level} options={LEVELS} onChange={(v) => setFilter("level", v)} />
        </div>
        <div role="group" aria-label="Company" className="mt-5 flex flex-wrap gap-2">
          {chips.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={company === c.id}
              onClick={() => setFilter("company", c.id)}
              className={`focus-ring chip !px-3.5 !py-1.5 text-sm ${
                company === c.id ? "!border-violet !bg-violet/20" : c.count ? "hover:!border-violet/60" : "text-muted"
              }`}
            >
              {c.name} <span className="font-mono text-xs text-muted">{c.count}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-sm text-muted" role="status">
        {shown.length === 1 ? "1 question" : `${shown.length} questions`}
      </p>

      {shown.length === 0 && (
        <div className="glass mt-3 rounded-2xl p-6">
          <p>No questions match these filters.</p>
          <button
            type="button"
            className="btn-secondary mt-4"
            onClick={() => window.history.replaceState(null, "", window.location.pathname)}
          >
            Clear filters
          </button>
        </div>
      )}

      <ul className="mt-3 grid gap-4 md:grid-cols-2">
        {shown.map((q) => (
          <li key={q.slug}>
            <Link
              href={`/questions/${q.slug}`}
              className="focus-ring glass flex h-full flex-col rounded-2xl p-5 transition-colors hover:!border-violet/60"
            >
              <QuestionMeta kind={q.kind} level={q.level} minutes={q.minutes}>
                {completed.has(q.slug) && <span className="chip !border-good/50 !bg-good/10">✓ Completed</span>}
              </QuestionMeta>
              <h2 className="mt-3 font-display text-lg font-semibold">{q.title}</h2>
              <p className="mt-1 flex-1 text-sm leading-relaxed text-muted">{q.summary}</p>
              <p className="mt-4 text-sm">{q.companies.map((c) => COMPANIES[c]).join(" · ")}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
