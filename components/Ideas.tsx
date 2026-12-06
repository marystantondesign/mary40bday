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
  "Tell me about a time I made you laugh until it hurt",
  "10 reasons you are an amazing human being",
  "My five favorite memories of us",
  "Three times you went above and beyond to make my day",
  "Top seven qualities I admire most in you",
  "Five craziest things we have seen together",
  "Reasons I would choose you for my zombie apocalypse team",
  "A list of songs that were totally written about us",
];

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
          {IDEAS.map((idea, i) => (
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
