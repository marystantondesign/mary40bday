"use client";

import { useCallback, useState } from "react";
import BackLink from "@/components/BackLink";
import { ShapeRow } from "@/components/Shapes";
import ThankYou from "@/components/ThankYou";
import { IdeasButton, IdeasDrawer } from "@/components/Ideas";
import { useFakeSend } from "@/components/useFakeSend";
import { useDictation } from "@/components/useDictation";
import { MicIcon, StopIcon } from "@/components/Icons";

export default function WriteIt() {
  const [text, setText] = useState("");
  const [ideasOpen, setIdeasOpen] = useState(false);
  const closeIdeas = useCallback(() => setIdeasOpen(false), []);
  const { status, send } = useFakeSend();
  const addPhrase = useCallback((phrase: string) => {
    if (phrase) setText((t) => (t && !/\s$/.test(t) ? `${t} ${phrase}` : t + phrase));
  }, []);
  const dictation = useDictation(addPhrase);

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
        {dictation.listening && dictation.interim && (
          <p className="dictation-live" aria-live="polite">{dictation.interim}</p>
        )}
        <button
          type="button"
          className={dictation.listening ? "talk-btn listening" : "talk-btn"}
          aria-pressed={dictation.listening}
          onClick={dictation.listening ? dictation.stop : dictation.start}
        >
          {dictation.listening ? <StopIcon size={20} /> : <MicIcon size={22} />}
          {dictation.listening ? "Listening. Tap to stop" : "Tap to talk instead"}
        </button>
        {dictation.problem && <p className="dictation-problem" role="status">{dictation.problem}</p>}
        <div className="ideas-row">
          <IdeasButton open={ideasOpen} onToggle={() => setIdeasOpen((o) => !o)} />
        </div>
      </div>

      <div className="actions hide-when-drawer">
        <button type="button" className="btn btn-primary" onClick={() => { dictation.stop(); send(); }} disabled={!text.trim() || status === "sending"}>
          {status === "sending" ? "Sending..." : "Send it"}
        </button>
      </div>

      <IdeasDrawer open={ideasOpen} onClose={closeIdeas} variant="docked" />
    </main>
  );
}
