import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

process.env.NM_DB_PATH = path.join(mkdtempSync(path.join(tmpdir(), "polisha-")), "test.db");
const db = await import("../src/lib/db.ts");
const {
  REVIEW_ASK_COOLDOWN_DAYS,
  buildReviewAskText,
  buildSlowDayText,
  reviewAskEligibility,
  slowDayClients,
  slowDayWindow,
} = await import("../src/lib/rescueFollowUp.ts");

// 2026-12-22 là thứ Ba.
const NOW = new Date(2026, 11, 22, 12, 0, 0);
function daysAgo(n: number): string {
  return new Date(NOW.getTime() - n * 86400000).toISOString().slice(0, 10);
}
function client(over: Record<string, unknown> = {}) {
  return {
    lastVisit: daysAgo(25),
    cycleDays: 25,
    lastContactedAt: "",
    consentSms: "confirmed",
    consentEmail: "unknown",
    reviewAskedAt: "",
    ...over,
  };
}

test("review ask eligibility: consent is per-channel, opted-out never asked", () => {
  assert.equal(reviewAskEligibility(client(), "sms", NOW).ok, true);
  // SMS consent never implies email consent.
  assert.deepEqual(reviewAskEligibility(client(), "email", NOW), {
    ok: false,
    reason: "no-consent",
    eligibleAgainAt: null,
  });
  assert.equal(
    reviewAskEligibility(client({ consentSms: "opted_out" }), "sms", NOW).reason,
    "no-consent",
  );
  assert.equal(
    reviewAskEligibility(client({ consentSms: "pending" }), "sms", NOW).reason,
    "no-consent",
  );
});

test("review ask cooldown: 90 days, eligible again date is exact", () => {
  const asked89 = new Date(NOW.getTime() - 89 * 86400000).toISOString();
  const blocked = reviewAskEligibility(client({ reviewAskedAt: asked89 }), "sms", NOW);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, "cooldown");
  assert.equal(
    blocked.eligibleAgainAt,
    new Date(NOW.getTime() + 1 * 86400000).toISOString().slice(0, 10),
  );
  const asked90 = new Date(NOW.getTime() - REVIEW_ASK_COOLDOWN_DAYS * 86400000).toISOString();
  assert.equal(reviewAskEligibility(client({ reviewAskedAt: asked90 }), "sms", NOW).ok, true);
  // Garbage timestamp never blocks forever.
  assert.equal(reviewAskEligibility(client({ reviewAskedAt: "junk" }), "sms", NOW).ok, true);
});

test("review ask text EN/VI: honest, same for everyone, no incentive or gating", () => {
  const en = buildReviewAskText({
    salon: "Luxe Nails",
    clientName: "Lan Nguyen",
    reviewLink: "https://g.page/luxe/review",
    channel: "sms",
    locale: "en",
  });
  assert.match(en, /Hi Lan!/);
  assert.match(en, /honest experience/);
  assert.match(en, /Good or not-so-good/);
  assert.match(en, /https:\/\/g\.page\/luxe\/review/);
  assert.match(en, /Reply STOP to opt out\.$/);

  const vi = buildReviewAskText({
    salon: "Luxe Nails",
    clientName: "Lan Nguyen",
    channel: "email",
    locale: "vi",
  });
  assert.match(vi, /kể thật trải nghiệm/);
  assert.match(vi, /tốt hay chưa tốt/);
  assert.match(vi, /tìm “Luxe Nails” trên Google/);
  assert.match(vi, /hủy nhận tin/);

  for (const text of [en, vi]) {
    assert.doesNotMatch(text, /5[-\s]?stars?|five stars|positive review/i);
    assert.doesNotMatch(text, /discount|coupon|% off|\$\d+ off|gift card|deposit|prepaid/i);
    assert.doesNotMatch(text, /\bfree\b[^.!?\n]{0,60}\breview\b/i);
  }
});

test("slow-day window: Tue–Thu this week when inside, next week after Thu", () => {
  // Tue 22/12/2026 -> 22–24/12; Wed -> 23–24; Thu -> 24–24.
  assert.deepEqual(slowDayWindow(new Date(2026, 11, 22)), {
    start: "2026-12-22",
    end: "2026-12-24",
    labelEn: "Dec 22–24",
    labelVi: "22–24/12",
  });
  assert.equal(slowDayWindow(new Date(2026, 11, 23)).start, "2026-12-23");
  assert.equal(slowDayWindow(new Date(2026, 11, 24)).end, "2026-12-24");
  // Fri 25/12 -> Tue 29 – Thu 31/12; Sun 27/12 -> same; Mon 28/12 -> same.
  assert.deepEqual(slowDayWindow(new Date(2026, 11, 25)), {
    start: "2026-12-29",
    end: "2026-12-31",
    labelEn: "Dec 29–31",
    labelVi: "29–31/12",
  });
  assert.equal(slowDayWindow(new Date(2026, 11, 27)).start, "2026-12-29");
  assert.equal(slowDayWindow(new Date(2026, 11, 28)).start, "2026-12-29");
  // Qua tháng: Fri 29/1/2027 -> Tue 2/2 – Thu 4/2/2027.
  const cross = slowDayWindow(new Date(2027, 0, 29));
  assert.equal(cross.start, "2027-02-02");
  assert.equal(cross.labelEn, "Feb 2–4");
});

test("slow-day list: only due + consented + not reminded in 7 days", () => {
  const due = client({ name: "due" });
  const overdue = client({ name: "overdue", lastVisit: daysAgo(40), cycleDays: 25 });
  const prebook = client({ name: "prebook", lastVisit: daysAgo(3), cycleDays: 25 });
  const lapsed = client({ name: "lapsed", lastVisit: daysAgo(70), cycleDays: 18 });
  const noConsent = client({ name: "noconsent", consentSms: "unknown" });
  const optedOut = client({ name: "optedout", consentSms: "opted_out" });
  const recent = client({
    name: "recent",
    lastContactedAt: new Date(NOW.getTime() - 2 * 86400000).toISOString(),
  });
  const list = slowDayClients(
    [due, overdue, prebook, lapsed, noConsent, optedOut, recent] as never[],
    "sms",
    NOW,
  ) as unknown as { name: string }[];
  assert.deepEqual(list.map((c) => c.name), ["due"]);
  // Email channel: SMS consent does not carry over.
  assert.equal(slowDayClients([due] as never[], "email", NOW).length, 0);
});

test("slow-day text: window + default low-cost perk + STOP, no invented discount", () => {
  const text = buildSlowDayText({
    salon: "Luxe Nails",
    clientName: "Mai Tran",
    service: "dip powder",
    windowLabel: "Dec 22–24",
    timeA: "Tue 2pm",
    timeB: "Thu 11am",
    channel: "sms",
  });
  assert.match(text, /Hi Mai!/);
  assert.match(text, /Tue–Thu \(Dec 22–24\)/);
  assert.match(text, /free accent nail/i);
  assert.match(text, /Tue 2pm or Thu 11am/);
  assert.match(text, /Reply STOP to opt out\.$/);
  assert.doesNotMatch(text, /% off|discount|gift card|deposit|prepaid/i);

  const email = buildSlowDayText({
    salon: "Luxe Nails",
    clientName: "Mai",
    windowLabel: "Dec 22–24",
    perk: "a free paraffin dip",
    channel: "email",
  });
  assert.match(email, /paraffin dip/);
  assert.match(email, /unsubscribe/);
});

test("db: markReviewAsked records once, cooldown blocks re-mark, user isolated", () => {
  const user = db.createUser("reviewask@example.com", "hash");
  const other = db.createUser("reviewask-other@example.com", "hash");
  const c = db.createClient(user.id, {
    name: "Lan",
    phone: "555",
    service: "gel",
    lastVisit: daysAgo(70),
    cycleDays: 18,
  });
  assert.equal(c.reviewAskedAt, "");

  // Rescue booking first (lapsed bucket), then the review ask mark.
  const booked = db.markClientBooked(user.id, c.id, NOW);
  assert.equal(booked?.bucket, "lapsed");
  assert.equal(booked?.recorded, true);

  const first = db.markReviewAsked(user.id, c.id, NOW);
  assert.equal(first?.recorded, true);
  assert.equal(first?.client.reviewAskedAt, NOW.toISOString());

  const again = db.markReviewAsked(user.id, c.id, new Date(NOW.getTime() + 86400000));
  assert.equal(again?.recorded, false);
  assert.equal(again?.client.reviewAskedAt, NOW.toISOString());

  const afterCooldown = db.markReviewAsked(
    user.id,
    c.id,
    new Date(NOW.getTime() + REVIEW_ASK_COOLDOWN_DAYS * 86400000),
  );
  assert.equal(afterCooldown?.recorded, true);

  assert.equal(db.markReviewAsked(other.id, c.id, NOW), null);
  assert.equal(db.markReviewAsked(user.id, 999999, NOW), null);
});
