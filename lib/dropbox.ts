/**
 * Saves files into Dropbox using a long-lived refresh token.
 * Setup: DROPBOX_APP_KEY, DROPBOX_APP_SECRET, DROPBOX_REFRESH_TOKEN.
 * The app uses "App folder" access, so it can only reach Dropbox/Apps/<app name>,
 * and files go straight into that folder. DROPBOX_FOLDER (optional) adds a subfolder.
 */

const CHUNK = 8 * 1024 * 1024;

export function dropboxReady(): boolean {
  return !!(process.env.DROPBOX_APP_KEY && process.env.DROPBOX_APP_SECRET && process.env.DROPBOX_REFRESH_TOKEN);
}

export function dropboxPath(fileName: string): string {
  const folder = (process.env.DROPBOX_FOLDER || "").replace(/^\/+|\/+$/g, "");
  return folder ? `/${folder}/${fileName}` : `/${fileName}`;
}

let cached: { token: string; until: number } | null = null;

async function accessToken(): Promise<string> {
  if (cached && Date.now() < cached.until) return cached.token;
  const basic = Buffer.from(`${process.env.DROPBOX_APP_KEY}:${process.env.DROPBOX_APP_SECRET}`).toString("base64");
  const res = await fetch("https://api.dropboxapi.com/oauth2/token", {
    method: "POST",
    headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: process.env.DROPBOX_REFRESH_TOKEN ?? "" }),
  });
  if (!res.ok) throw new Error(`Dropbox sign-in failed (${res.status}): ${await res.text()}`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: data.access_token, until: Date.now() + (data.expires_in - 300) * 1000 };
  return data.access_token;
}

/** Dropbox-API-Arg must be plain ASCII, so escape anything else. */
function apiArg(value: unknown): string {
  return JSON.stringify(value).replace(/[\u007f-￿]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);
}

async function content(endpoint: string, arg: unknown, body: Uint8Array | string): Promise<unknown> {
  const token = await accessToken();
  const bytes = typeof body === "string" ? new TextEncoder().encode(body) : body;
  const res = await fetch(`https://content.dropboxapi.com/2/${endpoint}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Dropbox-API-Arg": apiArg(arg),
      "Content-Type": "application/octet-stream",
    },
    body: bytes as BodyInit,
  });
  if (!res.ok) throw new Error(`Dropbox ${endpoint} failed (${res.status}): ${await res.text()}`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

const commitFor = (path: string) => ({ path, mode: "add", autorename: true, mute: false });

/** Small files in one request. */
export async function saveText(fileName: string, text: string): Promise<void> {
  await content("files/upload", commitFor(dropboxPath(fileName)), text);
}

/** Any size: streams the file into Dropbox in 8 MB pieces. */
export async function saveStream(fileName: string, stream: ReadableStream<Uint8Array>): Promise<void> {
  const path = dropboxPath(fileName);
  const reader = stream.getReader();
  let pending: Uint8Array[] = [];
  let pendingSize = 0;
  let sessionId: string | null = null;
  let offset = 0;

  const take = (): Uint8Array => {
    const out = new Uint8Array(pendingSize);
    let at = 0;
    for (const p of pending) {
      out.set(p, at);
      at += p.length;
    }
    pending = [];
    pendingSize = 0;
    return out;
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (value) {
      pending.push(value);
      pendingSize += value.length;
    }
    if (done) break;
    if (pendingSize >= CHUNK) {
      const piece = take();
      if (!sessionId) {
        const started = (await content("files/upload_session/start", { close: false }, piece)) as { session_id: string };
        sessionId = started.session_id;
      } else {
        await content("files/upload_session/append_v2", { cursor: { session_id: sessionId, offset }, close: false }, piece);
      }
      offset += piece.length;
    }
  }

  const last = take();
  if (!sessionId) {
    await content("files/upload", commitFor(path), last);
  } else {
    await content("files/upload_session/finish", { cursor: { session_id: sessionId, offset }, commit: commitFor(path) }, last);
  }
}

async function rpc(endpoint: string, body: unknown): Promise<unknown> {
  const token = await accessToken();
  const res = await fetch(`https://api.dropboxapi.com/2/${endpoint}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Dropbox ${endpoint} failed (${res.status}): ${await res.text()}`);
  return res.json();
}

type ListResult = { entries: { ".tag": string }[]; cursor: string; has_more: boolean };

/** How many files are in the stories folder. */
export async function countStories(): Promise<number> {
  const folder = (process.env.DROPBOX_FOLDER || "").replace(/^\/+|\/+$/g, "");
  let page = (await rpc("files/list_folder", { path: folder ? `/${folder}` : "", limit: 2000 })) as ListResult;
  let count = page.entries.filter((e) => e[".tag"] === "file").length;
  while (page.has_more) {
    page = (await rpc("files/list_folder/continue", { cursor: page.cursor })) as ListResult;
    count += page.entries.filter((e) => e[".tag"] === "file").length;
  }
  return count;
}
