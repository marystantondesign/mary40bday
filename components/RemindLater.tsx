"use client";

import { useEffect, useState } from "react";
import { LockIcon } from "./Icons";

type Cal = "apple" | "google";
type Choice = { title: string; sub: string; at: Date };

const SITE = "https://mary40bday.vercel.app";
const DETAILS =
  "Mary is collecting stories for her 40th. Find a quiet spot and tell her one: a voice memo, a video, or a few typed lines.\n\n" +
  SITE;

function CalIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17" />
      <path d="M8 3v4M16 3v4" />
      <path d="M12 13v3l2 1" />
    </svg>
  );
}

/** Local time as 20261210T200000, with no time zone, so the calendar reads it as the phone's own time. */
function floating(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;
}

function at(base: Date, addDays: number, hour: number) {
  const d = new Date(base);
  d.setDate(d.getDate() + addDays);
  d.setHours(hour, 0, 0, 0);
  return d;
}

function choices(now: Date): Choice[] {
  const day = (d: Date) => d.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
  const list: Choice[] = [];
  // Tonight at 8, unless it is already late; then tomorrow evening.
  if (now.getHours() < 19) list.push({ title: "Tonight", sub: "8:00 PM", at: at(now, 0, 20) });
  else list.push({ title: "Tomorrow evening", sub: `${day(at(now, 1, 20))}, 8:00 PM`, at: at(now, 1, 20) });
  // The next Saturday morning (a week away if today is Saturday).
  const toSat = ((6 - now.getDay() + 7) % 7) || 7;
  const sat = at(now, toSat, 10);
  list.push({ title: now.getDay() === 0 || now.getDay() === 6 ? "Next weekend" : "This weekend", sub: `${day(sat)}, 10:00 AM`, at: sat });
  return list;
}

function guessCal(): Cal | null {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return "google";
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "apple";
  if (/Macintosh/.test(ua)) return "apple";
  return null;
}

function googleUrl(start: Date) {
  const end = new Date(start.getTime() + 20 * 60 * 1000);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: "Tell Mary a story 💛",
    dates: `${floating(start)}/${floating(end)}`,
    details: DETAILS,
    location: SITE,
  });
  try {
    q.set("ctz", Intl.DateTimeFormat().resolvedOptions().timeZone);
  } catch {}
  return `https://calendar.google.com/calendar/render?${q}`;
}

/** "Not the right moment?" at the bottom of home: puts a reminder in the person's own calendar. */
export default function RemindLater() {
  const [open, setOpen] = useState(false);
  const [cal, setCal] = useState<Cal | null>(null);
  const [list, setList] = useState<Choice[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCal((c) => c ?? guessCal());
    setList(choices(new Date()));
    setDone(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const href = (c: Choice, which: Cal) => (which === "google" ? googleUrl(c.at) : `/api/reminder?at=${floating(c.at)}`);

  return (
    <section className="later" aria-labelledby="later-label">
      <p id="later-label" className="later-label">Not the right moment?</p>
      <p className="later-sub">Totally fine. Come back when you have a quiet&nbsp;minute.</p>
      <button type="button" className="later-btn" onClick={() => setOpen(true)}>
        <span className="later-btn-icon"><CalIcon /></span>
        <span className="later-btn-text">
          <span className="later-btn-title">Remind me later</span>
          <span className="later-btn-sub">Pick a time. Your calendar will nudge you.</span>
        </span>
      </button>

      {open && (
        <div className="sheet-wrap" role="dialog" aria-modal="true" aria-labelledby="remind-title">
          <div className="sheet-dim" onClick={() => setOpen(false)} />
          <div className="sheet">
            <button type="button" className="sheet-close" aria-label="Close" onClick={() => setOpen(false)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
            <p className="sheet-eyebrow">Remind me later</p>
            <h2 id="remind-title" className="sheet-title">{done ? "You\u2019re all set." : "When\u2019s a good time?"}</h2>
            <p className="sheet-sub">
              {done
                ? "Once you save it in your calendar, your phone will remind you, with the link inside."
                : "Pick one and I\u2019ll pop into your calendar, with the link\u00a0inside."}
            </p>

            {cal === null ? (
              <div className="remind-options">
                <p className="sheet-sub">Which calendar do you use?</p>
                <button type="button" className="remind-option" onClick={() => setCal("apple")}>
                  <span className="remind-option-title">Apple Calendar</span>
                </button>
                <button type="button" className="remind-option" onClick={() => setCal("google")}>
                  <span className="remind-option-title">Google Calendar</span>
                </button>
              </div>
            ) : (
              <>
                <div className="remind-options">
                  {list.map((c) => (
                    <a
                      key={c.title}
                      className="remind-option"
                      href={href(c, cal)}
                      target={cal === "google" ? "_blank" : undefined}
                      rel="noopener"
                      onClick={() => setDone(true)}
                    >
                      <span className="remind-option-text">
                        <span className="remind-option-title">{c.title}</span>
                        <span className="remind-option-sub">{c.sub}</span>
                      </span>
                      <CalIcon size={22} />
                    </a>
                  ))}
                </div>
                <button type="button" className="remind-switch" onClick={() => setCal(cal === "apple" ? "google" : "apple")}>
                  {cal === "apple" ? "Use Google Calendar instead" : "Use Apple Calendar instead"}
                </button>
              </>
            )}

            <p className="remind-private">
              <LockIcon size={16} />
              <span>It goes in your own calendar. I won&rsquo;t get your number or email.</span>
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
