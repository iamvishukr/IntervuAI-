"use client";

import { motion } from "framer-motion";
import { useId } from "react";

interface Option<T extends string | number> {
  value: T;
  label: string;
  hint?: string;
}

export default function Segmented<T extends string | number>({
  label,
  hideLabel,
  value,
  options,
  onChange,
}: {
  label: string;
  /** Keep the label for screen readers only. */
  hideLabel?: boolean;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
}) {
  const id = useId();
  const active = options.find((o) => o.value === value);
  return (
    <div>
      <div className={hideLabel ? "sr-only" : "mb-2 flex items-baseline justify-between gap-3"}>
        <span id={id} className="text-sm font-medium">
          {label}
        </span>
        {active?.hint && <span className="text-right text-xs text-muted">{active.hint}</span>}
      </div>
      <div role="radiogroup" aria-labelledby={id} className="relative grid rounded-xl border hairline bg-canvas/50 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((o) => {
          const selected = o.value === value;
          return (
            <button
              key={String(o.value)}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(o.value)}
              className={`focus-ring relative z-10 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                selected ? "text-white" : "text-muted hover:text-ink"
              }`}
            >
              {selected && (
                <motion.span
                  layoutId={`seg-${id}`}
                  className="absolute inset-0 -z-10 rounded-lg bg-gradient-to-br from-violet-deep to-fuchsia-deep shadow-glow"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                />
              )}
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
