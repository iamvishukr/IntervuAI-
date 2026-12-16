"use client";

import { forwardRef, useState } from "react";
import CodeEditorFrame from "@/components/editor/CodeEditorFrame";
import ScoreResult from "@/components/scoring/ScoreResult";
import { useCodeScore } from "@/hooks/useCodeScore";

/** The IDE with a "Score my code" bar. The result covers the IDE until it's closed. */
const ScoredEditor = forwardRef<HTMLIFrameElement, { question?: string }>(function ScoredEditor({ question }, ref) {
  const result = useCodeScore({ question });
  const [showing, setShowing] = useState(false);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="relative flex min-h-0 flex-1 flex-col">
        <CodeEditorFrame ref={ref} />
        {showing && (
          <section aria-label="Your score" className="nice-scroll absolute inset-0 overflow-y-auto bg-surface">
            <div className="mx-auto max-w-2xl p-6">
              <ScoreResult result={result} />
            </div>
          </section>
        )}
      </div>
      <div className="flex items-center justify-end gap-3 border-t hairline px-4 py-2.5">
        {(showing || result.review) && (
          <button type="button" onClick={() => setShowing((s) => !s)} className="btn-secondary !px-4 !py-2">
            {showing ? "Back to code" : "Last score"}
          </button>
        )}
        <button
          type="button"
          disabled={result.status === "scoring"}
          onClick={() => {
            setShowing(true);
            result.score();
          }}
          className="btn-primary !px-4 !py-2"
        >
          {result.status === "scoring" ? "Scoring…" : "Score my code"}
        </button>
      </div>
    </div>
  );
});

export default ScoredEditor;
