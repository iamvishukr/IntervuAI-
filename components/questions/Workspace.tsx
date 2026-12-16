"use client";

import { useState } from "react";
import CodeEditorFrame from "@/components/editor/CodeEditorFrame";

/**
 * The IDE, loaded with a question's starter code. It waits for a click because each
 * load creates a new project in the IDE, and browsing questions shouldn't pile them up.
 */
export default function Workspace({ starterUrl }: { starterUrl: string }) {
  const [started, setStarted] = useState(false);

  return (
    <section aria-label="Code editor" className="glass flex h-[80dvh] min-h-[480px] min-w-0 flex-col overflow-hidden rounded-3xl lg:h-full lg:min-h-0">
      {started ? (
        <CodeEditorFrame src={starterUrl} />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
          <h2 className="font-display text-xl font-semibold">Build it here</h2>
          <p className="mt-2 max-w-sm leading-relaxed text-muted">
            The IDE opens with starter code in React. Your work is saved in this browser, under the project menu at the top
            of the IDE.
          </p>
          <button type="button" onClick={() => setStarted(true)} className="btn-primary mt-6">
            Start coding
          </button>
        </div>
      )}
    </section>
  );
}
