"use client";

import { useState } from "react";
import type { RecorderProblem } from "./useRecorder";

const COPY: Record<RecorderProblem, { title: string; body: string }> = {
  denied: {
    title: "I can't hear you yet",
    body: "Your phone said no to the microphone. Tap the aA or lock icon next to the web address, allow the microphone, then tap record again.",
  },
  "in-app": {
    title: "Please open this in your browser",
    body: "This app's built-in browser can't use the microphone. Tap the three dots and choose Open in Safari or Open in Chrome.",
  },
  "no-mic": {
    title: "No microphone found",
    body: "I couldn't find a microphone on this device. Try opening the link on your phone.",
  },
  unsupported: {
    title: "Recording isn't working here",
    body: "Try opening the link in Safari or Chrome. You can also use Write it and tap to talk.",
  },
  failed: {
    title: "Something went wrong",
    body: "The microphone didn't start. Close other apps that might be using it, then tap record again.",
  },
};

/** Plain-language help when the microphone can't start. */
export default function RecorderHelp({ problem }: { problem: RecorderProblem }) {
  const [copied, setCopied] = useState(false);
  const { title, body } = COPY[problem];

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="notice" role="alert">
      <p className="notice-title">{title}</p>
      <p>{body}</p>
      {problem === "in-app" && (
        <button type="button" className="text-link" onClick={copyLink}>
          {copied ? "Link copied. Paste it into Safari or Chrome." : "Copy the link"}
        </button>
      )}
    </div>
  );
}
