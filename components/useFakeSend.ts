"use client";

import { useState } from "react";

// Placeholder until real storage is wired up (Prompt 5).
export function useFakeSend() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  async function send() {
    setStatus("sending");
    await new Promise((r) => setTimeout(r, 1200));
    setStatus("sent");
  }

  return { status, send, reset: () => setStatus("idle") };
}
