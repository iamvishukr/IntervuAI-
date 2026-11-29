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

const LEADING = /^\s*\[(?:Q\s*(\d+)|(END))\]\s*/i;
const ANYWHERE = /\[(?:Q\s*\d+|END)\]\s*/gi;

export function parseTurn(raw: string): ParsedTurn {
  const trimmed = raw.trimStart();
  if (trimmed.startsWith("[") && !trimmed.includes("]") && trimmed.length < 8) {
    return { questionId: null, ended: false, text: "", pendingMarker: true };
  }
  const match = raw.match(LEADING);
  const questionId = match?.[1] ? Number(match[1]) : null;
  const endedAtStart = Boolean(match?.[2]);
  const rest = match ? raw.slice(match[0].length) : raw;
  const endedLater = /\[END\]/i.test(rest);
  return {
    questionId,
    ended: endedAtStart || endedLater,
    text: rest.replace(ANYWHERE, "").trim(),
    pendingMarker: false,
  };
}

export function stripMarkers(text: string): string {
  return text.replace(ANYWHERE, "").trim();
}

/** Marker the interview stream appends if it fails after it has started. */
export const STREAM_ERROR_MARKER = "\u0000ERROR:";
