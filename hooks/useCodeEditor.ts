"use client";

import { useState } from "react";
import type { Focus } from "@/lib/types";

/**
 * Whether the code editor is showing. It starts open beside the chat on wide screens,
 * except in behavioral interviews. On small screens it replaces the chat, so it starts closed.
 */
export function useCodeEditor(focus: Focus) {
  const [open, setOpen] = useState(
    () => focus !== "behavioral" && typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches
  );
  // Load the editor the first time it's opened, then keep it alive.
  const [mounted, setMounted] = useState(open);
  const [openedByUser, setOpenedByUser] = useState(false);

  return {
    open,
    mounted,
    openedByUser,
    show: () => {
      setMounted(true);
      setOpenedByUser(true);
      setOpen(true);
    },
    hide: () => setOpen(false),
  };
}
