import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getAvgTicketCents, getLoyaltySettings, updateLoyaltySettings } from "@/lib/db";
import { readJsonObject } from "@/lib/http";
import {
  LOCATION_COLLECTED,
  PUSH_CONFIGURED,
  validateLoyaltySettings,
  type LoyaltySettings,
} from "@/lib/loyalty";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

function payload(userId: number) {
  return {
    settings: getLoyaltySettings(userId),
    // Honest capability state: no VAPID/provider yet, no location taken.
    pushConfigured: PUSH_CONFIGURED,
    locationCollected: LOCATION_COLLECTED,
  };
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(payload(user.id));
}

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const limited = checkRateLimit(`loyalty-settings:${user.id}`, 60, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const body = await readJsonObject(req, 4096);
  if (!body) return NextResponse.json({ error: "invalid_request" }, { status: 400 });

  const input: Partial<LoyaltySettings> & { confirmMarginRisk?: boolean } = {
    confirmMarginRisk: body.confirmMarginRisk === true,
  };
  if (typeof body.enabled === "boolean") input.enabled = body.enabled;
  if (typeof body.pointsPerVisit === "number") input.pointsPerVisit = body.pointsPerVisit;
  if (typeof body.rewardThreshold === "number") input.rewardThreshold = body.rewardThreshold;
  if (typeof body.rewardPerk === "string") input.rewardPerk = body.rewardPerk;
  if (typeof body.doubleUntilHour === "number") input.doubleUntilHour = body.doubleUntilHour;
  if (Array.isArray(body.doubleDays)) {
    input.doubleDays = body.doubleDays.filter(
      (d): d is number => typeof d === "number",
    );
    if (input.doubleDays.length !== body.doubleDays.length) {
      return NextResponse.json(
        { error: "invalid_double_days", message: "Double-points days must be weekdays 0–6." },
        { status: 400 },
      );
    }
  }

  const result = validateLoyaltySettings(
    input,
    getLoyaltySettings(user.id),
    getAvgTicketCents(user.id),
  );
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, message: result.message, marginWarning: result.marginWarning ?? null },
      { status: 400 },
    );
  }
  updateLoyaltySettings(user.id, result.settings);
  return NextResponse.json({ ...payload(user.id), marginWarning: result.marginWarning });
}
