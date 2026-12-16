"use client";

import { useCallback, useRef, useState } from "react";
import { useAccount } from "@/components/account/AccountProvider";
import { scoreCode } from "@/lib/api/client";
import { readProject } from "@/lib/editor-projects";
import type { CodeReview } from "@/lib/scoring";

export interface CodeScore {
  status: "idle" | "scoring" | "done" | "error";
  review: CodeReview | null;
  error: string;
  /** The score before this one, if there was one. */
  previous: number | null;
  /** True when this score ticked the question off. */
  completed: boolean;
}

const IDLE: CodeScore = { status: "idle", review: null, error: "", previous: null, completed: false };

/** Reads the code from the IDE and gets it scored. */
export function useCodeScore(task: { slug?: string; question?: string }) {
  const [state, setState] = useState<CodeScore>(IDLE);
  const { noteCompleted } = useAccount();
  const busy = useRef(false);
  const { slug, question } = task;

  const score = useCallback(
    async (projectId?: string | null) => {
      if (busy.current) return;
      busy.current = true;
      setState((s) => ({ ...s, status: "scoring", error: "" }));
      try {
        const project = await readProject(projectId);
        if (!project) throw new Error("The IDE hasn't saved any code yet. Make a change there, then try again.");
        const { review, completed } = await scoreCode({ files: project.files, slug, question });
        if (slug && completed) noteCompleted(slug);
        setState((s) => ({ status: "done", review, error: "", previous: s.review?.score ?? null, completed }));
      } catch (e) {
        setState((s) => ({ ...s, status: "error", error: e instanceof Error ? e.message : "Something went wrong." }));
      } finally {
        busy.current = false;
      }
    },
    [slug, question, noteCompleted]
  );

  /** Shows a score from an earlier visit, unless a newer one is on its way. */
  const showEarlier = useCallback((review: CodeReview) => {
    setState((s) => (s.status === "idle" ? { ...s, status: "done", review } : s));
  }, []);

  return { ...state, score, showEarlier };
}
