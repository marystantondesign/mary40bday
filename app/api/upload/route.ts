import { handleUploadPresigned, type HandleUploadPresignedBody } from "@vercel/blob/client";
import { issueSignedToken } from "@vercel/blob";
import { NextResponse } from "next/server";
import { MAX_BYTES } from "@/lib/files";
import { tooMany, visitorKey } from "@/lib/rateLimit";

const ALLOWED_TYPES = ["audio/*", "video/*"];

/**
 * Hands the phone a short-lived signed link to upload one file straight to storage.
 * Works with Vercel's newer Blob connection (BLOB_STORE_ID, no token needed)
 * and with the older BLOB_READ_WRITE_TOKEN.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: "Storage is not set up yet" }, { status: 503 });
  }
  const body = (await request.json()) as HandleUploadPresignedBody;
  if (body.type === "blob.generate-presigned-url" && tooMany(`up:${visitorKey(request)}`, 30, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many uploads. Please try again later." }, { status: 429 });
  }
  try {
    const result = await handleUploadPresigned({
      body,
      request,
      getSignedToken: async (pathname) => {
        if (!/^incoming\/(say|show)-[a-z0-9]{8,40}\.[a-z0-9]{2,5}$/.test(pathname)) {
          throw new Error("Unexpected file name");
        }
        const token = await issueSignedToken({
          pathname,
          operations: ["put"],
          allowedContentTypes: ALLOWED_TYPES,
          maximumSizeInBytes: MAX_BYTES,
          validUntil: Date.now() + 2 * 60 * 60 * 1000,
        });
        return {
          token,
          urlOptions: { allowedContentTypes: ALLOWED_TYPES, maximumSizeInBytes: MAX_BYTES },
        };
      },
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
