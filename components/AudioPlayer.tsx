"use client";

import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "./Icons";
import { setAudioSession } from "./audioSession";

export function formatTime(s: number) {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}

/**
 * Plays back a recording. knownSeconds is the length we timed while recording:
 * Chrome's webm recordings often report no duration until they have played through.
 */
export default function AudioPlayer({ blob, knownSeconds }: { blob: Blob; knownSeconds: number }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(knownSeconds);
  // If our play button can't get this phone to play, show the phone's own player instead.
  const [native, setNative] = useState(false);

  useEffect(() => {
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);

  const total = duration > 0 ? duration : knownSeconds;

  function toggle() {
    const a = audioRef.current;
    if (!a) return;
    if (!a.paused) {
      a.pause();
      return;
    }
    setAudioSession("playback");
    if (a.readyState === 0) a.load();
    a.play().catch(() => {
      setPlaying(false);
      setNative(true);
    });
  }

  function seek(e: React.ChangeEvent<HTMLInputElement>) {
    const a = audioRef.current;
    if (!a || !total) return;
    a.currentTime = (Number(e.target.value) / 1000) * total;
  }

  if (native && url) {
    return (
      <div className="player native">
        <audio src={url} controls preload="auto" className="player-native" />
      </div>
    );
  }

  return (
    <div className="player">
      {url && (
        <audio
          ref={audioRef}
          src={url}
          preload="auto"
          onError={() => setNative(true)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            setTime(0);
          }}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDuration(d);
          }}
          onDurationChange={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDuration(d);
          }}
        />
      )}
      <button type="button" className="player-btn" onClick={toggle} aria-label={playing ? "Pause" : "Play your recording"}>
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
      <input
        className="player-bar"
        type="range"
        min={0}
        max={1000}
        value={total ? Math.min(1000, (time / total) * 1000) : 0}
        onChange={seek}
        aria-label="Position in recording"
        style={{ "--pct": `${total ? Math.min(100, (time / total) * 100) : 0}%` } as React.CSSProperties}
      />
      <span className="player-time">{playing || time > 0 ? formatTime(time) : formatTime(total)}</span>
    </div>
  );
}
