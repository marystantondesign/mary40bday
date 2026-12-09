"use client";

import { useEffect, useState } from "react";

/** A small "23 stories so far" line. Shows nothing until there is at least one story. */
export default function StoryCount() {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    fetch("/api/count")
      .then((r) => r.json())
      .then((d: { count: number | null }) => setCount(d.count))
      .catch(() => {});
  }, []);
  if (!count) return null;
  return (
    <p className="story-count">
      <span aria-hidden="true" />
      {count} {count === 1 ? "story" : "stories"} so far
    </p>
  );
}
