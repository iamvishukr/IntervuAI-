"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import CodeEditorFrame from "@/components/editor/CodeEditorFrame";
import PracticeTimer from "@/components/questions/PracticeTimer";
import ScoreResult from "@/components/scoring/ScoreResult";
import FullScreenButton from "@/components/ui/FullScreenButton";
import Segmented from "@/components/ui/Segmented";
import SplitHandle, { useSplit } from "@/components/ui/SplitHandle";
import { useCodeScore } from "@/hooks/useCodeScore";
import { FULL_SCREEN_CLASS, useFullScreen } from "@/hooks/useFullScreen";
import { fetchLastReview } from "@/lib/api/client";
import { CODE_EDITOR_URL } from "@/lib/config";
import { currentProjectId, linkProject, openNext, projectForQuestion } from "@/lib/editor-projects";

const TABS = [
  { value: "question", label: "Question" },
  { value: "score", label: "Your score" },
];

interface Props {
  slug: string;
  minutes: number;
  starterUrl: string;
  next: { slug: string; title: string } | null;
  children: ReactNode;
}

/**
 * The question and its score on one side, the IDE on the other. In full screen the IDE
 * takes the whole window, and the question can be brought back beside it.
 */
export default function LldWorkspace({ slug, minutes, starterUrl, next, children }: Props) {
  const [tab, setTab] = useState("question");
  const [editorSrc, setEditorSrc] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false); // only matters in full screen
  const [dragging, setDragging] = useState(false);
  const fullScreen = useFullScreen();
  const split = useSplit("intervuai-split", 38);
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

  function toggleFullScreen(on: boolean) {
    setPanelOpen(false);
    fullScreen.setOn(on);
  }

  function score() {
    setTab("score");
    setPanelOpen(true);
    panelRef.current?.scrollTo({ top: 0 });
    // On small screens the score sits above the IDE, so bring it into view.
    if (!fullScreen.on && window.matchMedia("(max-width: 1023px)").matches) panelRef.current?.scrollIntoView({ behavior: "smooth" });
    result.score(savedId);
  }

  const full = fullScreen.on;
  const showPanel = !full || panelOpen;

  return (
    <div
      className={`grid gap-y-5 lg:grid-rows-[minmax(0,1fr)] ${
        full ? `${FULL_SCREEN_CLASS} grid-rows-[minmax(0,1fr)]` : "mx-auto max-w-[1760px] px-5 py-5 lg:h-[calc(100dvh-65px)]"
      } ${showPanel ? "lg:grid-cols-[minmax(300px,var(--split))_20px_minmax(0,1fr)]" : ""}`}
      style={{ "--split": `${split.size}%` } as CSSProperties}
    >
      <div
        ref={panelRef}
        className={`nice-scroll min-w-0 scroll-mt-20 p-6 lg:overflow-y-auto ${full ? "overflow-y-auto bg-surface" : "glass rounded-3xl"} ${showPanel ? "" : "hidden"}`}
      >
        <div className="mb-6 flex items-center justify-between gap-3">
          <div className="w-full max-w-xs">
            <Segmented label="View" hideLabel value={tab} options={TABS} onChange={setTab} />
          </div>
          {full && (
            <button type="button" onClick={() => setPanelOpen(false)} className="btn-secondary whitespace-nowrap !px-3 !py-2">
              Hide
            </button>
          )}
        </div>
        {/* Hidden, not removed, so opened answers stay open. */}
        <div hidden={tab !== "question"}>{children}</div>
        {tab === "score" && (
          <>
            <ScoreResult result={result} />
            {next && result.status === "done" && (
              <Link href={`/questions/${next.slug}`} className="btn-secondary mt-6">
                Next question: {next.title}
              </Link>
            )}
          </>
        )}
      </div>

      {showPanel && <SplitHandle label="Question panel width" split={split} onDragging={setDragging} />}

      <section
        aria-label="Code editor"
        className={`min-w-0 flex-col overflow-hidden lg:flex lg:h-full lg:min-h-0 ${
          full ? `h-full min-h-0 ${panelOpen ? "hidden" : "flex"}` : "glass flex h-[80dvh] min-h-[480px] rounded-3xl"
        }`}
      >
        {editorSrc ? (
          <>
            {/* While dragging, the IDE mustn't swallow the pointer. */}
            <div className={`flex min-h-0 flex-1 flex-col ${dragging ? "pointer-events-none" : ""}`}>
              <CodeEditorFrame src={editorSrc} onLoad={onEditorLoad} />
            </div>
            <div className="flex items-center justify-between gap-2 border-t hairline px-3 py-2.5 sm:px-4">
              <div className="flex items-center gap-2">
                {full && !panelOpen && (
                  <button type="button" onClick={() => setPanelOpen(true)} className="btn-secondary !gap-0 whitespace-nowrap !px-3 !py-2">
                    <span className="hidden sm:inline">Show&nbsp;</span>Question
                  </button>
                )}
                <PracticeTimer minutes={minutes} />
              </div>
              <div className="flex items-center gap-2">
                <FullScreenButton on={full} onChange={toggleFullScreen} />
                <button type="button" onClick={score} disabled={result.status === "scoring"} aria-label={result.status === "scoring" ? undefined : "Score my code"} className="btn-primary whitespace-nowrap !px-4 !py-2">
                  {result.status === "scoring" ? (
                    "Scoring…"
                  ) : (
                    <span>
                      Score<span className="hidden sm:inline"> my code</span>
                    </span>
                  )}
                </button>
              </div>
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
