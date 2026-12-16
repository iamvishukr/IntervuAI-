"use client";

import { motion } from "framer-motion";
import { reveal } from "./reveal";
import ScorePreview from "./ScorePreview";

export default function ScorecardSection() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24">
      <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }} variants={reveal}>
        <p className="eyebrow">The scorecard</p>
        <h2 className="mt-3 max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Not just a number. A better answer for every question.
        </h2>
      </motion.div>
      <div className="mt-10">
        <ScorePreview />
      </div>
    </section>
  );
}
