"use client";

import { useMemo } from "react";

type Piece = { kind: "square" | "triangle" | "dot"; style: React.CSSProperties };

// A small seeded random so the pieces land the same way on the server and the phone.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Squares tumble, triangles drift and pulse, dots burst out from the middle. */
export default function Confetti({ count = 36 }: { count?: number }) {
  const pieces = useMemo<Piece[]>(() => {
    const r = seeded(40);
    return Array.from({ length: count }, (_, i) => {
      const size = [8, 10, 12, 14][Math.floor(r() * 4)];
      const delay = `${(r() * 1.6).toFixed(2)}s`;
      const left = `${Math.round(2 + r() * 94)}%`;
      if (i % 3 === 0) {
        return { kind: "square", style: { left, width: size, height: size, animationDelay: delay, animationDuration: `${(3.2 + r() * 2).toFixed(2)}s`, background: r() < 0.75 ? "var(--red)" : "var(--ink)" } };
      }
      if (i % 3 === 1) {
        return { kind: "triangle", style: { left, borderLeftWidth: size * 0.6, borderRightWidth: size * 0.6, borderBottomWidth: size, animationDelay: delay, animationDuration: `${(4 + r() * 2).toFixed(2)}s` } };
      }
      const angle = r() * Math.PI * 2;
      const dist = 90 + r() * 110;
      return {
        kind: "dot",
        style: {
          width: size,
          height: size,
          marginLeft: -size / 2,
          animationDelay: `${(r() * 0.8).toFixed(2)}s`,
          ["--dx" as string]: `${Math.round(Math.cos(angle) * dist)}px`,
          ["--dy" as string]: `${Math.round(Math.sin(angle) * dist)}px`,
        },
      };
    });
  }, [count]);

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <span key={i} className={`confetti-${p.kind}`} style={p.style} />
      ))}
    </div>
  );
}
