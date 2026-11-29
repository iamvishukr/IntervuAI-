export type Difficulty = "friendly" | "realistic" | "tough";
export type Focus = "mixed" | "technical" | "behavioral";

export interface InterviewSettings {
  questionCount: 4 | 6 | 8;
  difficulty: Difficulty;
  focus: Focus;
}

export const DEFAULT_SETTINGS: InterviewSettings = {
  questionCount: 6,
  difficulty: "realistic",
  focus: "mixed",
};

export interface GeneratedQuestion {
  id: number;
  category: string;
  question: string;
  /** What a strong answer would cover. Shown after the interview. */
  lookingFor: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  /** Raw content. Interviewer turns start with a [Q#] or [END] marker. */
  content: string;
}

export interface FeedbackCategory {
  name: string;
  score: number; // 0 - 10
  comment: string;
}

export interface QuestionReview {
  questionId: number;
  score: number; // 0 - 10
  summary: string;
  feedback: string;
  strongerAnswer: string;
}

export type Readiness = "Ready" | "Almost ready" | "Needs practice" | "Not yet";

export interface InterviewFeedback {
  overallScore: number; // 0 - 100
  readiness: Readiness;
  verdict: string;
  categories: FeedbackCategory[];
  strengths: string[];
  improvements: string[];
  questionReviews: QuestionReview[];
}
