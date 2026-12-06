"use client";

import { useCallback, useState } from "react";
import { useLeaveWarning } from "@/components/useLeaveWarning";
import BackLink from "@/components/BackLink";
import { ShapeRow } from "@/components/Shapes";
import ThankYou from "@/components/ThankYou";
import AudioPlayer, { formatTime } from "@/components/AudioPlayer";
import ProgressBar from "@/components/ProgressBar";
import RecorderHelp from "@/components/RecorderHelp";
import { MicIcon, StopIcon } from "@/components/Icons";
import { IdeasButton, IdeasDrawer } from "@/components/Ideas";
import { useSend } from "@/components/useSend";
import SendError from "@/components/SendError";
import Honeypot from "@/components/Honeypot";
import IdeaPrompt from "@/components/IdeaPrompt";
import NameField, { useFromName } from "@/components/NameField";
import { useRecorder } from "@/components/useRecorder";
import { useDictation } from "@/components/useDictation";

export default function SayIt() {
  const rec = useRecorder();
  const [ideasOpen, setIdeasOpen] = useState(false);
  const closeIdeas = useCallback(() => setIdeasOpen(false), []);
  const { status, progress, error, send, retry } = useSend();
  const from = useFromName();

  // Live transcript while recording. The recording always comes first:
  // if this phone can't do both at once, the transcript quietly steps aside.
  const [words, setWords] = useState<string[]>([]);
  const addPhrase = useCallback((p: string) => p && setWords((w) => [...w, p]), []);
  const dictation = useDictation(addPhrase, { quiet: true });

  const phase = rec.recording ? "recording" : rec.blob ? "done" : "ready";

  async function startRecording() {
    setWords([]);
    const ok = await rec.start();
    if (ok) dictation.start();
  }

  function stopRecording() {
    dictation.stop();
    rec.stop();
    setIdeasOpen(false);
  }

  function startOver() {
    rec.reset();
    setWords([]);
  }

  // Warn before leaving mid-recording or with a recording not yet sent.
  const unsaved = rec.recording || (!!rec.blob && status !== "sent");
  useLeaveWarning(unsaved);

  if (status === "sent") {
    return (
      <main className="page">
        <ThankYou done="say" />
      </main>
    );
  }

  const showIdeas = ideasOpen && phase !== "done";
  const transcript = words.join(" ");

  return (
    <main className={showIdeas ? "page has-drawer" : "page"}>
      <BackLink />
      <div className="flow-head">
        <h1>Voice memo</h1>
        <ShapeRow />
        <p>Talk to me like I&rsquo;m right there with you. The longer the&nbsp;better.</p>
      </div>
      <IdeaPrompt />

      <div className={`stage center-stage${showIdeas ? " compact" : ""}`}>
        {phase === "ready" && (
          <>
            <button type="button" className="big-round" onClick={startRecording} aria-label="Start recording">
              <MicIcon size={68} />
            </button>
            <p className="stage-label">Tap to record</p>
            {rec.problem ? (
              <RecorderHelp problem={rec.problem} />
            ) : (
              <>
                <p className="stage-hint">Find a quiet spot and hold your phone close so I can hear you&nbsp;clearly.</p>
                <p className="stage-hint small">If your phone asks to use the microphone, tap&nbsp;Allow.</p>
              </>
            )}
            <IdeasButton open={ideasOpen} onToggle={() => setIdeasOpen((o) => !o)} />
          </>
        )}

        {phase === "recording" && (
          <>
            <span className="rec-dot">Recording</span>
            <span className="timer" aria-live="off">{formatTime(rec.seconds)}</span>
            <button type="button" className="big-round stop" onClick={stopRecording} aria-label="Stop recording">
              <StopIcon />
            </button>
            <p className="stage-label">Tap to stop</p>
            {!dictation.problem && (
              <div className="transcript" aria-live="polite">
                <span className="transcript-label">
                  Transcription in progress
                  <span className="dots" aria-hidden="true"><span>.</span><span>.</span><span>.</span></span>
                </span>
                {transcript || dictation.interim ? (
                  <p>
                    {transcript} <span className="interim">{dictation.interim}</span>
                  </p>
                ) : (
                  <p className="placeholder">Your words will show up here as you talk.</p>
                )}
              </div>
            )}
            <IdeasButton open={ideasOpen} onToggle={() => setIdeasOpen((o) => !o)} />
          </>
        )}

        {phase === "done" && rec.blob && (
          <div className="panel listen">
            <p className="stage-label">Have a listen</p>
            <AudioPlayer blob={rec.blob} knownSeconds={rec.seconds} />
            {transcript && <p className="listen-transcript">&ldquo;{transcript}&rdquo;</p>}
          </div>
        )}
      </div>

      {phase === "done" && rec.blob && (
        <div className="actions">
          {status === "sending" ? (
            <ProgressBar value={progress} />
          ) : status === "error" && error ? (
            <>
              <SendError message={error} onRetry={retry} />
              <button type="button" className="btn btn-ghost" onClick={startOver}>
                Record again
              </button>
            </>
          ) : (
            <>
              <NameField from={from} />
              <button type="button" className="btn btn-primary" onClick={() => rec.blob && from.check() && send({ kind: "say", file: rec.blob, text: transcript, from: from.name })}>
                Send it
              </button>
              <button type="button" className="btn btn-ghost" onClick={startOver}>
                Record again
              </button>
            </>
          )}
        </div>
      )}

      <Honeypot />
      <IdeasDrawer open={showIdeas} onClose={closeIdeas} variant="docked" />
    </main>
  );
}
