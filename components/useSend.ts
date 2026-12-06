"use client";

import { useRef, useState } from "react";
import { uploadPresigned } from "@vercel/blob/client";
import { BLOB_ACCESS, MAX_BYTES, extFor, type Kind } from "@/lib/files";

type Payload = { kind: Kind; file?: Blob; fileName?: string; text?: string; from?: string };
export type SendStatus = "idle" | "sending" | "sent" | "error";

/** Share of the bar for the upload itself; the rest is for filing it away. */
const UPLOAD_SHARE = 0.8;

function friendlyError(err: unknown, file?: Blob): string {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return "Your connection dropped. Check your signal or Wi-Fi, then tap Try again.";
  }
  const msg = String((err as Error)?.message ?? "");
  if (/too many/i.test(msg)) return "Lots of stories are arriving right now. Please wait a few minutes, then tap Try again.";
  if (/too large|exceeds|size/i.test(msg) || (file && file.size > MAX_BYTES)) {
    return "That video is too big to send. Please pick a shorter one, under 2 GB.";
  }
  if (/content type|not allowed/i.test(msg)) return "That file type can't be sent. Please pick a video.";
  return "That didn't send. Please tap Try again.";
}

/**
 * Sends a story. Files upload straight from the phone to storage (never through our server),
 * then the server files them away. Keeps what it already uploaded, so Try again picks up where it left off.
 */
export function useSend() {
  const [status, setStatus] = useState<SendStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const last = useRef<Payload | null>(null);
  const uploaded = useRef<{ file: Blob; url: string } | null>(null);

  async function send(p: Payload) {
    last.current = p;
    setStatus("sending");
    setError(null);
    setProgress(0);
    let creep: ReturnType<typeof setInterval> | undefined;
    try {
      if (p.file && p.file.size > MAX_BYTES) throw new Error("too large");
      let blobUrl: string | undefined;
      if (p.file) {
        if (uploaded.current?.file === p.file) {
          blobUrl = uploaded.current.url;
        } else {
          const ext = extFor(p.file.type, p.fileName);
          const res = await uploadPresigned(`incoming/${p.kind}-${randomId()}.${ext}`, p.file, {
            access: BLOB_ACCESS,
            handleUploadUrl: "/api/upload",
            contentType: p.file.type || undefined,
            multipart: p.file.size > 20 * 1024 * 1024,
            onUploadProgress: (e) => setProgress((e.loaded / Math.max(1, e.total)) * UPLOAD_SHARE),
          });
          blobUrl = res.url;
          uploaded.current = { file: p.file, url: res.url };
        }
      }
      // Filing it away (copying into Dropbox) takes a moment we can't measure,
      // so the bar keeps easing forward instead of sitting still.
      setProgress((v) => Math.max(v, p.file ? UPLOAD_SHARE : 0));
      const expectSeconds = p.file ? 1.5 + p.file.size / (12 * 1024 * 1024) : 1;
      const tick = 150;
      const step = 1 - Math.exp(-tick / 1000 / (expectSeconds / 2.5));
      creep = setInterval(() => setProgress((v) => v + (0.97 - v) * step), tick);
      const website = (document.querySelector('input[name="website"]') as HTMLInputElement | null)?.value ?? "";
      const r = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: p.kind, blobUrl, text: p.text, from: p.from, website }),
      });
      if (!r.ok) {
        const data = (await r.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || `HTTP ${r.status}`);
      }
      uploaded.current = null;
      clearInterval(creep);
      setProgress(1);
      // Let the bar reach the end before the thank-you screen.
      await new Promise((r) => setTimeout(r, 500));
      setStatus("sent");
    } catch (err) {
      clearInterval(creep);
      setError(friendlyError(err, p.file));
      setStatus("error");
    }
  }

  function retry() {
    if (last.current) send(last.current);
  }

  return { status, progress, error, send, retry };
}

/** A random lowercase id so every upload gets its own file name. */
function randomId(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
