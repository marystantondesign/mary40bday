"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import BackLink from "@/components/BackLink";
import { ShapeRow } from "@/components/Shapes";
import ThankYou from "@/components/ThankYou";
import ProgressBar from "@/components/ProgressBar";
import { LibraryIcon, VideoIcon } from "@/components/Icons";
import { IdeasButton, IdeasDrawer } from "@/components/Ideas";
import { useSend } from "@/components/useSend";
import { useLeaveWarning } from "@/components/useLeaveWarning";
import SendError from "@/components/SendError";
import Honeypot from "@/components/Honeypot";
import IdeaPrompt from "@/components/IdeaPrompt";
import NameField, { useFromName } from "@/components/NameField";

function friendlySize(bytes: number) {
  const mb = bytes / (1024 * 1024);
  if (mb < 1) return "less than 1 MB";
  if (mb < 1024) return `${Math.round(mb)} MB`;
  return `${(mb / 1024).toFixed(1)} GB`;
}

// Uses the phone's own camera and photo picker (more reliable than an in-page recorder for long clips).
export default function ShowIt() {
  const cameraRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [ideasOpen, setIdeasOpen] = useState(false);
  const closeIdeas = useCallback(() => setIdeasOpen(false), []);
  const { status, progress, error, send, retry } = useSend();
  const from = useFromName();
  useLeaveWarning(!!file && status !== "sent");

  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setIdeasOpen(false);
    }
    e.target.value = "";
  }

  function clear() {
    setFile(null);
    setUrl(null);
  }

  if (status === "sent") {
    return (
      <main className="page">
        <ThankYou done="show" />
      </main>
    );
  }

  const showIdeas = ideasOpen && !file;

  return (
    <main className={showIdeas ? "page has-drawer" : "page"}>
      <BackLink />
      <div className="flow-head">
        <h1>Video</h1>
        <ShapeRow />
        <p>Film yourself talking to me, or pick a video you already&nbsp;have.</p>
      </div>
      <IdeaPrompt />

      <input ref={cameraRef} type="file" accept="video/*" capture="user" className="visually-hidden" tabIndex={-1} onChange={onPick} />
      <input ref={libraryRef} type="file" accept="video/*" className="visually-hidden" tabIndex={-1} onChange={onPick} />

      {!file ? (
        <div className="stage">
          <div className="pick-grid">
            <button type="button" className="pick" onClick={() => cameraRef.current?.click()}>
              <span className="choice-icon" style={{ background: "var(--red)", color: "#ffffff" }}>
                <VideoIcon />
              </span>
              <span>
                <span className="pick-title">Film a video now</span>
                <span className="pick-sub">Opens your front-facing camera</span>
              </span>
            </button>
            <button type="button" className="pick" onClick={() => libraryRef.current?.click()}>
              <span className="choice-icon" style={{ background: "var(--blue)", color: "#ffffff" }}>
                <LibraryIcon />
              </span>
              <span>
                <span className="pick-title">Choose a video you have</span>
                <span className="pick-sub">From your phone</span>
              </span>
            </button>
          </div>
          <p className="stage-hint hide-when-drawer">Find a quiet spot so I can hear you clearly. Talk as long as you&nbsp;like.</p>
          <div className="ideas-row">
            <IdeasButton open={ideasOpen} onToggle={() => setIdeasOpen((o) => !o)} />
          </div>
        </div>
      ) : (
        <div className="stage">
          <div className="panel">
            {url && <video className="preview-video" src={url} controls playsInline preload="metadata" />}
            <p className="meta">Video size: {friendlySize(file.size)}</p>
            <p className="meta">Longer videos may take a minute to send. Please keep this page&nbsp;open.</p>
          </div>
        </div>
      )}

      {file && (
        <div className="actions">
          {status === "sending" ? (
            <ProgressBar value={progress} />
          ) : status === "error" && error ? (
            <>
              <SendError message={error} onRetry={retry} />
              <button type="button" className="btn btn-ghost" onClick={clear}>
                Choose a different video
              </button>
            </>
          ) : (
            <>
              <NameField from={from} />
              <button type="button" className="btn btn-primary" onClick={() => from.check() && send({ kind: "show", file, fileName: file.name, from: from.name })}>
                Send it
              </button>
              <button type="button" className="btn btn-ghost" onClick={clear}>
                Choose a different video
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
