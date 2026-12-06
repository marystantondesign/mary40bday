"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { CakeIcon, ChevronRight, MicIcon, PencilIcon, VideoIcon } from "@/components/Icons";
import { IdeasButton, IdeasDrawer } from "@/components/Ideas";

const choices = [
  { href: "/say", title: "Say it", sub: "Record a voice memo", Icon: MicIcon, cls: "" },
  { href: "/show", title: "Show it", sub: "Film or pick a video", Icon: VideoIcon, cls: " choice-show" },
  { href: "/write", title: "Write it", sub: "Type or talk", Icon: PencilIcon, cls: " choice-write" },
];

export default function Home() {
  const [ideasOpen, setIdeasOpen] = useState(false);
  const closeIdeas = useCallback(() => setIdeasOpen(false), []);

  return (
    <main className="page">
      <header className="hero">
        <div className="hero-mark">
          <CakeIcon size={28} />
        </div>
        <span className="eyebrow">Mary turns 40</span>
        <h1>Tell Mary a story</h1>
        <p className="lead">
          Mary is collecting stories from the people she loves. You are one of them.
        </p>
      </header>

      <div className="home-ideas">
        <IdeasButton open={ideasOpen} onToggle={() => setIdeasOpen((o) => !o)} />
      </div>

      <nav className="choices" aria-label="Ways to share">
        {choices.map(({ href, title, sub, Icon, cls }) => (
          <Link key={href} href={href} className={`choice${cls}`}>
            <span className="choice-icon">
              <Icon />
            </span>
            <span className="choice-text">
              <span className="choice-title">{title}</span>
              <span className="choice-sub">{sub}</span>
            </span>
            <span className="choice-arrow">
              <ChevronRight />
            </span>
          </Link>
        ))}
      </nav>

      <div className="home-notes">
        <p>
          <strong>Mary&rsquo;s preference is that you take your time.</strong>
          <br />
          Longer entries are better than short ones.
        </p>
        <p>Share in all 3 ways if you want. The more the better!</p>
      </div>

      <IdeasDrawer open={ideasOpen} onClose={closeIdeas} variant="overlay" />
    </main>
  );
}
