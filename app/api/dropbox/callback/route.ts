import { NextResponse } from "next/server";

const page = (title: string, body: string) =>
  new NextResponse(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>body{font-family:Georgia,serif;background:#f3e9d2;color:#1d1d1b;max-width:560px;margin:0 auto;padding:32px 22px;line-height:1.5}
code{display:block;word-break:break-all;background:#fbf6ea;border:1px solid #d8ccb0;padding:14px;margin:12px 0;font-size:15px}
h1{font-size:24px;letter-spacing:.08em;text-transform:uppercase}</style></head><body>${body}</body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );

/** Dropbox sends Mary back here; this swaps the one-time code for a long-lived refresh token. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const state = url.searchParams.get("state");
  const cookie = request.headers.get("cookie")?.match(/(?:^|;\s*)dbx_state=([a-f0-9]+)/)?.[1];
  const code = url.searchParams.get("code");
  if (!code || !state || state !== cookie) {
    return page("Try again", "<h1>Let's try that again</h1><p>That link expired. Open the setup link again.</p>");
  }
  const basic = Buffer.from(`${process.env.DROPBOX_APP_KEY}:${process.env.DROPBOX_APP_SECRET}`).toString("base64");
  const res = await fetch("https://api.dropboxapi.com/oauth2/token", {
    method: "POST",
    headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: `${url.origin}/api/dropbox/callback` }),
  });
  if (!res.ok) {
    return page("Something went wrong", `<h1>Something went wrong</h1><p>Dropbox said: ${res.status}. Check the app key and secret in Vercel, then try again.</p>`);
  }
  const data = (await res.json()) as { refresh_token?: string };
  if (!data.refresh_token) return page("Something went wrong", "<h1>Something went wrong</h1><p>Dropbox did not send a refresh token. Try again.</p>");
  return page(
    "Dropbox connected",
    `<h1>Almost done</h1><p>Copy this whole code. In Vercel, add it as an environment variable named <b>DROPBOX_REFRESH_TOKEN</b>, then redeploy.</p><code>${data.refresh_token}</code><p>Keep it private: it lets this site save files into your Dropbox.</p>`,
  );
}
