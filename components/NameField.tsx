"use client";

import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "mary40-from";
export const MAX_NAME = 80;

/**
 * Who a story is from. Remembered on this phone, so "Add another?" doesn't ask twice.
 * Call check() before sending: it returns false and points at the box if it's empty.
 */
export function useFromName() {
  const [name, setNameState] = useState("");
  const [missing, setMissing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setNameState(saved);
    } catch {
      // Private browsing can block storage; they just type it again.
    }
  }, []);

  function setName(v: string) {
    const next = v.slice(0, MAX_NAME);
    setNameState(next);
    if (next.trim()) setMissing(false);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {}
  }

  function check(): boolean {
    if (name.trim()) return true;
    setMissing(true);
    inputRef.current?.focus();
    inputRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    return false;
  }

  return { name: name.trim(), value: name, setName, missing, inputRef, check };
}

export type FromName = ReturnType<typeof useFromName>;

export default function NameField({ from }: { from: FromName }) {
  return (
    <div className={from.missing ? "name-field missing" : "name-field"}>
      <label htmlFor="from-name" className="name-label">
        <span className="shape-square" aria-hidden="true" />
        Who&rsquo;s this from?
      </label>
      <input
        id="from-name"
        ref={from.inputRef}
        type="text"
        className="name-input"
        placeholder="Your name"
        autoComplete="name"
        autoCapitalize="words"
        enterKeyHint="done"
        maxLength={MAX_NAME}
        value={from.value}
        onChange={(e) => from.setName(e.target.value)}
        aria-invalid={from.missing}
        aria-describedby={from.missing ? "from-name-hint" : undefined}
      />
      {from.missing && (
        <p id="from-name-hint" className="name-hint" role="alert">
          Please add your name so I know who it&rsquo;s from.
        </p>
      )}
    </div>
  );
}
