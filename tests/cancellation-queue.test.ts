import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import {
  buildCancellationOfferText,
  cancellationQueue,
  queueServiceMatch,
  type QueueClient,
} from "../src/lib/cancellationQueue.ts";

const NOW = new Date("2026-12-24T12:00:00");
function daysAgo(n: number): string {
  return new Date(NOW.getTime() - n * 86400000).toISOString().slice(0, 10);
}

let nextId = 1;
function client(overrides: Partial<QueueClient>): QueueClient {
  return {
    id: nextId++,
    name: "Mia",
    phone: "3125550142",
    email: "mia@example.com",
    service: "gel fill",
    lastVisit: daysAgo(25),
    cycleDays: 21, // dueDays = -4 (overdue, warm)
    lastContactedAt: "",
    consentSms: "confirmed",
    consentEmail: "confirmed",
    ...overrides,
  };
}

test("queue only holds consented, reachable, not-recently-contacted, due clients", () => {
  const ok = client({ name: "Ok" });
  const noConsent = client({ name: "NoConsent", consentSms: "unknown" });
  const optedOut = client({ name: "OptedOut", consentSms: "opted_out" });
  const noPhone = client({ name: "NoPhone", phone: "" });
  const contacted = client({
    name: "Contacted",
    lastContactedAt: new Date(NOW.getTime() - 2 * 86400000).toISOString(),
  });
  const notDue = client({ name: "NotDue", lastVisit: daysAgo(5) });
  const emailOnly = client({ name: "EmailOnly", consentSms: "unknown", consentEmail: "confirmed" });

  const sms = cancellationQueue(
    [ok, noConsent, optedOut, noPhone, contacted, notDue, emailOnly],
    "sms",
    "gel fill",
    NOW,
  );
  assert.deepEqual(sms.map((q) => q.client.name), ["Ok"]);

  // SMS consent never implies email consent and vice versa.
  const email = cancellationQueue([ok, emailOnly], "email", "gel fill", NOW);
  assert.deepEqual(email.map((q) => q.client.name).sort(), ["EmailOnly", "Ok"]);

  // Owner-skipped clients never reappear in the same session.
  const skipped = cancellationQueue([ok], "sms", "gel fill", NOW, new Set([ok.id]));
  assert.equal(skipped.length, 0);
});

test("ranking: service match first, warm overdue before long-gone, capped at five", () => {
  const dipDue = client({ name: "DipDue", service: "dip powder", lastVisit: daysAgo(21) }); // dueDays 0
  const gelOverdue = client({ name: "GelOverdue", lastVisit: daysAgo(35) }); // dueDays -14
  const gelDue = client({ name: "GelDue", lastVisit: daysAgo(21) }); // dueDays 0
  const gelLongGone = client({ name: "GelLongGone", lastVisit: daysAgo(120) }); // dueDays -99
  const gelGone60 = client({ name: "GelGone60", lastVisit: daysAgo(81) }); // dueDays -60

  const queue = cancellationQueue(
    [dipDue, gelDue, gelLongGone, gelGone60, gelOverdue],
    "sms",
    "gel fill",
    NOW,
  );
  assert.deepEqual(
    queue.map((q) => q.client.name),
    ["GelOverdue", "GelDue", "GelGone60", "GelLongGone", "DipDue"],
  );
  assert.equal(queue[0].serviceMatch, true);
  assert.equal(queue[4].serviceMatch, false);

  const many = Array.from({ length: 9 }, (_, i) =>
    client({ name: `C${i}`, lastVisit: daysAgo(21 + i) }),
  );
  assert.equal(cancellationQueue(many, "sms", "", NOW).length, 5);
});

test("service match is word-based and accent-insensitive, blank never matches", () => {
  assert.equal(queueServiceMatch("Gel-X fill", "gel fill"), true);
  assert.equal(queueServiceMatch("sơn gel", "gel"), true);
  assert.equal(queueServiceMatch("dip powder", "gel fill"), false);
  assert.equal(queueServiceMatch("gel fill", ""), false);
  assert.equal(queueServiceMatch("", "gel fill"), false);
});

test("offer text: one real chair, owner facts only, no discount or prepay", () => {
  const full = buildCancellationOfferText({
    salon: "Luxe Nails",
    clientName: "Mia Tran",
    slot: "today at 2pm",
    slotService: "gel fill",
    bookingLink: "https://book.example.com/luxe",
  });
  assert.ok(full.includes("Hi Mia!"), full);
  assert.ok(full.includes("today at 2pm"), full);
  assert.ok(full.includes("gel fill"), full);
  assert.ok(full.endsWith("Reply STOP to opt out."), full);
  assert.ok(
    !/deposit|prepay|gift card|membership|discount|% off|only \d+ (?:spots|chairs) left/i.test(full),
    full,
  );

  const blank = buildCancellationOfferText({ salon: "", clientName: "" });
  assert.ok(blank.includes("our salon"), blank);
  assert.ok(!/\$\d|\d\s*(am|pm)|gel|dip|acrylic/i.test(blank), blank);

  const email = buildCancellationOfferText({
    salon: "Luxe Nails",
    clientName: "Mia",
    slot: "tomorrow 10am",
    channel: "email",
  });
  assert.ok(email.includes("unsubscribe"), email);
  assert.ok(!email.includes("STOP"), email);
});

test("cancellation booked tap records its own money source without double counting", async () => {
  process.env.NM_DB_PATH = path.join(
    mkdtempSync(path.join(tmpdir(), "polisha-")),
    "test.db",
  );
  const db = await import("../src/lib/db.ts");
  const user = db.createUser("queue@example.com", "hash");
  db.setAvgTicketCents(user.id, 5500);
  const c = db.createClient(user.id, {
    name: "Lan",
    phone: "555",
    service: "gel",
    lastVisit: "2026-11-20",
    cycleDays: 18,
  });
  const now = new Date("2026-12-24T12:00:00Z");
  const r = db.markClientBooked(user.id, c.id, now, undefined, "cancellation");
  assert.equal(r?.recorded, true);
  // Double tap same day records nothing more.
  assert.equal(db.markClientBooked(user.id, c.id, now, undefined, "cancellation")?.recorded, false);

  const report = db.moneyReport(user.id, 30);
  assert.equal(report.clientsReturned, 1);
  assert.equal(report.cancellationFilled, 1);
  assert.equal(report.estimatedGrossCents, 5500);
  // Not double-counted in the rescue breakdown.
  assert.deepEqual(Object.values(report.rescueBooked), [0, 0, 0, 0]);
});
