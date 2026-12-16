"use client";

import { motion } from "framer-motion";
import ResumeUpload from "@/components/setup/ResumeUpload";
import Segmented from "@/components/ui/Segmented";
import { SAMPLE_JOB, SAMPLE_RESUME } from "@/lib/sample";
import type { InterviewSettings } from "@/lib/types";

const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
};

function Ready({ on }: { on: boolean }) {
  return (
    <motion.span
      initial={false}
      animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.8 }}
      className="chip !border-good/30 !bg-good/10 !py-0.5 text-good"
    >
      ✓ Added
    </motion.span>
  );
}

export default function SetupStage(props: {
  jobDescription: string;
  setJobDescription: (v: string) => void;
  resume: string;
  setResume: (v: string) => void;
  settings: InterviewSettings;
  setSettings: (s: InterviewSettings) => void;
  onStart: () => void;
}) {
  const { jobDescription, setJobDescription, resume, setResume, settings, setSettings, onStart } = props;
  const ready = Boolean(jobDescription.trim() && resume.trim());
  const minutes = Math.round(settings.questionCount * 2.2);

  return (
    <motion.section initial="hidden" animate="show" exit={{ opacity: 0, y: -12 }} variants={{ show: { transition: { staggerChildren: 0.07 } } }}>
      <motion.div variants={item} className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Step 1 · Brief your interviewer</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">What are we practicing for?</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setJobDescription(SAMPLE_JOB);
            setResume(SAMPLE_RESUME);
          }}
          className="btn-secondary"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 3l1.9 5.8L20 10l-5 3.8L16.8 20 12 16.6 7.2 20 9 13.8 4 10l6.1-1.2z" />
          </svg>
          Try with a sample
        </button>
      </motion.div>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <motion.div variants={item} className="glass rounded-3xl p-5">
          <div className="mb-3 flex items-center justify-between">
            <label htmlFor="jd" className="text-sm font-semibold">
              Job description
            </label>
            <Ready on={Boolean(jobDescription.trim())} />
          </div>
          <textarea
            id="jd"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the full job posting — responsibilities, requirements, nice-to-haves…"
            className="field nice-scroll h-[232px] resize-none"
          />
          <p className="mt-2 text-right font-mono text-xs text-muted">
            {jobDescription.trim() ? `${jobDescription.trim().split(/\s+/).length} words` : "Tip: include the requirements list"}
          </p>
        </motion.div>

        <motion.div variants={item} className="glass rounded-3xl p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold">Your resume</span>
            <Ready on={Boolean(resume.trim())} />
          </div>
          <ResumeUpload value={resume} onChange={setResume} />
        </motion.div>
      </div>

      <motion.div variants={item} className="glass mt-5 grid gap-6 rounded-3xl p-5 md:grid-cols-3">
        <Segmented
          label="Questions"
          value={settings.questionCount}
          onChange={(v) => setSettings({ ...settings, questionCount: v })}
          options={[
            { value: 4, label: "4", hint: "Quick round" },
            { value: 6, label: "6", hint: "Standard" },
            { value: 8, label: "8", hint: "Full loop" },
          ]}
        />
        <Segmented
          label="Difficulty"
          value={settings.difficulty}
          onChange={(v) => setSettings({ ...settings, difficulty: v })}
          options={[
            { value: "friendly", label: "Friendly", hint: "Screening call" },
            { value: "realistic", label: "Realistic", hint: "Real interview" },
            { value: "tough", label: "Tough", hint: "Final round" },
          ]}
        />
        <Segmented
          label="Focus"
          value={settings.focus}
          onChange={(v) => setSettings({ ...settings, focus: v })}
          options={[
            { value: "mixed", label: "Mixed", hint: "Balanced" },
            { value: "technical", label: "Tech", hint: "Role-specific" },
            { value: "behavioral", label: "Behavioral", hint: "Stories" },
          ]}
        />
      </motion.div>

      <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-4">
        <motion.button
          onClick={onStart}
          disabled={!ready}
          className="btn-primary !px-7 !py-3.5 text-base"
          whileTap={ready ? { scale: 0.97 } : undefined}
        >
          Generate my interview
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </motion.button>
        <span className="text-sm text-muted">
          {ready
            ? `${settings.questionCount} questions · about ${minutes} minutes · your resume isn't stored`
            : "Add the job post and your resume to begin"}
        </span>
      </motion.div>
    </motion.section>
  );
}
