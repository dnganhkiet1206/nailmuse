import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { getCurrentUser } from "@/lib/auth";
import { consentCounts, getOrCreateJoinOffer, updateJoinOffer } from "@/lib/db";
import { readJsonObject } from "@/lib/http";
import { siteUrl } from "@/lib/site";

async function payload(userId: number) {
  const offer = getOrCreateJoinOffer(userId);
  const url = `${siteUrl()}/join/${offer.slug}`;
  const qrDataUrl = await QRCode.toDataURL(url, { width: 320, margin: 2 });
  return { ...offer, url, qrDataUrl, counts: consentCounts(userId) };
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(await payload(user.id));
}

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (user.isGuest) {
    return NextResponse.json(
      { error: "guest_not_allowed", message: "Create your account before collecting client signups." },
      { status: 403 },
    );
  }
  const body = await readJsonObject(req, 4096);
  if (!body) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  updateJoinOffer(user.id, {
    enabled: typeof body.enabled === "boolean" ? body.enabled : undefined,
    discountPercent:
      typeof body.discountPercent === "number" ? body.discountPercent : undefined,
  });
  return NextResponse.json(await payload(user.id));
}
