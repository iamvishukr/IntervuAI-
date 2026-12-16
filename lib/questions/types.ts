export type QuestionKind = "lld" | "hld";
export type Level = "Easy" | "Medium" | "Hard";

export interface AskedAt {
  company: CompanyId;
  /** Public page where candidates report being asked this, or a close version of it. */
  source: string;
}

interface QuestionBase {
  slug: string;
  title: string;
  level: Level;
  minutes: number;
  summary: string;
  asked: AskedAt[];
  /** What has to work. */
  requirements: string[];
  /** What the interviewer tends to ask next. */
  followUps: string[];
}

/** Build a working UI. Starter and solution code live in content/questions/<slug>. */
export interface LldQuestion extends QuestionBase {
  kind: "lld";
  approach: string[];
  pitfalls: string[];
}

/** Design a frontend on a whiteboard. */
export interface HldQuestion extends QuestionBase {
  kind: "hld";
  clarify: string[];
  answer: { title: string; points: string[] }[];
}

export type Question = LldQuestion | HldQuestion;

export const COMPANIES = {
  airbnb: "Airbnb",
  amazon: "Amazon",
  atlassian: "Atlassian",
  flipkart: "Flipkart",
  google: "Google",
  linkedin: "LinkedIn",
  meta: "Meta",
  microsoft: "Microsoft",
  razorpay: "Razorpay",
  swiggy: "Swiggy",
  uber: "Uber",
} as const;

export type CompanyId = keyof typeof COMPANIES;
