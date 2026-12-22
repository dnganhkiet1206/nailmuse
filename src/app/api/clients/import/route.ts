import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createClient, listClients } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { parseClientLines } from "@/lib/clientImport";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized", message: "Please log in." }, { status: 401 });
  }
  const limited = checkRateLimit(`clients-import:${user.id}`, 10, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json({ error: "invalid_request", message: "Invalid request." }, { status: 400 });
  }
  const text = getStr(body, "text", 200_000);
  if (!text.trim()) {
    return NextResponse.json(
      { error: "empty", message: "Paste your client list first." },
      { status: 400 },
    );
  }
  const cycleRaw = Number(body.cycleDays);
  const { clients, skipped } = parseClientLines(
    text,
    new Date().toISOString().slice(0, 10),
    [14, 21, 28].includes(cycleRaw) ? cycleRaw : 21,
  );
  if (clients.length === 0) {
    return NextResponse.json(
      { error: "no_clients", message: "No client names found. One client per line works best." },
      { status: 400 },
    );
  }

  const phoneKey = (phone: string) => phone.replace(/\D/g, "").slice(-10);
  const existing = new Set(
    listClients(user.id).flatMap((c) => [
      `${c.name.toLowerCase()}|${c.lastVisit}`,
      ...(phoneKey(c.phone).length === 10 ? [`phone|${phoneKey(c.phone)}`] : []),
    ]),
  );
  let imported = 0;
  let duplicates = 0;
  for (const client of clients) {
    const key = `${client.name.toLowerCase()}|${client.lastVisit}`;
    const pKey =
      phoneKey(client.phone).length === 10 ? `phone|${phoneKey(client.phone)}` : "";
    if (existing.has(key) || (pKey && existing.has(pKey))) {
      duplicates += 1;
      continue;
    }
    existing.add(key);
    if (pKey) existing.add(pKey);
    createClient(user.id, client);
    imported += 1;
  }
  return NextResponse.json({
    imported,
    duplicates,
    skipped,
    clients: listClients(user.id),
  });
}
