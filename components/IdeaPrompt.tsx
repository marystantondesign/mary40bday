"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { IDEAS } from "./Ideas";

function Prompt() {
  const n = Number(useSearchParams().get("idea"));
  const idea = Number.isInteger(n) ? IDEAS[n] : undefined;
  if (!idea) return null;
  return (
    <div className="idea-prompt">
      <span className="idea-prompt-label">Your idea</span>
      <p>{idea}</p>
    </div>
  );
}

/** Shows the idea someone picked from "Give me some ideas", if they picked one. */
export default function IdeaPrompt() {
  return (
    <Suspense fallback={null}>
      <Prompt />
    </Suspense>
  );
}
