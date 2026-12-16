"use client";

import { AnimatePresence } from "framer-motion";
import InterviewStage from "@/components/interview/InterviewStage";
import ScorecardStage from "@/components/scorecard/ScorecardStage";
import ErrorBanner from "@/components/session/ErrorBanner";
import SessionHeader from "@/components/session/SessionHeader";
import Stepper from "@/components/session/Stepper";
import GeneratingStage from "@/components/setup/GeneratingStage";
import SetupStage from "@/components/setup/SetupStage";
import { useInterviewSession, type Stage } from "@/hooks/useInterviewSession";

const STEP: Record<Stage, 0 | 1 | 2> = { setup: 0, generating: 0, interview: 1, scoring: 1, feedback: 2 };

export default function PrepPage() {
  const s = useInterviewSession();
  const inInterview = s.stage === "interview" || s.stage === "scoring";

  return (
    <main className="flex min-h-screen flex-col">
      <SessionHeader step={STEP[s.stage]} live={inInterview} />

      {/* The interview asks for a wider page while its code editor is open. */}
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-8 has-[[data-editor=open]]:max-w-[1760px]">
        <div className="mb-6 md:hidden">
          <Stepper current={STEP[s.stage]} />
        </div>

        <ErrorBanner message={inInterview ? "" : s.error} onDismiss={s.dismissError} />

        <AnimatePresence mode="wait">
          {s.stage === "setup" && (
            <SetupStage
              key="setup"
              jobDescription={s.jobDescription}
              setJobDescription={s.setJobDescription}
              resume={s.resume}
              setResume={s.setResume}
              settings={s.settings}
              setSettings={s.setSettings}
              onStart={s.start}
            />
          )}

          {s.stage === "generating" && <GeneratingStage key="generating" />}

          {inInterview && (
            <InterviewStage
              key="interview"
              questions={s.questions}
              messages={s.messages}
              streaming={s.streaming}
              scoring={s.stage === "scoring"}
              error={s.error}
              settings={s.settings}
              startedAt={s.startedAt}
              onSend={s.answer}
              onStop={s.stop}
              onRetry={s.retry}
              onDismissError={s.dismissError}
              onEnd={s.endAndScore}
            />
          )}

          {s.stage === "feedback" && s.feedback && (
            <ScorecardStage
              key="feedback"
              feedback={s.feedback}
              questions={s.questions}
              onPracticeAgain={s.start}
              onNewSession={s.newRole}
            />
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
