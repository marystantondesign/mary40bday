"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { CakeIcon, ChevronRight, MicIcon, PencilIcon, VideoIcon } from "@/components/Icons";
import { IdeasButton, IdeasDrawer } from "@/components/Ideas";
import { Corners, ShapeRow } from "@/components/Shapes";

const choices = [
  { href: "/say", title: "Voice memo", sub: "Record yourself talking", Icon: MicIcon, cls: "" },
  { href: "/show", title: "Video", sub: "Film or pick a video", Icon: VideoIcon, cls: " choice-show" },
  { href: "/write", title: "Type", sub: "Type it or talk it", Icon: PencilIcon, cls: " choice-write" },
];

export default function Home() {
  const [ideasOpen, setIdeasOpen] = useState(false);
  const closeIdeas = useCallback(() => setIdeasOpen(false), []);

  return (
    <main className="page home">
      <Corners />
      <header className="hero">
        <div className="hero-mark">
          <CakeIcon size={28} />
        </div>
        <span className="eyebrow">Mary turns 40</span>
        <h1>Tell me a story</h1>
        <ShapeRow />
        <div className="lead-group">
          <p className="lead-first">I&rsquo;m collecting stories from the people I love.</p>
          <p className="lead">
            Your participation is the best gift you could give me for this milestone&nbsp;birthday
          </p>
        </div>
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
          <strong className="notes-first">My preference is that you take your time.</strong>
          Longer entries are better than short&nbsp;ones.
        </p>
        <p>
          Share in all 3 ways if you want.
          <br />
          The more the better!
        </p>
      </div>

      <IdeasDrawer open={ideasOpen} onClose={closeIdeas} variant="overlay" />
    </main>
  );
}
