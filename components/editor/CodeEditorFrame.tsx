"use client";

import { forwardRef, useState } from "react";
import Dots from "@/components/ui/Dots";
import { CODE_EDITOR_URL } from "@/lib/config";

/** The embedded Chevwren IDE. Fills a flex column. `src` can open it on a specific project. */
const CodeEditorFrame = forwardRef<HTMLIFrameElement, { src?: string; onLoad?: () => void }>(function CodeEditorFrame(
  { src = CODE_EDITOR_URL, onLoad },
  ref
) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative min-h-0 flex-1">
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center gap-3 text-sm text-muted">
          <Dots label="Loading" /> Loading the editor…
        </div>
      )}
      <iframe
        ref={ref}
        src={src}
        title="Chevwren code editor"
        allow="clipboard-read; clipboard-write"
        onLoad={() => {
          setLoaded(true);
          onLoad?.();
        }}
        className="relative h-full w-full border-0"
      />
    </div>
  );
});

export default CodeEditorFrame;
