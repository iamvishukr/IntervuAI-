"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import CodeEditorFrame from "@/components/editor/CodeEditorFrame";
import ScoreResult from "@/components/scoring/ScoreResult";
import Segmented from "@/components/ui/Segmented";
import { useCodeScore } from "@/hooks/useCodeScore";
import { fetchLastReview } from "@/lib/api/client";
import { CODE_EDITOR_URL } from "@/lib/config";
import { currentProjectId, linkProject, openNext, projectForQuestion } from "@/lib/editor-projects";

const TABS = [
  { value: "question", label: "Question" },
  { value: "score", label: "Your score" },
];

/** The question and its score on one side, the IDE on the other. */
export default function LldWorkspace({ slug, starterUrl, children }: { slug: string; starterUrl: string; children: ReactNode }) {
  const [tab, setTab] = useState("question");
  const [editorSrc, setEditorSrc] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const result = useCodeScore({ slug });
  const { showEarlier } = result;
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSavedId(projectForQuestion(slug));
    fetchLastReview(slug)
      .then((review) => review && showEarlier(review))
      .catch(() => {}); // an earlier score is a bonus; the page works without it
  }, [slug, showEarlier]);

  function resume() {
    if (!savedId) return;
    openNext(savedId);
    setEditorSrc(CODE_EDITOR_URL);
  }

  /** Once the IDE is up, remember which of its projects belongs to this question. */
  function onEditorLoad() {
    const id = currentProjectId();
    if (!id) return;
    linkProject(slug, id);
    setSavedId(id);
  }

  function score() {
    setTab("score");
    panelRef.current?.scrollTo({ top: 0 });
    // On small screens the score sits above the IDE, so bring it into view.
    if (window.matchMedia("(max-width: 1023px)").matches) panelRef.current?.scrollIntoView({ behavior: "smooth" });
    result.score(savedId);
  }

  return (
    <div className="mx-auto grid max-w-[1760px] gap-5 px-5 py-5 lg:h-[calc(100dvh-65px)] lg:grid-cols-[minmax(360px,2fr)_minmax(0,3fr)] lg:grid-rows-[minmax(0,1fr)]">
      <div ref={panelRef} className="glass nice-scroll min-w-0 scroll-mt-20 rounded-3xl p-6 lg:overflow-y-auto">
        <div className="mb-6 max-w-xs">
          <Segmented label="View" hideLabel value={tab} options={TABS} onChange={setTab} />
        </div>
        {/* Hidden, not removed, so opened answers stay open. */}
        <div hidden={tab !== "question"}>{children}</div>
        {tab === "score" && <ScoreResult result={result} />}
      </div>

      <section aria-label="Code editor" className="glass flex h-[80dvh] min-h-[480px] min-w-0 flex-col overflow-hidden rounded-3xl lg:h-full lg:min-h-0">
        {editorSrc ? (
          <>
            <CodeEditorFrame src={editorSrc} onLoad={onEditorLoad} />
            <div className="flex items-center justify-between gap-3 border-t hairline px-4 py-2.5">
              <p className="text-sm text-muted">Saved in this browser</p>
              <button type="button" onClick={score} disabled={result.status === "scoring"} className="btn-primary !px-4 !py-2">
                {result.status === "scoring" ? "Scoring…" : "Score my code"}
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <h2 className="font-display text-xl font-semibold">{savedId ? "Pick up where you left off" : "Build it here"}</h2>
            <p className="mt-2 max-w-sm leading-relaxed text-muted">
              {savedId
                ? "Your code for this question is saved in this browser."
                : "The IDE opens with starter code in React. Score your code whenever you're ready."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {savedId && (
                <button type="button" onClick={resume} className="btn-primary">
                  Continue
                </button>
              )}
              <button type="button" onClick={() => setEditorSrc(starterUrl)} className={savedId ? "btn-secondary" : "btn-primary"}>
                {savedId ? "Start again" : "Start coding"}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
