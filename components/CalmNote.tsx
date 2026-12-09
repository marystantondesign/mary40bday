"use client";

import { useEffect, useState } from "react";
import { LockIcon } from "./Icons";

const SHARED_KEY = "mary40-shared";

/** Remember on this phone that they have shared something, so the note only shows the first time. */
export function markShared() {
  try {
    localStorage.setItem(SHARED_KEY, "1");
  } catch {}
}

/** A reassuring line before someone records, films or types. Shown until their first story is sent. */
export default function CalmNote() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      setShow(localStorage.getItem(SHARED_KEY) !== "1");
    } catch {
      setShow(true);
    }
  }, []);
  if (!show) return null;
  return (
    <div className="calm-note hide-when-drawer">
      <LockIcon />
      <p>
        This is just between you and me. No one else will see, hear, or read whatever you share. Don&rsquo;t worry about it
        being&nbsp;perfect.
      </p>
    </div>
  );
}
