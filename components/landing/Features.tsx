"use client";

import { motion } from "framer-motion";
import { FEATURES } from "./content";

export default function Features() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24">
      <div className="grid gap-5 md:grid-cols-3">
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: (i % 2) * 0.1, ease: [0.22, 1, 0.36, 1] }}
            className={`glass gradient-border rounded-3xl p-7 ${f.span}`}
          >
            <h3 className="font-display text-xl font-semibold">{f.title}</h3>
            <p className="mt-2 max-w-xl leading-relaxed text-muted">{f.body}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
