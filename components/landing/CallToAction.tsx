"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function CallToAction() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-deep via-fuchsia-deep to-cyan-deep p-10 text-center text-white sm:p-16"
      >
        <div className="absolute -right-24 -top-24 h-72 w-72 animate-spinSlow rounded-full border border-white/20" aria-hidden="true" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 animate-spinSlow rounded-full border border-white/10" aria-hidden="true" />
        <h2 className="relative font-display text-3xl font-semibold tracking-tight sm:text-5xl">
          The worst place to practice is the real interview.
        </h2>
        <p className="relative mx-auto mt-4 max-w-lg text-white/80">Run your first mock in the next ten minutes. All you need is a free account.</p>
        <Link
          href="/prep"
          className="focus-ring relative mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-semibold text-violet-deep shadow-lg transition-transform hover:-translate-y-0.5"
        >
          Start practicing now
        </Link>
      </motion.div>
    </section>
  );
}
