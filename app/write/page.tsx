"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import FlowTop from "@/components/FlowTop";
import ThankYou from "@/components/ThankYou";
import ProgressBar from "@/components/ProgressBar";
import { IdeasButton, IdeasDrawer } from "@/components/Ideas";
import { useSend } from "@/components/useSend";
import { useLeaveWarning } from "@/components/useLeaveWarning";
import SendError from "@/components/SendError";
import Honeypot from "@/components/Honeypot";
import IdeaPrompt from "@/components/IdeaPrompt";
import CalmNote from "@/components/CalmNote";
import NameField, { useFromName } from "@/components/NameField";
import { useDictation } from "@/components/useDictation";
import { MicIcon, StopIcon } from "@/components/Icons";

function join(a: string, b: string) {
  return a && !/\s$/.test(a) ? `${a} ${b}` : a + b;
}

export default function WriteIt() {
  const [text, setText] = useState("");
  const [ideasOpen, setIdeasOpen] = useState(false);
  const closeIdeas = useCallback(() => setIdeasOpen(false), []);
  const { status, progress, error, send, retry } = useSend();
  const from = useFromName();
  useLeaveWarning(!!text.trim() && status !== "sent");
  const addPhrase = useCallback((phrase: string) => {
    if (phrase) setText((t) => join(t, phrase));
  }, []);
  const dictation = useDictation(addPhrase);
  // While talking, the words being heard show right in the box and settle in place after each pause.
  const shown = dictation.listening && dictation.interim ? join(text, dictation.interim) : text;
  const boxRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const box = boxRef.current;
    if (box && dictation.listening) box.scrollTop = box.scrollHeight;
  }, [shown, dictation.listening]);

  if (status === "sent") {
    return (
      <main className="page">
        <ThankYou done="write" />
      </main>
    );
  }

  return (
    <main className={ideasOpen ? "page has-drawer" : "page"}>
      <FlowTop />
      <div className="flow-head">
        <h1>Type it out</h1>
        <p>Write it down, or tap the mic and talk. It types for&nbsp;you.</p>
      </div>
      <IdeaPrompt />
      <CalmNote />

      <div className="stage">
        <label htmlFor="story" className="visually-hidden">Your message for Mary</label>
        <textarea
          id="story"
          className="story"
          placeholder="Dear Mary, I still laugh about the time..."
          value={shown}
          onChange={(e) => {
            if (dictation.listening) dictation.stop();
            setText(e.target.value);
          }}
          ref={boxRef}
        />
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
        {status === "sending" ? (
          <ProgressBar value={progress} />
        ) : status === "error" && error ? (
          <SendError message={error} onRetry={retry} />
        ) : (
          <>
            <NameField from={from} />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                dictation.stop();
                if (from.check()) send({ kind: "write", text, from: from.name });
              }}
              disabled={!text.trim()}
            >
              Send it
            </button>
          </>
        )}
      </div>

      <Honeypot />
      <IdeasDrawer open={ideasOpen} onClose={closeIdeas} variant="docked" />
    </main>
  );
}
