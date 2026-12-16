import type { ReactNode } from "react";
import { KIND_LABEL, type Level, type QuestionKind } from "@/lib/questions";

const LEVEL_STYLE: Record<Level, string> = {
  Easy: "!border-good/40 !bg-good/10",
  Medium: "!border-warn/40 !bg-warn/10",
  Hard: "!border-bad/40 !bg-bad/10",
};

export default function QuestionMeta({
  kind,
  level,
  minutes,
  children,
}: {
  kind: QuestionKind;
  level: Level;
  minutes: number;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <span className="chip">{KIND_LABEL[kind]}</span>
      <span className={`chip ${LEVEL_STYLE[level]}`}>{level}</span>
      <span className="chip">{minutes} min</span>
      {children}
    </div>
  );
}
