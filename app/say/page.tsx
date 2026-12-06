"use client";

import { useEffect, useState } from "react";
import BackLink from "@/components/BackLink";
import ThankYou from "@/components/ThankYou";
import { MicIcon, StopIcon } from "@/components/Icons";
import { useFakeSend } from "@/components/useFakeSend";

type Phase = "ready" | "recording" | "done";

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

// Placeholder recorder: real MediaRecorder comes in Prompt 2.
export default function SayIt() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [seconds, setSeconds] = useState(0);
  const { status, send, reset } = useFakeSend();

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
        <ThankYou />
      </main>
    );
  }

  return (
    <main className="page">
      <BackLink />
      <div className="flow-head">
        <h1>Say it</h1>
        <p>Talk to Mary like she is right there with you. Take as long as you like.</p>
      </div>

      <div className="stage center-stage">
        {phase === "ready" && (
          <>
            <button type="button" className="big-round" onClick={() => setPhase("recording")} aria-label="Start recording">
              <MicIcon size={68} />
            </button>
            <p className="stage-label">Tap to record</p>
            <p className="stage-hint">Your phone may ask to use the microphone. Tap Allow.</p>
          </>
        )}

        {phase === "recording" && (
          <>
            <span className="rec-dot">Recording</span>
            <span className="timer" aria-live="off">{formatTime(seconds)}</span>
            <button type="button" className="big-round stop" onClick={() => setPhase("done")} aria-label="Stop recording">
              <StopIcon />
            </button>
            <p className="stage-label">Tap to stop</p>
          </>
        )}

        {phase === "done" && (
          <div className="panel" style={{ width: "100%" }}>
            <p className="stage-label" style={{ marginTop: 0 }}>Nice! Have a listen.</p>
            <p className="meta">Your recording ({formatTime(seconds)}) will play here.</p>
          </div>
        )}
      </div>

      {phase === "done" && (
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={send} disabled={status === "sending"}>
            {status === "sending" ? "Sending..." : "Send to Mary"}
          </button>
          <button type="button" className="btn btn-ghost" onClick={startOver} disabled={status === "sending"}>
            Record again
          </button>
        </div>
      )}
    </main>
  );
}
