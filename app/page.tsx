"use client";

import Link from "next/link";
import { useState } from "react";
import { MicIcon, PencilIcon, RefreshIcon, VideoIcon } from "@/components/Icons";
import { IDEAS } from "@/components/Ideas";
import { ShapeRow } from "@/components/Shapes";

const WAYS = [
  { href: "/say", title: "Record a voice memo", sub: "Easiest. Just talk.", Icon: MicIcon, cls: "way-say" },
  { href: "/show", title: "Film or upload a video", sub: "Let me see your face.", Icon: VideoIcon, cls: "way-show" },
  { href: "/write", title: "Type it out", sub: "Or talk, and it types for you.", Icon: PencilIcon, cls: "way-write" },
];

/** Red, yellow, blue and black squares, tucked in the top corner. */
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
  // Picking a way to share carries the idea on screen along, so they don't lose it.
  const withIdea = (href: string) => `${href}?idea=${idea}`;

  return (
    <main className="page home">
      <Mark />

      <header className="home-head">
        <div className="home-eyebrow">
          <ShapeRow />
          <span>Mary turns 40</span>
        </div>
        <h1>Tell me a story.</h1>
        <p className="home-sub">I&rsquo;m collecting stories from the people I&nbsp;love.</p>
      </header>

      <blockquote className="home-note">
        <p>
          Your participation is the best gift you could give me for this milestone birthday. Take your time. Longer is
          better than&nbsp;short.
        </p>
        <footer>Mary</footer>
      </blockquote>

      <section className="idea-card" aria-labelledby="idea-label">
        <span className="idea-card-fold" aria-hidden="true" />
        <p id="idea-label" className="idea-card-label">Need a starting point?</p>
        <p className="idea-card-text" aria-live="polite">&ldquo;{IDEAS[idea]}.&rdquo;</p>
        <button type="button" className="idea-card-next" onClick={() => setIdea((i) => (i + 1) % IDEAS.length)}>
          <RefreshIcon />
          <span>Show me another idea</span>
        </button>
      </section>

      <nav className="home-ways" aria-labelledby="ways-label">
        <p id="ways-label" className="home-ways-label">How do you want to share?</p>
        {WAYS.map(({ href, title, sub, Icon, cls }) => (
          <Link key={href} href={withIdea(href)} className={`home-way ${cls}`}>
            <Icon size={28} />
            <span className="home-way-text">
              <span className="home-way-title">{title}</span>
              <span className="home-way-sub">{sub}</span>
            </span>
          </Link>
        ))}
      </nav>

      <p className="home-more">Share in all 3 ways if you want. The more the&nbsp;better!</p>
    </main>
  );
}
