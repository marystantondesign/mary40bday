"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckIcon, CloseIcon, MicIcon, PencilIcon, RefreshIcon, SparkIcon, VideoIcon } from "@/components/Icons";
import { IDEAS, useIdeaOrder } from "@/components/Ideas";
import { Mark, Ticker } from "@/components/Shapes";
import StoryCount from "@/components/StoryCount";

const WAYS = [
  { href: "/say", title: "Record a voice memo", sub: "Just talk to me.", Icon: MicIcon, cls: "way-say" },
  { href: "/show", title: "Film a video", sub: "Let me see your face.", Icon: VideoIcon, cls: "way-show" },
  { href: "/write", title: "Type it out", sub: "Or do voice to text.", Icon: PencilIcon, cls: "way-write" },
];

export default function Home() {
  // A fresh shuffle of the ideas on every visit; `pos` walks through it.
  const { order, ready } = useIdeaOrder();
  const [pos, setPos] = useState(0);
  const idea = order[pos % order.length];
  const [chosen, setChosen] = useState(false);
  const [hidden, setHidden] = useState(false);
  // Only an idea they chose travels with them to the next screen.
  const link = (href: string) => (chosen && !hidden ? `${href}?idea=${idea}` : href);

  return (
    <main className="page home">
      <div className="home-top">
        <Mark />
        <div className="home-title">
          <span className="home-eyebrow">Mary turns 40</span>
          <StoryCount />
        </div>
        <Mark />
      </div>
      <Ticker />

      <header className="home-head">
        <h1>Tell me a story.</h1>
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
          <button
            type="button"
            className="idea-close"
            aria-label="Hide this idea"
            onClick={() => {
              setHidden(true);
              setChosen(false);
            }}
          >
            <CloseIcon size={20} />
          </button>
          <p id="idea-label" className="idea-card-label">
            {chosen ? "Your idea" : "Need a starting point?"}
          </p>
          <p className="idea-card-text" aria-live="polite" style={ready ? undefined : { visibility: "hidden" }}>
            {IDEAS[idea]}
          </p>
          <div className="idea-actions">
            <button
              type="button"
              className="idea-action"
              onClick={() => {
                setPos((n) => n + 1);
                setChosen(false);
              }}
            >
              <RefreshIcon size={20} />
              <span>Show Next</span>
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
