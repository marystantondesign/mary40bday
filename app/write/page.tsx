"use client";

import { useCallback, useState } from "react";
import BackLink from "@/components/BackLink";
import { ShapeRow } from "@/components/Shapes";
import ThankYou from "@/components/ThankYou";
import { IdeasButton, IdeasDrawer } from "@/components/Ideas";
import { useFakeSend } from "@/components/useFakeSend";

export default function WriteIt() {
  const [text, setText] = useState("");
  const [ideasOpen, setIdeasOpen] = useState(false);
  const closeIdeas = useCallback(() => setIdeasOpen(false), []);
  const { status, send } = useFakeSend();

  if (status === "sent") {
    return (
      <main className="page">
        <ThankYou done="write" />
      </main>
    );
  }

  return (
    <main className={ideasOpen ? "page has-drawer" : "page"}>
      <BackLink />
      <div className="flow-head">
        <h1>Write it</h1>
        <ShapeRow />
        <p>Write as much as you like. Every little detail&nbsp;counts.</p>
      </div>

      <div className="stage">
        <label htmlFor="story" className="visually-hidden">Your message for Mary</label>
        <textarea
          id="story"
          className="story"
          placeholder="Dear Mary, I still laugh about the time..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="ideas-row">
          <IdeasButton open={ideasOpen} onToggle={() => setIdeasOpen((o) => !o)} />
        </div>
      </div>

      <div className="actions hide-when-drawer">
        <button type="button" className="btn btn-primary" onClick={send} disabled={!text.trim() || status === "sending"}>
          {status === "sending" ? "Sending..." : "Send it"}
        </button>
      </div>

      <IdeasDrawer open={ideasOpen} onClose={closeIdeas} variant="docked" />
    </main>
  );
}
