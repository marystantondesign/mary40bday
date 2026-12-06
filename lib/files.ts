/** Shared between the phone and the server. */

export type Kind = "say" | "show" | "write";

/** Biggest video we accept. Bigger files take too long to copy into Dropbox. */
export const MAX_BYTES = 2 * 1024 * 1024 * 1024;

/** Must match the Vercel Blob store's setting ("private" is recommended). */
export const BLOB_ACCESS: "private" | "public" =
  process.env.NEXT_PUBLIC_BLOB_ACCESS === "public" ? "public" : "private";

const BY_TYPE: Record<string, string> = {
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/aac": "aac",
  "audio/mpeg": "mp3",
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
  "video/3gpp": "3gp",
  "video/x-matroska": "mkv",
};

/** File extension from the media type, falling back to the original file name. */
export function extFor(type: string, name?: string): string {
  const base = (type || "").split(";")[0].trim().toLowerCase();
  if (BY_TYPE[base]) return BY_TYPE[base];
  const fromName = name?.match(/\.([a-z0-9]{2,5})$/i)?.[1];
  if (fromName) return fromName.toLowerCase();
  return base.startsWith("audio/") ? "m4a" : "mp4";
}
