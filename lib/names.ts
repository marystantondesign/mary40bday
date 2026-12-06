import { randomBytes } from "crypto";

/**
 * File name stem like 2026-12-05T19-02-11_a8f3.
 * Uses STORIES_TIMEZONE (for example America/Chicago) if set, otherwise UTC.
 */
export function fileStem(now = new Date()): string {
  const tz = process.env.STORIES_TIMEZONE || "UTC";
  let parts: Record<string, string>;
  try {
    parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-CA", {
        timeZone: tz,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      })
        .formatToParts(now)
        .map((p) => [p.type, p.value]),
    );
  } catch {
    // Unknown time zone name: fall back to UTC.
    const iso = now.toISOString();
    parts = { year: iso.slice(0, 4), month: iso.slice(5, 7), day: iso.slice(8, 10), hour: iso.slice(11, 13), minute: iso.slice(14, 16), second: iso.slice(17, 19) };
  }
  const stamp = `${parts.year}-${parts.month}-${parts.day}T${parts.hour}-${parts.minute}-${parts.second}`;
  return `${stamp}_${randomBytes(2).toString("hex")}`;
}
