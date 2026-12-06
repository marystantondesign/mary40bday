"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { setAudioSession } from "./audioSession";

export type RecorderProblem = "denied" | "no-mic" | "unsupported" | "in-app" | "failed";

/** Best audio format this browser can record: mp4 on iPhones, webm on Android and desktop Chrome. */
function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined" || !MediaRecorder.isTypeSupported) return undefined;
  const options = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
  return options.find((t) => MediaRecorder.isTypeSupported(t));
}

/** Instagram, Facebook and similar in-app browsers often block the microphone. */
export function isInAppBrowser() {
  if (typeof navigator === "undefined") return false;
  return /Instagram|FBAN|FBAV|FB_IAB|Line\/|Snapchat|TikTok|LinkedInApp/i.test(navigator.userAgent);
}

type WakeLockSentinelLike = { release: () => Promise<void> };

/** Records a voice memo with MediaRecorder and keeps the screen awake while it runs. */
export function useRecorder() {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [problem, setProblem] = useState<RecorderProblem | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const wakeRef = useRef<WakeLockSentinelLike | null>(null);
  const startedAtRef = useRef(0);

  const releaseWake = () => {
    wakeRef.current?.release().catch(() => {});
    wakeRef.current = null;
  };
  const requestWake = async () => {
    try {
      const wl = (navigator as unknown as { wakeLock?: { request: (t: "screen") => Promise<WakeLockSentinelLike> } }).wakeLock;
      if (wl) wakeRef.current = await wl.request("screen");
    } catch {
      /* not supported or not allowed: recording still works */
    }
  };

  const stopTracks = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const start = useCallback(async (): Promise<boolean> => {
    setProblem(null);
    setBlob(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setProblem(isInAppBrowser() ? "in-app" : "unsupported");
      return false;
    }
    setAudioSession("play-and-record");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch (err) {
      const name = (err as DOMException)?.name;
      if (name === "NotAllowedError" || name === "SecurityError") setProblem(isInAppBrowser() ? "in-app" : "denied");
      else if (name === "NotFoundError" || name === "OverconstrainedError") setProblem("no-mic");
      else setProblem("failed");
      setAudioSession("auto");
      return false;
    }
    streamRef.current = stream;
    const mimeType = pickMimeType();
    let rec: MediaRecorder;
    try {
      rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    } catch {
      stopTracks();
      setProblem("unsupported");
      return false;
    }
    chunksRef.current = [];
    rec.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
    };
    rec.onstop = () => {
      const type = rec.mimeType || mimeType || "audio/webm";
      setBlob(new Blob(chunksRef.current, { type }));
      setRecording(false);
      stopTracks();
      releaseWake();
      // Microphone is off: let the recording play out of the speaker.
      setAudioSession("playback");
    };
    // Small timeslices so nothing is lost if the phone interrupts the recording.
    // Not on iPhones (mp4): sliced mp4 recordings can refuse to play back there.
    const isMp4 = (rec.mimeType || mimeType || "").includes("mp4");
    if (isMp4) rec.start();
    else rec.start(1000);
    recRef.current = rec;
    startedAtRef.current = Date.now();
    setSeconds(0);
    setRecording(true);
    requestWake();
    return true;
  }, []);

  const stop = useCallback(() => {
    const rec = recRef.current;
    if (rec && rec.state !== "inactive") rec.stop();
  }, []);

  const reset = useCallback(() => {
    setBlob(null);
    setSeconds(0);
    setProblem(null);
  }, []);

  // Timer from the real start time, so it stays right if the tab was briefly in the background.
  useEffect(() => {
    if (!recording) return;
    const id = setInterval(() => setSeconds(Math.floor((Date.now() - startedAtRef.current) / 1000)), 250);
    return () => clearInterval(id);
  }, [recording]);

  // The screen lock is dropped when the page is hidden; ask again when it comes back.
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "visible" && recording && !wakeRef.current) requestWake();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [recording]);

  useEffect(
    () => () => {
      const rec = recRef.current;
      if (rec && rec.state !== "inactive") rec.stop();
      stopTracks();
      releaseWake();
    },
    [],
  );

  return { recording, seconds, blob, problem, start, stop, reset };
}
