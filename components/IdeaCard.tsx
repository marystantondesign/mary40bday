"use client";

import { CheckIcon, CloseIcon, RefreshIcon, SparkIcon } from "./Icons";
import { IDEAS } from "./Ideas";

/**
 * The one idea card used everywhere: Show Next, Use this, and an X to hide it.
 * Home says "Need a starting point?", the thank-you screen says "Got another one?",
 * and once chosen it says "Your idea".
 */
export function IdeaCard({
  label,
  idea,
  chosen,
  ready = true,
  onNext,
  onToggle,
  onHide,
  className = "",
  nextStep = true,
}: {
  label: string;
  idea: number;
  chosen: boolean;
  ready?: boolean;
  onNext: () => void;
  onToggle: () => void;
  onHide: () => void;
  className?: string;
  /** Show "Now pick how you want to share it." once chosen (not on the sharing screens, where they already picked). */
  nextStep?: boolean;
}) {
  return (
    <section className={`idea-card${chosen ? " chosen" : ""} ${className}`} aria-label={chosen ? "Your idea" : label}>
      <button type="button" className="idea-close" aria-label="Hide this idea" onClick={onHide}>
        <CloseIcon size={16} />
      </button>
      <p className="idea-card-label">{chosen ? "Your idea" : label}</p>
      <p className="idea-card-text" aria-live="polite" style={ready ? undefined : { visibility: "hidden" }}>
        {IDEAS[idea]}
      </p>
      <div className="idea-actions">
        <button type="button" className="idea-action" onClick={onNext}>
          <RefreshIcon size={16} />
          <span>Show Next</span>
        </button>
        <button type="button" className={chosen ? "idea-action on" : "idea-action"} aria-pressed={chosen} onClick={onToggle}>
          <CheckIcon size={16} />
          <span>{chosen ? "Chosen" : "Use this"}</span>
        </button>
      </div>
      {chosen && nextStep && <p className="idea-card-next-step">Now pick how you want to share&nbsp;it.</p>}
    </section>
  );
}

/** What is left after the X: a small link to bring an idea back. */
export function IdeaReopen({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="idea-reopen" onClick={onClick}>
      <SparkIcon />
      Need a starting point?
    </button>
  );
}
