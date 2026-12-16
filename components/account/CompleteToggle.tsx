"use client";

import { useState } from "react";
import { useAccount } from "@/components/account/AccountProvider";

export default function CompleteToggle({ slug }: { slug: string }) {
  const { completed, setCompleted } = useAccount();
  const [error, setError] = useState(false);
  const done = completed.has(slug);
  return (
    <label className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${done ? "border-good/50 bg-good/10" : "hairline bg-raised/70"}`}>
      <input
        type="checkbox"
        checked={done}
        onChange={(e) => {
          setError(false);
          setCompleted(slug, e.target.checked).catch(() => setError(true));
        }}
        className="focus-ring h-4 w-4 accent-violet-deep"
      />
      {error ? "Couldn't save, try again" : done ? "Completed" : "Mark as completed"}
    </label>
  );
}
