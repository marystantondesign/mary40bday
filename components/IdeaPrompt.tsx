"use client";

import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { IDEAS, nextIdea, useIdeaOrder } from "./Ideas";
import { CloseIcon, RefreshIcon } from "./Icons";

function Prompt() {
  const router = useRouter();
  const { order } = useIdeaOrder();
  const path = usePathname();
  const n = Number(useSearchParams().get("idea") ?? NaN);
  const idea = Number.isInteger(n) ? IDEAS[n] : undefined;
  if (!idea) return null;
  const go = (q: string) => router.replace(q ? `${path}?${q}` : path, { scroll: false });

  return (
    <section className="idea-card chosen idea-prompt" aria-labelledby="idea-prompt-label">
      <button type="button" className="idea-close" aria-label="Remove this idea" onClick={() => go("")}>
        <CloseIcon size={20} />
      </button>
      <p id="idea-prompt-label" className="idea-card-label">Your idea</p>
      <p className="idea-card-text" aria-live="polite">{idea}</p>
      <button type="button" className="idea-next" onClick={() => go(`idea=${nextIdea(order, n)}`)}>
        <RefreshIcon size={19} />
        Show Next
      </button>
    </section>
  );
}

/** The idea they chose, carried onto the sharing screen. They can cycle to the next one or remove it. */
export default function IdeaPrompt() {
  return (
    <Suspense fallback={null}>
      <Prompt />
    </Suspense>
  );
}
