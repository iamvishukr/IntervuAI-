"use client";

import { AnimatePresence, motion } from "framer-motion";

export default function ErrorBanner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -8, height: 0 }}
          animate={{ opacity: 1, y: 0, height: "auto" }}
          exit={{ opacity: 0, y: -8, height: 0 }}
          role="alert"
          className="overflow-hidden"
        >
          <div className="mb-6 flex items-start justify-between gap-4 rounded-2xl border border-bad/40 bg-bad/10 px-4 py-3 text-sm text-bad">
            <span>{message}</span>
            <button onClick={onDismiss} aria-label="Dismiss error" className="focus-ring shrink-0 rounded px-1 hover:text-ink">
              ✕
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
