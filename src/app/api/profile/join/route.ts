import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { updateJoinOffer } from "@/lib/db";
import { readJsonObject } from "@/lib/http";
import { joinOfferPayload } from "@/lib/joinOffer";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(await joinOfferPayload(user.id));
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
  const limited = checkRateLimit(`join-offer:${user.id}`, 60, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const body = await readJsonObject(req, 4096);
  if (!body) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const discountPercent =
    typeof body.discountPercent === "number" ? body.discountPercent : undefined;
  if (
    discountPercent !== undefined &&
    discountPercent > 20 &&
    body.confirmMarginRisk !== true
  ) {
    return NextResponse.json(
      {
        error: "margin_confirmation_required",
        message:
          "Discounts over 20% need explicit margin confirmation: you absorb the full discount while techs are paid on the full price.",
      },
      { status: 400 },
    );
  }
  updateJoinOffer(user.id, {
    enabled: typeof body.enabled === "boolean" ? body.enabled : undefined,
    discountPercent,
  });
  return NextResponse.json(await joinOfferPayload(user.id));
}
