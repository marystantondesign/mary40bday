"use client";

import { useEffect, useRef, useState } from "react";

/** Upload progress, shown while something is sending. Glides toward the real number instead of jumping. */
export default function ProgressBar({ value, label = "Sending" }: { value: number; label?: string }) {
  const [shown, setShown] = useState(0);
  const target = useRef(value);
  target.current = value;

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      setShown((s) => {
        const gap = target.current - s;
        return Math.abs(gap) < 0.002 ? target.current : s + gap * 0.12;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const pct = Math.round(shown * 100);
  return (
    <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={label}>
      <div className="progress-top">
        <span className="progress-label">{label}</span>
        <span className="progress-pct">{pct}%</span>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${shown * 100}%` }} />
      </div>
      <p className="progress-note">Please keep this page open until it&nbsp;finishes.</p>
    </div>
  );
}
