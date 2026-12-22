import { NextResponse } from "next/server";
import { getPublishMedia } from "@/lib/db";
import { verifyMediaSignature } from "@/lib/publishing";

/** Signed, expiring photo URL for the provider (Meta) to fetch. No session. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(req.url);
  const exp = url.searchParams.get("exp") ?? "";
  const sig = url.searchParams.get("sig") ?? "";
  if (!verifyMediaSignature(id, exp, sig)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const media = getPublishMedia(id);
  if (!media || media.expiresAt <= new Date().toISOString()) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return new Response(new Uint8Array(media.data), {
    headers: {
      "Content-Type": media.mime,
      "Content-Length": String(media.data.length),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
