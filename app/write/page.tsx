"use client";

import { useState } from "react";
import BackLink from "@/components/BackLink";
import ThankYou from "@/components/ThankYou";
import { useFakeSend } from "@/components/useFakeSend";

export default function WriteIt() {
  const [text, setText] = useState("");
  const { status, send } = useFakeSend();

  if (status === "sent") {
    return (
      <main className="page">
        <ThankYou done="write" />
      </main>
    );
  }

  return (
    <main className="page">
      <BackLink />
      <div className="flow-head">
        <h1>Write it</h1>
        <p>Write as much as you like. Every little detail counts.</p>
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
      </div>

      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={send} disabled={!text.trim() || status === "sending"}>
          {status === "sending" ? "Sending..." : "Send to Mary"}
        </button>
      </div>
    </main>
  );
}
