"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* Minimal typing for the Web Speech API, which TypeScript does not ship. */
type SpeechResultEvent = {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
};
type Recognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort?: () => void;
  onresult: ((e: SpeechResultEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function getRecognition(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/**
 * Live speech-to-text. Each finished phrase is passed to onFinal.
 * Browsers stop listening after a pause, so it restarts itself until stopped.
 */
export function useDictation(onFinal: (phrase: string) => void, opts: { quiet?: boolean } = {}) {
  const quiet = !!opts.quiet;
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const recRef = useRef<Recognition | null>(null);
  const wantRef = useRef(false);
  const onFinalRef = useRef(onFinal);
  onFinalRef.current = onFinal;

  const stop = useCallback(() => {
    wantRef.current = false;
    setListening(false);
    setInterim("");
    const rec = recRef.current;
    rec?.stop();
    // stop() keeps the last words; a moment later abort() makes sure the microphone is let go
    // (iPhones can hold on to it, which keeps playback quiet or silent).
    if (rec?.abort) setTimeout(() => rec.abort?.(), 1200);
  }, []);

  const start = useCallback(() => {
    const Rec = getRecognition();
    if (!Rec) {
      setProblem(quiet ? "unsupported" : "Talking to type does not work in this browser. You can tap the microphone on your keyboard instead.");
      return;
    }
    setProblem(null);
    const rec = new Rec();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = navigator.language || "en-US";
    rec.onresult = (e) => {
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) onFinalRef.current(r[0].transcript.trim());
        else live += r[0].transcript;
      }
      setInterim(live);
    };
    rec.onerror = (e) => {
      if (quiet && e.error !== "no-speech" && e.error !== "aborted") {
        wantRef.current = false;
        setListening(false);
        setProblem(e.error);
        return;
      }
      if (e.error === "no-speech" || e.error === "aborted") return;
      wantRef.current = false;
      setListening(false);
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        setProblem(
          "Your phone did not allow the microphone. To fix it, open Settings, then Safari, then Microphone, and choose Allow. Or tap the microphone on your keyboard instead.",
        );
      } else {
        setProblem("Talking to type stopped working. You can tap the microphone on your keyboard instead.");
      }
    };
    rec.onend = () => {
      setInterim("");
      if (wantRef.current) {
        try {
          rec.start();
        } catch {
          wantRef.current = false;
          setListening(false);
        }
      } else {
        setListening(false);
      }
    };
    recRef.current = rec;
    wantRef.current = true;
    try {
      rec.start();
      setListening(true);
    } catch {
      wantRef.current = false;
    }
  }, [quiet]);

  useEffect(() => () => {
    wantRef.current = false;
    recRef.current?.stop();
  }, []);

  return { listening, interim, problem, start, stop };
}
