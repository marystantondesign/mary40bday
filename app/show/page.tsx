"use client";

import { useEffect, useRef, useState } from "react";
import BackLink from "@/components/BackLink";
import ThankYou from "@/components/ThankYou";
import { VideoIcon } from "@/components/Icons";
import { useFakeSend } from "@/components/useFakeSend";

function friendlySize(bytes: number) {
  const mb = bytes / (1024 * 1024);
  if (mb < 1) return "less than 1 MB";
  if (mb < 1024) return `${Math.round(mb)} MB`;
  return `${(mb / 1024).toFixed(1)} GB`;
}

export default function ShowIt() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const { status, send, reset } = useFakeSend();

  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  function pick() {
    inputRef.current?.click();
  }

  function clear() {
    setFile(null);
    setUrl(null);
    if (inputRef.current) inputRef.current.value = "";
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
        <h1>Show it</h1>
        <p>Film something new or pick a video you already have.</p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        className="visually-hidden"
        tabIndex={-1}
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />

      <div className={file ? "stage" : "stage center-stage"}>
        {!file ? (
          <>
            <button type="button" className="big-round" onClick={pick} aria-label="Take or choose a video">
              <VideoIcon size={68} />
            </button>
            <p className="stage-label">Tap to add a video</p>
            <p className="stage-hint">You can record one now or choose from your photos.</p>
          </>
        ) : (
          <div className="panel">
            {url && <video className="preview-video" src={url} controls playsInline preload="metadata" />}
            <p className="meta">Video size: {friendlySize(file.size)}</p>
            <p className="meta">Longer videos may take a minute to send. Please keep this page open.</p>
          </div>
        )}
      </div>

      {file && (
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={send} disabled={status === "sending"}>
            {status === "sending" ? "Sending..." : "Send to Mary"}
          </button>
          <button type="button" className="btn btn-ghost" onClick={pick} disabled={status === "sending"}>
            Choose a different video
          </button>
        </div>
      )}
    </main>
  );
}
