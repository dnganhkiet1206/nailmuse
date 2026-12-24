import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { moneyReport, recordOutcome, setAvgTicketCents, undoLastOutcome, type OutcomeKind } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { planHasFeature, planRequiredBody } from "@/lib/plans";

const KINDS: OutcomeKind[] = ["chair_filled", "client_returned", "review_received"];

/** Owner money report: log a real outcome (1 tap) or set average ticket. */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  // Money report is a paid feature; gate the API, not only the screen.
  if (!planHasFeature(user.plan, "money_report")) {
    return NextResponse.json(planRequiredBody("money_report"), { status: 403 });
  }
  const limited = checkRateLimit(`report:${user.id}`, 120, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const body = await readJsonObject(req);
  if (!body) return NextResponse.json({ error: "invalid_request" }, { status: 400 });

  if (body.undo === true) {
    undoLastOutcome(user.id);
    return NextResponse.json({ report: moneyReport(user.id, 30), week: moneyReport(user.id, 7) });
  }
  const kind = getStr(body, "kind", 40) as OutcomeKind;
  if (KINDS.includes(kind)) {
    if (!recordOutcome(user.id, kind)) {
      return NextResponse.json(
        { error: "outcome_daily_cap", message: "Daily outcome limit reached. Log more tomorrow." },
        { status: 429 },
      );
    }
    return NextResponse.json({ report: moneyReport(user.id, 30), week: moneyReport(user.id, 7) });
  }
  const ticket = Number(body.avgTicketDollars);
  if (Number.isFinite(ticket) && ticket >= 0 && ticket <= 10000) {
    setAvgTicketCents(user.id, Math.round(ticket * 100));
    return NextResponse.json({ report: moneyReport(user.id, 30) });
  }
  return NextResponse.json({ error: "invalid_request" }, { status: 400 });
}
