"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MicIcon, PencilIcon, VideoIcon } from "./Icons";
import { IdeaCard, IdeaReopen } from "./IdeaCard";
import { IDEAS, useIdeaOrder } from "./Ideas";
import { Mark } from "./Shapes";
import Confetti from "./Confetti";
import { markShared } from "./CalmNote";

const WAYS = [
  { href: "/say", label: "Voice memo", Icon: MicIcon, cls: "way-say" },
  { href: "/show", label: "Video", Icon: VideoIcon, cls: "way-show" },
  { href: "/write", label: "Type", Icon: PencilIcon, cls: "way-write" },
];

export default function ThankYou({ done: _done }: { done: "say" | "show" | "write" }) {
  // A fresh shuffle, leaving out the idea they just used.
  const { order } = useIdeaOrder();
  const [used] = useState(() => {
    if (typeof window === "undefined") return -1;
    const n = Number(new URLSearchParams(window.location.search).get("idea"));
    return Number.isInteger(n) && IDEAS[n] ? n : -1;
  });
  const list = order.filter((i) => i !== used);
  const [pos, setPos] = useState(0);
  const [chosen, setChosen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const idea = list[pos % list.length];
  // Only an idea they chose travels with them.
  const link = (href: string) => (chosen && !hidden ? `${href}?idea=${idea}` : href);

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

      {hidden ? (
        <IdeaReopen onClick={() => setHidden(false)} />
      ) : (
        <IdeaCard
          className="thanks-idea"
          label="Got another one?"
          idea={idea}
          chosen={chosen}
          onNext={() => {
            setPos((n) => n + 1);
            setChosen(false);
          }}
          onToggle={() => setChosen((c) => !c)}
          onHide={() => {
            setHidden(true);
            setChosen(false);
          }}
        />
      )}

      <p className="thanks-share-label">{chosen && !hidden ? "Share it as a" : "Share another story"}</p>
      <div className="thanks-ways">
        {WAYS.map(({ href, label, Icon, cls }) => (
          // A full page load, so the screen starts fresh even when it is the same way they just used.
          <a key={href} href={link(href)} className={`thanks-way ${cls}`}>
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
