import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.NM_DB_PATH = path.join(mkdtempSync(path.join(tmpdir(), "polisha-first-visit-")), "test.db");

const db = await import("../src/lib/db.ts");
const { DEFAULT_LOYALTY, stampProgress, visitsToPerk } = await import("../src/lib/loyalty.ts");
const {
  buildSecondVisitText,
  isFirstVisitClient,
  secondVisitQueue,
  secondVisitWaiting,
} = await import("../src/lib/firstVisitJourney.ts");

// 2026-12-24 is a Thursday (verified with `date`).
const NOW = new Date("2026-12-24T12:00:00");
const settings = { ...DEFAULT_LOYALTY, enabled: true };

function journeyClient(overrides: Record<string, unknown> = {}) {
  return {
    lastVisit: "2026-12-03", // 21 days ago, gel cycle due today
    cycleDays: 21,
    lastContactedAt: "",
    consentSms: "confirmed",
    consentEmail: "unknown",
    loyaltyVisits: 1,
    loyaltyPoints: 1,
    ...overrides,
  };
}

test("stamp progress speaks in visits, capped and honest", () => {
  assert.deepEqual(stampProgress(1, settings), { total: 8, filled: 1 });
  assert.deepEqual(stampProgress(8, settings), { total: 8, filled: 8 });
  assert.deepEqual(stampProgress(99, settings), { total: 8, filled: 8 });
  assert.deepEqual(stampProgress(0, settings), { total: 8, filled: 0 });
  const twoPerVisit = { ...settings, pointsPerVisit: 2 };
  assert.deepEqual(stampProgress(3, twoPerVisit), { total: 4, filled: 1 });
  assert.equal(visitsToPerk(1, settings), 7);
  assert.equal(visitsToPerk(7, settings), 1);
  assert.equal(visitsToPerk(8, settings), 0);
  assert.equal(visitsToPerk(3, twoPerVisit), 3); // ceil(5/2)
});

test("second-visit queue: first stamp only, refill window, consent + 7-day cap", () => {
  const due = journeyClient();
  const overdue = journeyClient({ lastVisit: "2026-11-29" }); // 4 days past refill
  const regular = journeyClient({ loyaltyVisits: 4, loyaltyPoints: 4 });
  const noStamp = journeyClient({ loyaltyVisits: 0, loyaltyPoints: 0 });
  const tooEarly = journeyClient({ lastVisit: "2026-12-17" }); // refill in 14 days
  const tooLate = journeyClient({ lastVisit: "2026-11-10" }); // 23 days past refill
  const noConsent = journeyClient({ consentSms: "unknown" });
  const optedOut = journeyClient({ consentSms: "opted_out" });
  const justReminded = journeyClient({ lastContactedAt: "2026-12-22T12:00:00" });
  const all = [due, overdue, regular, noStamp, tooEarly, tooLate, noConsent, optedOut, justReminded];

  const queue = secondVisitQueue(all, "sms", NOW);
  assert.deepEqual(queue, [overdue, due]); // most overdue first
  assert.equal(secondVisitWaiting(all, "sms", NOW), 3); // no consent, opt-out, just reminded
  assert.equal(isFirstVisitClient(due), true);
  assert.equal(isFirstVisitClient(regular), false);
  // Email channel: nobody consented to email.
  assert.equal(secondVisitQueue(all, "email", NOW).length, 0);
});

test("second-visit text: first stamp, visits to perk, real times, STOP, no invented offer", () => {
  const text = buildSecondVisitText({
    salon: "Luxe Nails",
    clientName: "Jessica Tran",
    service: "gel set",
    timeA: "Thu 2pm",
    timeB: "Fri 11am",
    bookingLink: "https://book.example.com",
    channel: "sms",
    loyaltyPoints: 1,
    loyalty: settings,
  });
  assert.match(text, /Hi Jessica!/);
  assert.match(text, /first visit/);
  assert.match(text, /first stamp — 7 more visits to free accent nail/);
  assert.match(text, /Thu 2pm or Fri 11am/);
  assert.match(text, /Reply STOP to opt out\.$/);
  assert.doesNotMatch(text, /% off|deposit|gift card|prepay/i);

  // No times entered: never invent one. Loyalty off: no stamp claim.
  const bare = buildSecondVisitText({
    salon: "Luxe Nails", clientName: "Jessica", channel: "email",
    loyaltyPoints: 1, loyalty: { ...settings, enabled: false },
  });
  assert.match(bare, /Reply with a day that works/);
  assert.doesNotMatch(bare, /stamp/);
  assert.match(bare, /unsubscribe/);
});

test("db: earn events count stamped visits; booked visit two lands in money report once", () => {
  const user = db.createUser("journey@example.com", "hash");
  db.setAvgTicketCents(user.id, 6000);
  db.updateLoyaltySettings(user.id, settings);
  const client = db.createClient(user.id, {
    name: "Jessica", phone: "+15552345678", email: "", service: "Gel set",
    lastVisit: "2026-12-03", cycleDays: 21,
    consentSms: "confirmed", consentSmsAt: "2026-12-03T12:00:00", consentSource: "join",
  });
  assert.equal(client.loyaltyVisits, 0);

  const award = db.awardLoyaltyPoints(user.id, client.id, {
    eventKey: "first-stamp", localDate: "2026-12-03", localHour: 14,
  });
  assert.equal(award.ok, true);
  // Farm attempt: same key replay and same-day second tap add no stamp.
  db.awardLoyaltyPoints(user.id, client.id, {
    eventKey: "first-stamp", localDate: "2026-12-03", localHour: 15,
  });
  const capped = db.awardLoyaltyPoints(user.id, client.id, {
    eventKey: "farm", localDate: "2026-12-03", localHour: 16,
  });
  assert.equal(capped.ok && capped.capped, true);

  const stamped = db.getClient(user.id, client.id);
  assert.equal(stamped?.loyaltyVisits, 1);
  assert.equal(stamped?.loyaltyPoints, 1);
  assert.equal(secondVisitQueue([stamped!], "sms", NOW).length, 1);

  const booked = db.markClientBooked(user.id, client.id, NOW, "2026-12-24", "first_visit");
  assert.equal(booked?.recorded, true);
  // Double tap same day records nothing more.
  const again = db.markClientBooked(user.id, client.id, NOW, "2026-12-24", "first_visit");
  assert.equal(again?.recorded, false);

  const report = db.moneyReport(user.id, 30);
  assert.equal(report.firstVisitReturned, 1);
  assert.equal(report.clientsReturned, 1); // counted once, not doubled
  assert.equal(report.estimatedGrossCents, 6000);
});
