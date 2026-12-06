"use client";

import { useState } from "react";

/**
 * Placeholder until real storage is wired up (build step 5).
 * Pretends to upload so the progress bar can be seen: bigger files take longer.
 */
export function useFakeSend() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [progress, setProgress] = useState(0);

  async function send(bytes = 0) {
    setStatus("sending");
    setProgress(0);
    const ms = Math.min(8000, 1200 + bytes / 60000);
    const start = performance.now();
    await new Promise<void>((resolve) => {
      const tick = () => {
        const p = Math.min(1, (performance.now() - start) / ms);
        setProgress(p);
        if (p < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
    setStatus("sent");
  }

  return { status, progress, send };
}
