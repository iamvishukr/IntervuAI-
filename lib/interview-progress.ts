import { parseTurn } from "@/lib/turns";
import type { ChatMessage } from "@/lib/types";

export interface InterviewTurn {
  role: ChatMessage["role"];
  /** Text to show, with markers removed. */
  text: string;
}

export interface InterviewProgress {
  turns: InterviewTurn[];
  /** The planned question on the table (1-based). */
  currentQ: number;
  answered: Set<number>;
  answeredCount: number;
  ended: boolean;
}

/** Works out where the interview stands from the interviewer's turn markers. */
export function getInterviewProgress(messages: ChatMessage[], total: number): InterviewProgress {
  let q = 0;
  let ended = false;
  const answered = new Set<number>();
  const turns = messages.map((m): InterviewTurn => {
    if (m.role === "assistant") {
      const t = parseTurn(m.content);
      if (t.questionId) q = t.questionId;
      else if (!q && !t.ended && t.text) q = 1; // unmarked opening turn asks Q1
      if (t.ended) ended = true;
      return { role: m.role, text: t.text };
    }
    if (q) answered.add(q);
    return { role: m.role, text: m.content };
  });
  return { turns, currentQ: q || 1, answered, answeredCount: ended ? total : answered.size, ended };
}
