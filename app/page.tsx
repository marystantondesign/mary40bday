"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckIcon, CloseIcon, MicIcon, PencilIcon, RefreshIcon, SparkIcon, VideoIcon } from "@/components/Icons";
import { IDEAS } from "@/components/Ideas";
import { ShapeRow } from "@/components/Shapes";

const WAYS = [
  { href: "/say", title: "Record a voice memo", sub: "Easiest. Just talk.", Icon: MicIcon, cls: "way-say" },
  { href: "/show", title: "Film or upload a video", sub: "Let me see your face.", Icon: VideoIcon, cls: "way-show" },
  { href: "/write", title: "Type it out", sub: "Or talk, and it types.", Icon: PencilIcon, cls: "way-write" },
];

/** Red, yellow, blue and black squares. */
function Mark() {
  return (
    <svg className="home-mark" viewBox="0 0 36 36" aria-hidden="true">
      <rect width="18" height="18" fill="#d9442b" />
      <rect x="18" width="18" height="18" fill="#f0b23a" />
      <rect y="18" width="18" height="18" fill="#2f7fb8" />
      <rect x="18" y="18" width="18" height="18" fill="#1d1d1b" />
    </svg>
  );
}

export default function Home() {
  const [idea, setIdea] = useState(0);
  const [chosen, setChosen] = useState(false);
  const [hidden, setHidden] = useState(false);
  // Only an idea they chose travels with them to the next screen.
  const link = (href: string) => (chosen && !hidden ? `${href}?idea=${idea}` : href);

  return (
    <main className="page home">
      <div className="home-top">
        <Mark />
        <span className="home-eyebrow">Mary turns 40</span>
      </div>

      <header className="home-head">
        <h1>Tell me a story.</h1>
        <ShapeRow />
        <p className="home-sub">I&rsquo;m collecting stories from the people I&nbsp;love.</p>
      </header>

      <blockquote className="home-note">
        <p>
          Your participation is the best gift you could give me for this milestone birthday. Tell me as many stories, in
          however many ways. The more the&nbsp;better!
        </p>
        <footer>Mary</footer>
      </blockquote>

      {hidden ? (
        <button type="button" className="idea-reopen" onClick={() => setHidden(false)}>
          <SparkIcon />
          Need a starting point?
        </button>
      ) : (
        <section className={chosen ? "idea-card chosen" : "idea-card"} aria-labelledby="idea-label">
          <p id="idea-label" className="idea-card-label">
            {chosen ? "Your idea" : "Need a starting point?"}
          </p>
          <p className="idea-card-text" aria-live="polite">{IDEAS[idea]}</p>
          <div className="idea-actions">
            <button type="button" className="idea-action" onClick={() => { setHidden(true); setChosen(false); }}>
              <CloseIcon size={20} />
              <span>No thanks</span>
            </button>
            <button
              type="button"
              className="idea-action"
              onClick={() => {
                setIdea((i) => (i + 1) % IDEAS.length);
                setChosen(false);
              }}
            >
              <RefreshIcon size={20} />
              <span>Another</span>
            </button>
            <button
              type="button"
              className={chosen ? "idea-action on" : "idea-action"}
              aria-pressed={chosen}
              onClick={() => setChosen((c) => !c)}
            >
              <CheckIcon size={20} />
              <span>{chosen ? "Chosen" : "Use this"}</span>
            </button>
          </div>
          {chosen && <p className="idea-card-next-step">Now pick how you want to share&nbsp;it.</p>}
        </section>
      )}

      <nav className="home-ways" aria-labelledby="ways-label">
        <p id="ways-label" className="home-ways-label">How do you want to share?</p>
        {WAYS.map(({ href, title, sub, Icon, cls }) => (
          <Link key={href} href={link(href)} className={`home-way ${cls}`}>
            <Icon size={28} />
            <span className="home-way-text">
              <span className="home-way-title">{title}</span>
              <span className="home-way-sub">{sub}</span>
            </span>
          </Link>
        ))}
      </nav>
    </main>
  );
}
