import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { countClients, createClient, listAllClients } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";
import { isIsoDate, plausibleLocalToday, todayIso } from "@/lib/dates";
import { normalizeEmail, normalizeUsPhone } from "@/lib/consent";
import { cycleForService, isCycleDays } from "@/lib/serviceCycles";
import { entitlementsFor } from "@/lib/plans";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized", message: "Please log in." }, { status: 401 });
  }
  const clients = listAllClients(user.id);
  return NextResponse.json({ clients, total: countClients(user.id) });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized", message: "Please log in." }, { status: 401 });
  }
  const limited = checkRateLimit(`clients:${user.id}`, 60, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json({ error: "invalid_request", message: "Invalid request." }, { status: 400 });
  }
  const name = getStr(body, "name", 80).trim();
  const lastVisit = getStr(body, "lastVisit", 10).trim();
  const localToday = plausibleLocalToday(getStr(body, "localDate", 10).trim()) ?? todayIso();
  if (!name || !isIsoDate(lastVisit) || lastVisit > localToday) {
    return NextResponse.json(
      { error: "invalid_client", message: "Add the client's name and last visit date." },
      { status: 400 },
    );
  }
  const rawPhone = getStr(body, "phone", 30).trim();
  const phone = rawPhone ? normalizeUsPhone(rawPhone) : "";
  if (rawPhone && !phone) {
    return NextResponse.json(
      { error: "invalid_phone", message: "Enter a valid US phone number." },
      { status: 400 },
    );
  }
  const rawEmail = getStr(body, "email", 200).trim();
  const email = rawEmail ? normalizeEmail(rawEmail) : "";
  if (rawEmail && !email) {
    return NextResponse.json(
      { error: "invalid_email", message: "Enter a valid email address." },
      { status: 400 },
    );
  }
  if (countClients(user.id) >= entitlementsFor(user.plan).maxClients) {
    return NextResponse.json(
      {
        error: "client_limit_reached",
        upgradeUrl: "/app/settings#plan",
        message: `Your plan holds up to ${entitlementsFor(user.plan).maxClients} clients. Upgrade in Settings → Plan & billing to add more — existing clients stay untouched.`,
      },
      { status: 403 },
    );
  }
  const cycleRaw = Number(body.cycleDays);
  const service = getStr(body, "service", 80).trim();
  // Chủ chọn tay thắng; không chọn/không hợp lệ thì suy theo dịch vụ.
  const cycleDays = isCycleDays(cycleRaw) ? cycleRaw : cycleForService(service, 21);
  let client;
  try {
    client = createClient(user.id, {
    name,
    phone,
    email,
    service,
    lastVisit,
      cycleDays,
    });
  } catch {
    return NextResponse.json(
      { error: "client_limit", message: "Client list is full (10,000). Delete old clients first." },
      { status: 413 },
    );
  }
  return NextResponse.json({ client }, { status: 201 });
}
