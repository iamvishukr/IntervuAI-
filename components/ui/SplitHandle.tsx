"use client";

import { useEffect, useState, type KeyboardEvent, type PointerEvent } from "react";

const MIN = 22;
const MAX = 65;
const clamp = (n: number) => Math.min(MAX, Math.max(MIN, n));

/** The left panel's width as a percentage, remembered in this browser. */
export function useSplit(storageKey: string, initial: number) {
  const [size, setSize] = useState(initial);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(storageKey));
      if (saved) setSize(clamp(saved));
    } catch {
      // storage is blocked; the default width is fine
    }
  }, [storageKey]);

  function save(next: number) {
    const value = clamp(next);
    setSize(value);
    try {
      localStorage.setItem(storageKey, String(value));
    } catch {
      // the new width still applies until the page closes
    }
  }

  return { size, setSize: (n: number) => setSize(clamp(n)), save, reset: () => save(initial) };
}

/** A divider to drag, or move with the arrow keys. Double-click puts it back. */
export default function SplitHandle({ label, split, onDragging }: { label: string; split: ReturnType<typeof useSplit>; onDragging: (dragging: boolean) => void }) {
  const percentAt = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.parentElement!.getBoundingClientRect();
    return ((e.clientX - box.left) / box.width) * 100;
  };

  function onKeyDown(e: KeyboardEvent) {
    const step = { ArrowLeft: -3, ArrowRight: 3 }[e.key];
    if (!step) return;
    e.preventDefault();
    split.save(split.size + step);
  }

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={MIN}
      aria-valuemax={MAX}
      aria-valuenow={Math.round(split.size)}
      title="Drag to resize, double-click to reset"
      onKeyDown={onKeyDown}
      onDoubleClick={split.reset}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        onDragging(true);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && split.setSize(percentAt(e))}
      onLostPointerCapture={() => {
        onDragging(false);
        split.save(split.size);
      }}
      className="focus-ring group hidden cursor-col-resize touch-none items-center justify-center rounded lg:flex"
    >
      <span className="h-14 w-1 rounded-full bg-line/20 transition-colors group-hover:bg-violet group-active:bg-violet" />
    </div>
  );
}
