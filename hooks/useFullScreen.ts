"use client";

import { useEffect, useState } from "react";

/**
 * Lets a panel cover the whole page. The caller adds FULL_SCREEN_CLASS while `on` is true.
 * The panel stays where it is in the page, because moving an iframe would reload the IDE.
 */
export const FULL_SCREEN_CLASS = "fixed inset-0 z-50 bg-canvas";

export function useFullScreen() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!on) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden"; // the page behind shouldn't scroll
    // Keys typed inside the IDE stay there, so Escape still closes its own popups.
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOn(false);
    document.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = before;
      document.removeEventListener("keydown", onKey);
    };
  }, [on]);

  return { on, setOn };
}
