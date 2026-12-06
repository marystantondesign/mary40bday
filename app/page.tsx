import Link from "next/link";
import { ChevronDown, ChevronRight, HeartIcon, MicIcon, PencilIcon, VideoIcon } from "@/components/Icons";

const choices = [
  { href: "/say", title: "Say it", sub: "Record a voice memo", Icon: MicIcon, cls: "" },
  { href: "/show", title: "Show it", sub: "Take or pick a video", Icon: VideoIcon, cls: " choice-show" },
  { href: "/write", title: "Write it", sub: "Type or talk", Icon: PencilIcon, cls: " choice-write" },
];

const ideas = [
  "10 reasons you are an amazing human being",
  "My five favorite memories of us",
  "Three times you went above and beyond to make my day",
  "Top seven qualities I admire most in you",
  "Five craziest things we have seen together",
  "Reasons I would choose you for my zombie apocalypse team",
  "A list of songs that were totally written about us",
];

export default function Home() {
  return (
    <main className="page">
      <header className="hero">
        <div className="hero-mark">
          <HeartIcon size={30} />
        </div>
        <span className="eyebrow">Mary turns 40</span>
        <h1>Tell Mary a story</h1>
        <p className="lead">
          A memory, a thank you, something funny, anything you would say to her at her birthday dinner. Share it
          however feels easiest.
        </p>
      </header>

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

      <details className="ideas">
        <summary>
          Not sure what to say? <ChevronDown />
        </summary>
        <ul>
          {ideas.map((idea) => (
            <li key={idea}>{idea}</li>
          ))}
        </ul>
        <p className="ideas-note">Short and simple is perfect too.</p>
      </details>
    </main>
  );
}
