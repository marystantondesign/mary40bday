"use client";

import { useCallback, useEffect, useState } from "react";
import BackLink from "@/components/BackLink";
import { ShapeRow } from "@/components/Shapes";
import ThankYou from "@/components/ThankYou";
import { MicIcon, StopIcon } from "@/components/Icons";
import { IdeasButton, IdeasDrawer } from "@/components/Ideas";
import { useFakeSend } from "@/components/useFakeSend";

type Phase = "ready" | "recording" | "done";

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

// Placeholder recorder: real MediaRecorder and live transcript come in Prompt 2.
export default function SayIt() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [seconds, setSeconds] = useState(0);
  const [ideasOpen, setIdeasOpen] = useState(false);
  const closeIdeas = useCallback(() => setIdeasOpen(false), []);
  const { status, send } = useFakeSend();

  useEffect(() => {
    if (phase !== "recording") return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  function startOver() {
    setSeconds(0);
    setPhase("ready");
  }

  if (status === "sent") {
    return (
      <main className="page">
        <ThankYou done="say" />
      </main>
    );
  }

  const showIdeas = ideasOpen && phase !== "done";

  return (
    <main className={showIdeas ? "page has-drawer" : "page"}>
      <BackLink />
      <div className="flow-head">
        <h1>Say it</h1>
        <ShapeRow />
        <p>Talk to me like I&rsquo;m right there with you. The longer the&nbsp;better.</p>
      </div>

      <div className={`stage center-stage${showIdeas ? " compact" : ""}`}>
        {phase === "ready" && (
          <>
            <button type="button" className="big-round" onClick={() => setPhase("recording")} aria-label="Start recording">
              <MicIcon size={68} />
            </button>
            <p className="stage-label">Tap to record</p>
            <p className="stage-hint">Find a quiet spot and hold your phone close so I can hear you&nbsp;clearly.</p>
            <p className="stage-hint small">If your phone asks to use the microphone, tap&nbsp;Allow.</p>
            <IdeasButton open={ideasOpen} onToggle={() => setIdeasOpen((o) => !o)} />
          </>
        )}

        {phase === "recording" && (
          <>
            <span className="rec-dot">Recording</span>
            <span className="timer">{formatTime(seconds)}</span>
            <button type="button" className="big-round stop" onClick={() => setPhase("done")} aria-label="Stop recording">
              <StopIcon />
            </button>
            <p className="stage-label">Tap to stop</p>
            <div className="transcript" aria-live="polite">
              <span className="transcript-label">
                Transcription in progress
                <span className="dots" aria-hidden="true"><span>.</span><span>.</span><span>.</span></span>
              </span>
              <p className="placeholder">Your words will show up here as you talk.</p>
            </div>
            <IdeasButton open={ideasOpen} onToggle={() => setIdeasOpen((o) => !o)} />
          </>
        )}

        {phase === "done" && (
          <div className="panel" style={{ width: "100%" }}>
            <p className="stage-label" style={{ marginTop: 0 }}>Have a listen</p>
            <p className="meta">Your recording ({formatTime(seconds)}) will play here.</p>
          </div>
        )}
      </div>

      {phase === "done" && (
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={send} disabled={status === "sending"}>
            {status === "sending" ? "Sending..." : "Send it"}
          </button>
          <button type="button" className="btn btn-ghost" onClick={startOver} disabled={status === "sending"}>
            Record again
          </button>
        </div>
      )}

      <IdeasDrawer open={showIdeas} onClose={closeIdeas} variant="docked" />
    </main>
  );
}
