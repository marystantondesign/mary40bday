import { del, get } from "@vercel/blob";
import { BLOB_ACCESS, extFor, type Kind } from "./files";
import { fileStem } from "./names";
import { dropboxReady, saveStream, saveText } from "./dropbox";

export type Submission = {
  kind: Kind;
  /** Uploaded file (voice memo or video), already in Vercel Blob. */
  blobUrl?: string;
  /** Typed story, or the live transcript of a voice memo. */
  text?: string;
  /** Who it is from, as they typed it. */
  from?: string;
};

export type SaveResult = { savedTo: "dropbox" | "blob"; name: string };

/**
 * Puts one story where Mary will find it.
 * Files go phone -> Vercel Blob -> Dropbox. Typed stories go straight to Dropbox.
 * The Blob copy is deleted only after Dropbox has the file, so nothing is lost if Dropbox hiccups.
 * Without Dropbox settings, files simply stay in Vercel Blob.
 */
export async function saveSubmission(s: Submission): Promise<SaveResult> {
  const stem = fileStem(s.from);
  const header = s.from ? `From: ${s.from}\n\n` : "";

  if (s.kind === "write") {
    const name = `${stem}.txt`;
    if (!dropboxReady()) throw new Error("Dropbox is not set up yet");
    await saveText(name, `${header}${(s.text ?? "").trim()}\n`);
    return { savedTo: "dropbox", name };
  }

  if (!s.blobUrl) throw new Error("Missing file");
  const found = await get(s.blobUrl, { access: BLOB_ACCESS, useCache: false });
  if (!found || found.statusCode !== 200) throw new Error("Uploaded file not found");
  const name = `${stem}.${extFor(found.blob.contentType, found.blob.pathname)}`;

  if (!dropboxReady()) return { savedTo: "blob", name: found.blob.pathname };

  await saveStream(name, found.stream);
  if (s.kind === "say" && s.text?.trim()) {
    await saveText(`${stem}_transcript.txt`, `${header}${s.text.trim()}\n`);
  }
  await del(s.blobUrl).catch(() => {});
  return { savedTo: "dropbox", name };
}
