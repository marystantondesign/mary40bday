import { randomBytes } from "crypto";
import { NextResponse } from "next/server";

/**
 * One-time setup: /api/dropbox/connect?password=YOUR_SETUP_PASSWORD
 * Sends Mary to Dropbox to allow access, then back to /api/dropbox/callback.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const setup = process.env.SETUP_PASSWORD;
  if (!setup || url.searchParams.get("password") !== setup) {
    return new NextResponse("Not found", { status: 404 });
  }
  if (!process.env.DROPBOX_APP_KEY) {
    return new NextResponse("Add DROPBOX_APP_KEY and DROPBOX_APP_SECRET in Vercel first.", { status: 400 });
  }
  const state = randomBytes(16).toString("hex");
  const auth = new URL("https://www.dropbox.com/oauth2/authorize");
  auth.search = new URLSearchParams({
    client_id: process.env.DROPBOX_APP_KEY,
    response_type: "code",
    token_access_type: "offline",
    redirect_uri: `${url.origin}/api/dropbox/callback`,
    state,
  }).toString();
  const res = NextResponse.redirect(auth.toString());
  res.cookies.set("dbx_state", state, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 600, path: "/api/dropbox" });
  return res;
}
