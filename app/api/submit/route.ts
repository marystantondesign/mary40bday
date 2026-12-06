import { NextResponse } from "next/server";
import type { Kind } from "@/lib/files";
import { saveSubmission } from "@/lib/saveSubmission";
import { tooMany, visitorKey } from "@/lib/rateLimit";

// Copying a big video into Dropbox can take a while.
export const maxDuration = 300;

const KINDS: Kind[] = ["say", "show", "write"];
const MAX_TEXT = 200_000;

export async function POST(request: Request) {
  let body: { kind?: string; blobUrl?: string; text?: string; from?: string; website?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  // Honeypot: people never see this field, simple bots fill it in. Pretend it worked.
  if (body.website) return NextResponse.json({ ok: true });

  if (tooMany(`submit:${visitorKey(request)}`, 30, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many stories at once. Please try again later." }, { status: 429 });
  }

  const kind = body.kind as Kind;
  if (!KINDS.includes(kind)) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const text = typeof body.text === "string" ? body.text.slice(0, MAX_TEXT) : undefined;
  if (kind === "write" && !text?.trim()) return NextResponse.json({ error: "Empty story" }, { status: 400 });

  const from = typeof body.from === "string" ? body.from.replace(/\s+/g, " ").trim().slice(0, 80) : "";

  let blobUrl: string | undefined;
  if (kind !== "write") {
    try {
      const u = new URL(String(body.blobUrl));
      if (u.protocol !== "https:" || !u.hostname.endsWith(".blob.vercel-storage.com")) throw new Error();
      blobUrl = u.toString();
    } catch {
      return NextResponse.json({ error: "Bad file" }, { status: 400 });
    }
  }

  try {
    const saved = await saveSubmission({ kind, blobUrl, text, from });
    return NextResponse.json({ ok: true, savedTo: saved.savedTo });
  } catch (err) {
    console.error("saveSubmission failed", err);
    return NextResponse.json({ error: "Could not save" }, { status: 502 });
  }
}
