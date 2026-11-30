/**
 * The interviewer starts every turn with a marker so the app always knows which
 * planned question is on the table, even when the interviewer asks follow-ups:
 *   [Q3] Thanks for that. Next: ...
 *   [END] That's everything from me — thanks for your time.
 * These helpers read and strip those markers. Shared by client and server.
 */

export interface ParsedTurn {
  /** Planned question number this turn is about, if the marker was present. */
  questionId: number | null;
  /** True when the interviewer has closed the interview. */
  ended: boolean;
  /** Text to show the user, with markers removed. */
  text: string;
  /** True while a marker may still be arriving mid-stream (hide the text). */
  pendingMarker: boolean;
}

const FIRST = /\[(?:Q\s*(\d+)|(END))\]/i;
const ANYWHERE = /\[(?:Q\s*\d+|END)\]\s*/gi;
/** A marker that has only partly arrived at the end of a streaming reply, e.g. "[Q" or "[EN". */
const PARTIAL_AT_END = /\[(?:Q\s*\d*|E|EN|END)?$/i;

/**
 * The interviewer is told to open each turn with its marker, but models sometimes
 * greet first ("Hi, I'm Alex. [Q1] ..."), so the first marker anywhere counts.
 */
export function parseTurn(raw: string): ParsedTurn {
  const trimmed = raw.trimStart();
  if (trimmed.startsWith("[") && !trimmed.includes("]") && trimmed.length < 8) {
    return { questionId: null, ended: false, text: "", pendingMarker: true };
  }
  const match = raw.match(FIRST);
  const questionId = match?.[1] ? Number(match[1]) : null;
  const ended = /\[END\]/i.test(raw);
  const text = raw.replace(PARTIAL_AT_END, "").replace(ANYWHERE, "").replace(/\n{3,}/g, "\n\n").trim();
  return { questionId, ended, text, pendingMarker: false };
}

export function stripMarkers(text: string): string {
  return text.replace(ANYWHERE, "").trim();
}

/** Marker the interview stream appends if it fails after it has started. */
export const STREAM_ERROR_MARKER = "\u0000ERROR:";
