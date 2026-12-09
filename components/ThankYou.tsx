"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MicIcon, PencilIcon, RefreshIcon, VideoIcon } from "./Icons";
import { IDEAS } from "./Ideas";
import { Mark } from "./Shapes";
import Confetti from "./Confetti";
import { markShared } from "./CalmNote";

const WAYS = [
  { href: "/say", label: "Voice memo", Icon: MicIcon, cls: "way-say" },
  { href: "/show", label: "Video", Icon: VideoIcon, cls: "way-show" },
  { href: "/write", label: "Type", Icon: PencilIcon, cls: "way-write" },
];

export default function ThankYou({ done: _done }: { done: "say" | "show" | "write" }) {
  // Start on the idea after the one they just used, if they had one.
  const [idea, setIdea] = useState(() => {
    if (typeof window === "undefined") return 0;
    const n = Number(new URLSearchParams(window.location.search).get("idea"));
    return Number.isInteger(n) && IDEAS[n] ? (n + 1) % IDEAS.length : Math.floor(Math.random() * IDEAS.length);
  });

  useEffect(markShared, []);

  return (
    <div className="thanks" role="status">
      <Confetti />
      <div className="thanks-hero">
        <Mark className="thanks-mark" />
        <h1>Thank you!</h1>
        <p className="thanks-line">
          I would love to have 1&nbsp;million stories from you, in 1&nbsp;million different ways. So feel free to keep&nbsp;going!
        </p>
      </div>

      <section className="idea-card thanks-idea" aria-labelledby="another-label">
        <p id="another-label" className="idea-card-label">Got another one?</p>
        <p className="idea-card-text" aria-live="polite">{IDEAS[idea]}</p>
        <button type="button" className="idea-next" onClick={() => setIdea((i) => (i + 1) % IDEAS.length)}>
          <RefreshIcon size={16} />
          Show Next
        </button>
      </section>

      <p className="thanks-share-label">Share it as a</p>
      <div className="thanks-ways">
        {WAYS.map(({ href, label, Icon, cls }) => (
          // A full page load, so the screen starts fresh even when it is the same way they just used.
          <a key={href} href={`${href}?idea=${idea}`} className={`thanks-way ${cls}`}>
            <Icon size={24} />
            {label}
          </a>
        ))}
      </div>
      <Link href="/" className="text-link">
        Back to the start
      </Link>
    </div>
  );
}
