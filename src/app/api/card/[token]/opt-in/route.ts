import { NextResponse } from "next/server";
import { recordCardOptIn } from "@/lib/db";
import { readJsonObject } from "@/lib/http";
import { LOCATION_COLLECTED, PUSH_CONFIGURED } from "@/lib/loyalty";
import { checkRateLimit, clientIp, rateLimitResponse } from "@/lib/ratelimit";

/**
 * Points-card opt-ins (push reminders / nearby-perk interest). Records
 * consent in the ledger only: push is NOT configured yet (no VAPID /
 * provider, no subscription stored) and location is never collected
 * or tracked. The response says so plainly.
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const limited = checkRateLimit(`card-opt-in:${clientIp(req)}`, 30, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const body = await readJsonObject(req, 4096);
  if (!body) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const push = typeof body.push === "boolean" ? body.push : undefined;
  const locationPerks = typeof body.locationPerks === "boolean" ? body.locationPerks : undefined;
  if (push === undefined && locationPerks === undefined) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const result = recordCardOptIn(token, { push, locationPerks });
  if (!result) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({
    ok: true,
    ...result,
    pushConfigured: PUSH_CONFIGURED,
    locationCollected: LOCATION_COLLECTED,
  });
}
