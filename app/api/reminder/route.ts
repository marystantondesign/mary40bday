// A calendar file for "Remind me later". The phone opens it and offers to add the event to its own calendar.
// The time is "floating" (no time zone), so the phone reads it as its own local time.
// Nothing about the person is collected or stored.

export const dynamic = "force-dynamic";

const AT = /^\d{8}T\d{6}$/;

function plusMinutes(at: string, minutes: number) {
  const d = new Date(
    Date.UTC(+at.slice(0, 4), +at.slice(4, 6) - 1, +at.slice(6, 8), +at.slice(9, 11), +at.slice(11, 13) + minutes, +at.slice(13, 15)),
  );
  return d.toISOString().replace(/[-:]/g, "").slice(0, 15);
}

function escapeText(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const at = url.searchParams.get("at") ?? "";
  if (!AT.test(at)) return new Response("Bad time", { status: 400 });

  const site = url.origin;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const details =
    "Mary is collecting stories for her 40th. Find a quiet spot and tell her one: a voice memo, a video, or a few typed lines.\n\n" +
    site;

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Tell Mary a story//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${at}-${Math.random().toString(36).slice(2, 10)}@mary40bday`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${at}`,
    `DTEND:${plusMinutes(at, 20)}`,
    `SUMMARY:${escapeText("Tell Mary a story 💛")}`,
    `DESCRIPTION:${escapeText(details)}`,
    `URL:${site}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText("Tell Mary a story")}`,
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="tell-mary-a-story.ics"',
      "Cache-Control": "no-store",
    },
  });
}
