import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { MAX_BYTES } from "@/lib/files";
import { tooMany, visitorKey } from "@/lib/rateLimit";

/** Hands the phone a short-lived permission slip to upload one file straight to storage. */
export async function POST(request: Request): Promise<NextResponse> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: "Storage is not set up yet" }, { status: 503 });
  }
  const body = (await request.json()) as HandleUploadBody;
  if (body.type === "blob.generate-client-token" && tooMany(`up:${visitorKey(request)}`, 30, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many uploads. Please try again later." }, { status: 429 });
  }
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!/^incoming\/(say|show)\.[a-z0-9]{2,5}$/.test(pathname)) throw new Error("Unexpected file name");
        return {
          allowedContentTypes: ["audio/*", "video/*"],
          maximumSizeInBytes: MAX_BYTES,
          addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
