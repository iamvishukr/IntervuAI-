"use client";

import { useState } from "react";

export default function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          setCopied(false);
        }
      }}
      className="focus-ring rounded-md px-2 py-1 text-xs font-medium text-violet-soft hover:bg-violet/10"
    >
      {copied ? "Copied ✓" : "Copy"}
    </button>
  );
}
