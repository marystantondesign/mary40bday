import { NextResponse } from "next/server";
import { countStories, dropboxReady } from "@/lib/dropbox";

export const dynamic = "force-dynamic";

// Remember the count for a few minutes so the home page does not ask Dropbox on every visit.
let cached: { count: number; at: number } | null = null;
const FRESH_MS = 5 * 60 * 1000;

export async function GET() {
  if (!dropboxReady()) return NextResponse.json({ count: null });
  try {
    if (!cached || Date.now() - cached.at > FRESH_MS) cached = { count: await countStories(), at: Date.now() };
    return NextResponse.json(
      { count: cached.count },
      { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } },
    );
  } catch (err) {
    console.error("story count failed", err);
    return NextResponse.json({ count: null });
  }
}
