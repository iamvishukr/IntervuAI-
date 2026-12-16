"use client";

import { useRef } from "react";
import { useAccount } from "@/components/account/AccountProvider";
import BulletList from "@/components/questions/BulletList";
import Reveal from "@/components/questions/Reveal";
import type { HldQuestion } from "@/lib/questions/types";

/** The worked answer. Opening every part counts as finishing the question. */
export default function HldAnswer({ slug, parts }: { slug: string; parts: HldQuestion["answer"] }) {
  const { completed, setCompleted } = useAccount();
  const opened = useRef(new Set<string>());

  function onOpen(title: string) {
    if (opened.current.has(title)) return;
    opened.current.add(title);
    if (opened.current.size === parts.length && !completed.has(slug)) {
      setCompleted(slug, true).catch(() => {}); // the checkbox at the top still works
    }
  }

  return (
    <div className="mt-4 space-y-3">
      {parts.map((part) => (
        <Reveal key={part.title} label={part.title} onOpen={() => onOpen(part.title)}>
          <BulletList items={part.points} />
        </Reveal>
      ))}
    </div>
  );
}
