"use client";

import { motion } from "framer-motion";
import Highlights from "@/components/scorecard/Highlights";
import QuestionReviews from "@/components/scorecard/QuestionReviews";
import ScoreRing from "@/components/scorecard/ScoreRing";
import SkillGrid from "@/components/scorecard/SkillGrid";
import Confetti from "@/components/ui/Confetti";
import { scorecardToMarkdown } from "@/lib/scorecard-markdown";
import type { GeneratedQuestion, InterviewFeedback } from "@/lib/types";

const READINESS_STYLE: Record<InterviewFeedback["readiness"], string> = {
  Ready: "!border-good/40 !bg-good/15 text-good",
  "Almost ready": "!border-cyan/40 !bg-cyan/10 text-cyan",
  "Needs practice": "!border-warn/40 !bg-warn/10 text-warn",
  "Not yet": "!border-bad/40 !bg-bad/10 text-bad",
};

export default function ScorecardStage({
  feedback,
  questions,
  onPracticeAgain,
  onNewSession,
}: {
  feedback: InterviewFeedback;
  questions: GeneratedQuestion[];
  onPracticeAgain: () => void;
  onNewSession: () => void;
}) {
  const celebrate = feedback.overallScore >= 75;

  function download() {
    const blob = new Blob([scorecardToMarkdown(feedback, questions)], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `intervuai-scorecard-${feedback.overallScore}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="pb-20"
    >
      <p className="eyebrow">Step 3 · Your scorecard</p>

      {/* Hero */}
      <div className="glass gradient-border relative mt-4 flex flex-col items-center gap-8 overflow-hidden rounded-3xl p-8 md:flex-row md:p-10">
        {celebrate && <Confetti />}
        <ScoreRing score={feedback.overallScore} label={feedback.readiness} />
        <div className="text-center md:text-left">
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, type: "spring", stiffness: 300, damping: 18 }}
            className={`chip !px-3.5 !py-1.5 text-sm font-semibold ${READINESS_STYLE[feedback.readiness]}`}
          >
            {feedback.readiness}
          </motion.span>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="mt-4 max-w-2xl font-display text-2xl font-semibold leading-snug sm:text-3xl"
          >
            {feedback.verdict}
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start"
          >
            <button onClick={onPracticeAgain} className="btn-primary">
              Practice again with new questions
            </button>
            <button onClick={download} className="btn-secondary">
              Download report
            </button>
            <button onClick={onNewSession} className="btn-secondary">
              New role
            </button>
          </motion.div>
        </div>
      </div>
      <SkillGrid categories={feedback.categories} />
      <Highlights strengths={feedback.strengths} improvements={feedback.improvements} />
      <QuestionReviews reviews={feedback.questionReviews} questions={questions} />
    </motion.section>
  );
}
