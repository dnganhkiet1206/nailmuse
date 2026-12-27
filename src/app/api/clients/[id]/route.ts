import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { deleteClient, markClientBooked, markFollowUpSent, markReviewAsked, updateClient } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { isIsoDate, plausibleLocalToday, todayIso } from "@/lib/dates";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized", message: "Please log in." }, { status: 401 });
  }
  const limited = checkRateLimit(`client-edit:${user.id}`, 180, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const { id } = await params;
  const clientId = Number(id);
  if (!Number.isInteger(clientId) || clientId <= 0) {
    return NextResponse.json({ error: "not_found", message: "Client not found." }, { status: 404 });
  }
  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json({ error: "invalid_request", message: "Invalid request." }, { status: 400 });
  }
  if (body.action === "booked") {
    const localToday = plausibleLocalToday(getStr(body, "localDate", 10).trim()) ?? undefined;
    const source =
      body.source === "cancellation" || body.source === "first_visit"
        ? (body.source as "cancellation" | "first_visit")
        : undefined;
    const result = markClientBooked(user.id, clientId, new Date(), localToday, source);
    if (!result) {
      return NextResponse.json({ error: "not_found", message: "Client not found." }, { status: 404 });
    }
    return NextResponse.json({ client: result.client, bucket: result.bucket, recorded: result.recorded });
  }
  if (body.action === "follow-up-sent") {
    const result = markFollowUpSent(user.id, clientId);
    if (!result) {
      return NextResponse.json({ error: "not_found", message: "Client not found." }, { status: 404 });
    }
    return NextResponse.json({ client: result.client, recorded: result.recorded });
  }
  if (body.action === "review-asked") {
    const result = markReviewAsked(user.id, clientId);
    if (!result) {
      return NextResponse.json({ error: "not_found", message: "Client not found." }, { status: 404 });
    }
    return NextResponse.json({ client: result.client, recorded: result.recorded });
  }
  const fields: Parameters<typeof updateClient>[2] = {};
  if (body.action === "contacted") fields.lastContactedAt = new Date().toISOString();
  const lastVisit = getStr(body, "lastVisit", 10).trim();
  if (lastVisit && isIsoDate(lastVisit) && lastVisit <= todayIso()) fields.lastVisit = lastVisit;
  const client = updateClient(user.id, clientId, fields);
  if (!client) {
    return NextResponse.json({ error: "not_found", message: "Client not found." }, { status: 404 });
  }
  return NextResponse.json({ client });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized", message: "Please log in." }, { status: 401 });
  }
  const limited = checkRateLimit(`client-edit:${user.id}`, 180, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);
  const { id } = await params;
  const clientId = Number(id);
  if (!Number.isInteger(clientId) || clientId <= 0 || !deleteClient(user.id, clientId)) {
    return NextResponse.json({ error: "not_found", message: "Client not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
