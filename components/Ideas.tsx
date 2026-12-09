"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CloseIcon, MicIcon, PencilIcon, SparkIcon, VideoIcon } from "./Icons";

/** The three ways to share, with the names used everywhere on the site. */
export const WAYS = [
  { key: "say", href: "/say", label: "Voice memo", short: "Memo", Icon: MicIcon },
  { key: "show", href: "/show", label: "Video", short: "Video", Icon: VideoIcon },
  { key: "write", href: "/write", label: "Type", short: "Type", Icon: PencilIcon },
] as const;

export const IDEAS = [
  "When you think about laughing really, really hard with me, what memory comes to mind?",
  "What are 10 reasons you keep me in your life?",
  "Name the first five memories of me that come to mind.",
  "Tell me about a time I went above and beyond to make your day, and a time you did that for me.",
  "Name the qualities you admire most in me.",
  "What's the wildest experience we've had together? Tell me the story in great detail.",
  "If there was an emergency or a zombie apocalypse, what role would I immediately take on?",
  "Name any movies, songs, or places that come to mind when you think about me or us.",
  "Tell me about the first time you met me. What did you think?",
  "What's a small, everyday thing I do that you love?",
  "Tell me about a time I was there for you when you needed it. What did it feel like then, and what does it feel like now?",
  "What's something I taught you, on purpose or by accident?",
  "What's an inside joke we share? Explain it like I've forgotten.",
  "What do you think I'll be like at 80?",
  "What advice would you give me for my next 40 years?",
];

/** Every idea's number, in a fresh random order each time a screen opens. */
function shuffled(): number[] {
  const order = IDEAS.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/**
 * The ideas in a random order, reshuffled on every visit. The server sends the plain
 * order and the phone shuffles once it loads, so `ready` says when the shuffle is in.
 */
export function useIdeaOrder() {
  const [order, setOrder] = useState<number[]>(() => IDEAS.map((_, i) => i));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setOrder(shuffled());
    setReady(true);
  }, []);
  return { order, ready };
}

/** The idea that comes after `current` in this visit's shuffled order. */
export function nextIdea(order: number[], current: number): number {
  const at = order.indexOf(current);
  return order[(at + 1) % order.length];
}

const DRAWER_ID = "ideas-drawer";

export function IdeasButton({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="ideas-btn" aria-expanded={open} aria-controls={DRAWER_ID} onClick={onToggle}>
      <SparkIcon />
      Give me some ideas
    </button>
  );
}

/**
 * Bottom drawer of prompts.
 * overlay: slides over the page with a dimmed backdrop (home screen).
 * docked: sits at the bottom of the page so the screen above stays usable (flow screens).
 */
export function IdeasDrawer({
  open,
  onClose,
  variant,
}: {
  open: boolean;
  onClose: () => void;
  variant: "overlay" | "docked";
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const { order } = useIdeaOrder();

  useEffect(() => {
    if (!open) return;
    if (variant === "overlay") closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    if (variant === "overlay") document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, variant, onClose]);

  if (!open) return null;

  const sheet = (
    <section
      id={DRAWER_ID}
      className={`drawer ${variant}`}
      role={variant === "overlay" ? "dialog" : "region"}
      aria-modal={variant === "overlay" ? true : undefined}
      aria-labelledby="ideas-title"
    >
      <div className="drawer-handle" aria-hidden="true" />
      <div className="drawer-head">
        <h2 id="ideas-title">Ideas to get you going</h2>
        <button ref={closeRef} type="button" className="drawer-close" onClick={onClose} aria-label="Close ideas">
          <CloseIcon />
        </button>
      </div>
      <div className="drawer-body">
        <p className="drawer-tip">Tap one you like.</p>
        <ul>
          {order.map((i) => ({ idea: IDEAS[i], i })).map(({ idea, i }) => (
            <li key={idea} className={picked === i ? "picked" : undefined}>
              <button
                type="button"
                className="idea-btn"
                aria-expanded={picked === i}
                onClick={() => setPicked((p) => (p === i ? null : i))}
              >
                {idea}
              </button>
              {picked === i && (
                <div className="idea-ways">
                  <p className="idea-ways-q">Love it. How do you want to share&nbsp;it?</p>
                  <div className="idea-ways-row">
                    {WAYS.map(({ key, href, short, Icon }) => (
                      <Link key={key} href={`${href}?idea=${i}`} className={`way-pill way-${key}`} onClick={onClose}>
                        <Icon size={15} />
                        {short}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
        <p className="drawer-note">Take your time. The longer the&nbsp;better.</p>
      </div>
    </section>
  );

  if (variant === "docked") return sheet;

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />
      {sheet}
    </>
  );
}
