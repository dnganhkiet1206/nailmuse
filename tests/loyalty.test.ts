import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.NM_DB_PATH = path.join(mkdtempSync(path.join(tmpdir(), "polisha-loyalty-")), "test.db");

const db = await import("../src/lib/db.ts");
const {
  DEFAULT_LOYALTY,
  LOCATION_COLLECTED,
  PUSH_CONFIGURED,
  loyaltyProgress,
  loyaltyReasonLine,
  pointsForVisit,
  validateLoyaltySettings,
} = await import("../src/lib/loyalty.ts");
const { buildRescueText, rescueClients } = await import("../src/lib/januaryRescue.ts");
const { buildSlowDayText } = await import("../src/lib/rescueFollowUp.ts");

// 2026-12-22 is a Tuesday, 2026-12-25 a Friday (verified with `date`).
const TUE = "2026-12-22";
const FRI = "2026-12-25";

function ownerWithLoyalty(email: string, overrides = {}) {
  const user = db.createUser(email, "hash");
  db.updateProfile(user.id, {
    salonName: "Luxe Nails", city: "Houston", services: "", specialties: "",
    tone: "friendly", bookingLink: "", reviewLink: "", audience: "",
    offer: "", priceList: "", hours: "",
  });
  const settings = { ...DEFAULT_LOYALTY, enabled: true, ...overrides };
  db.updateLoyaltySettings(user.id, settings);
  return { user, settings };
}

function clientFor(userId: number, name = "Jessica") {
  return db.createClient(userId, {
    name, phone: "+15552345678", email: "", service: "Gel fill",
    lastVisit: "2026-12-01", cycleDays: 18,
  });
}

test("defaults: low-cost perk, double Tue-Thu before noon, push/location honestly off", () => {
  assert.equal(DEFAULT_LOYALTY.enabled, false);
  assert.match(DEFAULT_LOYALTY.rewardPerk, /accent nail/i);
  assert.doesNotMatch(DEFAULT_LOYALTY.rewardPerk, /%|gift card|deposit/i);
  assert.deepEqual(DEFAULT_LOYALTY.doubleDays, [2, 3, 4]);
  assert.equal(DEFAULT_LOYALTY.doubleUntilHour, 12);
  assert.equal(PUSH_CONFIGURED, false);
  assert.equal(LOCATION_COLLECTED, false);
});

test("double points only inside the slow window", () => {
  const settings = { ...DEFAULT_LOYALTY, enabled: true };
  assert.deepEqual(pointsForVisit(settings, TUE, 11), { points: 2, doubled: true });
  assert.deepEqual(pointsForVisit(settings, TUE, 12), { points: 1, doubled: false });
  assert.deepEqual(pointsForVisit(settings, FRI, 10), { points: 1, doubled: false });
  assert.deepEqual(
    pointsForVisit({ ...settings, enabled: false }, TUE, 10),
    { points: 1, doubled: false },
  );
  assert.deepEqual(
    pointsForVisit({ ...settings, doubleDays: [5], doubleUntilHour: 14, pointsPerVisit: 5 }, FRI, 13),
    { points: 10, doubled: true },
  );
});

test("margin validation: %-perk needs explicit confirmation, prepaid perks refused", () => {
  const current = { ...DEFAULT_LOYALTY, enabled: true };
  const blocked = validateLoyaltySettings({ rewardPerk: "20% off your next set" }, current, 5000);
  assert.equal(blocked.ok, false);
  if (!blocked.ok) {
    assert.equal(blocked.error, "margin_confirmation_required");
    // $50 ticket, 62/38: owner keeps $9 — tech paid on full price.
    assert.equal(blocked.marginWarning?.ownerKeeps, 9);
    assert.match(blocked.message, /your share|full price/i);
  }
  const confirmed = validateLoyaltySettings(
    { rewardPerk: "20% off your next set", confirmMarginRisk: true }, current, 5000,
  );
  assert.equal(confirmed.ok, true);
  const perk = validateLoyaltySettings({ rewardPerk: "Free paraffin dip" }, current, 5000);
  assert.equal(perk.ok, true);
  for (const bad of ["Free $25 gift card", "$20 deposit credit", "Prepaid membership month"]) {
    const result = validateLoyaltySettings({ rewardPerk: bad, confirmMarginRisk: true }, current, 5000);
    assert.equal(result.ok, false, bad);
    if (!result.ok) assert.equal(result.error, "prepaid_perk_not_allowed");
  }
  assert.equal(validateLoyaltySettings({ pointsPerVisit: 99 }, current).ok, false);
  assert.equal(validateLoyaltySettings({ rewardThreshold: 1 }, current).ok, false);
  assert.equal(validateLoyaltySettings({ doubleDays: [9] }, current).ok, false);
});

test("ledger: earn, idempotency, daily cap, cross-user, disabled", () => {
  const { user } = ownerWithLoyalty("loyalty1@example.com");
  const other = db.createUser("loyalty-other@example.com", "hash");
  const client = clientFor(user.id);

  // Cross-user: another owner cannot award (or even see) this client.
  assert.deepEqual(
    db.awardLoyaltyPoints(other.id, client.id, { eventKey: "x1", localDate: TUE, localHour: 10 }),
    { ok: false, error: "not_found" },
  );

  const first = db.awardLoyaltyPoints(user.id, client.id, {
    eventKey: "tap-1", localDate: TUE, localHour: 10,
  });
  assert.equal(first.ok && first.pointsAwarded, 2); // Tue before noon = double
  assert.equal(first.ok && first.doubled, true);
  assert.equal(first.ok && first.balance, 2);

  // Double-submit with the same key: already recorded, no double award.
  const retry = db.awardLoyaltyPoints(user.id, client.id, {
    eventKey: "tap-1", localDate: TUE, localHour: 10,
  });
  assert.equal(retry.ok && retry.already, true);
  assert.equal(retry.ok && retry.balance, 2);

  // A fresh key the same day hits the daily cap (one visit per day).
  const capped = db.awardLoyaltyPoints(user.id, client.id, {
    eventKey: "tap-2", localDate: TUE, localHour: 15,
  });
  assert.equal(capped.ok && capped.capped, true);
  assert.equal(capped.ok && capped.pointsAwarded, 0);
  assert.equal(db.loyaltyBalance(user.id, client.id), 2);

  // Next day earns again; Friday afternoon is single points.
  const friday = db.awardLoyaltyPoints(user.id, client.id, {
    eventKey: "tap-3", localDate: FRI, localHour: 15,
  });
  assert.equal(friday.ok && friday.pointsAwarded, 1);
  assert.equal(db.getClient(user.id, client.id)?.loyaltyPoints, 3);

  // Disabled loyalty refuses new points.
  db.updateLoyaltySettings(user.id, { ...DEFAULT_LOYALTY, enabled: false });
  const disabled = db.awardLoyaltyPoints(user.id, client.id, {
    eventKey: "tap-4", localDate: "2026-12-26", localHour: 10,
  });
  assert.equal(disabled.ok, false);
  if (!disabled.ok) assert.equal(disabled.error, "loyalty_disabled");
});

test("redeem: atomic, never negative, idempotent, honoured when disabled", () => {
  const { user } = ownerWithLoyalty("loyalty2@example.com", { rewardThreshold: 4 });
  const client = clientFor(user.id);

  const tooSoon = db.redeemLoyaltyPoints(user.id, client.id, { eventKey: "r0", localDate: TUE });
  assert.equal(tooSoon.ok, false);
  if (!tooSoon.ok) assert.equal(tooSoon.error, "insufficient_points");
  assert.equal(db.loyaltyBalance(user.id, client.id), 0);

  db.awardLoyaltyPoints(user.id, client.id, { eventKey: "e1", localDate: TUE, localHour: 10 }); // +2
  db.awardLoyaltyPoints(user.id, client.id, { eventKey: "e2", localDate: "2026-12-23", localHour: 10 }); // +2
  assert.equal(db.loyaltyBalance(user.id, client.id), 4);

  const redeemed = db.redeemLoyaltyPoints(user.id, client.id, { eventKey: "r1", localDate: "2026-12-23" });
  assert.equal(redeemed.ok && redeemed.balance, 0);
  assert.equal(redeemed.ok && redeemed.pointsRedeemed, 4);

  // Same key retry: already, balance unchanged. Fresh key: insufficient.
  const retry = db.redeemLoyaltyPoints(user.id, client.id, { eventKey: "r1", localDate: "2026-12-23" });
  assert.equal(retry.ok && retry.already, true);
  assert.equal(retry.ok && retry.balance, 0);
  const again = db.redeemLoyaltyPoints(user.id, client.id, { eventKey: "r2", localDate: "2026-12-23" });
  assert.equal(again.ok, false);
  assert.equal(db.loyaltyBalance(user.id, client.id), 0);

  // Cross-user redeem is a not-found, never a deduction.
  const other = db.createUser("loyalty2-other@example.com", "hash");
  assert.deepEqual(
    db.redeemLoyaltyPoints(other.id, client.id, { eventKey: "rx", localDate: TUE }),
    { ok: false, error: "not_found" },
  );

  // Earned points redeem even after the owner switches loyalty off.
  db.awardLoyaltyPoints(user.id, client.id, { eventKey: "e3", localDate: "2026-12-24", localHour: 10 }); // +2
  db.awardLoyaltyPoints(user.id, client.id, { eventKey: "e4", localDate: FRI, localHour: 10 }); // +1
  db.awardLoyaltyPoints(user.id, client.id, { eventKey: "e5", localDate: "2026-12-26", localHour: 10 }); // +1
  db.updateLoyaltySettings(user.id, { ...DEFAULT_LOYALTY, enabled: false, rewardThreshold: 4 });
  const honoured = db.redeemLoyaltyPoints(user.id, client.id, { eventKey: "r3", localDate: "2026-12-26" });
  assert.equal(honoured.ok && honoured.balance, 0);
});

test("ledger is append-only: UPDATE aborts", () => {
  const { user } = ownerWithLoyalty("loyalty3@example.com");
  const client = clientFor(user.id);
  db.awardLoyaltyPoints(user.id, client.id, { eventKey: "a1", localDate: TUE, localHour: 15 });
  assert.throws(
    () => db.getDb().prepare("UPDATE loyalty_events SET points = 999 WHERE user_id = ?").run(user.id),
    /append-only/,
  );
  assert.equal(db.loyaltyBalance(user.id, client.id), 1);
});

test("card token: hash-only storage, rotation kills old link, export never leaks it", () => {
  const { user } = ownerWithLoyalty("loyalty4@example.com");
  const client = clientFor(user.id);
  db.awardLoyaltyPoints(user.id, client.id, { eventKey: "c1", localDate: TUE, localHour: 10 });

  const token = db.mintLoyaltyCardToken(user.id, client.id);
  assert.ok(token && token.length >= 30);
  const card = db.getLoyaltyCardByToken(token);
  assert.equal(card?.balance, 2);
  assert.equal(card?.salonName, "Luxe Nails");
  assert.equal(card?.events.length, 1);
  assert.equal(db.getLoyaltyCardByToken("guessed-token-that-is-long-enough"), null);
  assert.equal(db.getLoyaltyCardByToken("../../etc/passwd"), null);

  // Raw token is nowhere in the DB file or the owner export.
  const rawDb = readFileSync(process.env.NM_DB_PATH as string);
  assert.equal(rawDb.includes(Buffer.from(token)), false);
  const exported = JSON.stringify(db.exportUserData(user.id));
  assert.equal(exported.includes(token), false);
  assert.equal(exported.includes("loyalty_card_token_hash"), false);
  assert.match(exported, /loyaltyEvents/);

  // Rotation: old link dies immediately, new one works.
  const rotated = db.mintLoyaltyCardToken(user.id, client.id);
  assert.ok(rotated && rotated !== token);
  assert.equal(db.getLoyaltyCardByToken(token), null);
  assert.equal(db.getLoyaltyCardByToken(rotated)?.balance, 2);

  // Cross-user mint is refused.
  const other = db.createUser("loyalty4-other@example.com", "hash");
  assert.equal(db.mintLoyaltyCardToken(other.id, client.id), null);
});

test("join mints a card for new clients only; email confirm rotates it", () => {
  const { user } = ownerWithLoyalty("loyalty5@example.com");
  db.updateJoinOffer(user.id, { enabled: true, discountPercent: 10 });

  const joined = db.recordConsentSignup({
    salonUserId: user.id, name: "Anna", phone: "", email: "anna@example.com",
    discountPercent: 10, source: "qr", doubleOptIn: true, emailConsent: true,
  });
  assert.ok(joined.cardToken);
  assert.equal(db.getLoyaltyCardByToken(joined.cardToken)?.clientName, "Anna");

  // Re-joining with the same email never re-discloses a card link.
  const again = db.recordConsentSignup({
    salonUserId: user.id, name: "Anna", phone: "", email: "anna@example.com",
    discountPercent: 10, source: "qr", doubleOptIn: true, emailConsent: true,
  });
  assert.equal(again.cardToken, "");

  // Confirming the email rotates the card to the verified inbox.
  const confirmed = db.confirmConsentByToken(joined.confirmToken);
  assert.ok(confirmed?.cardToken);
  assert.notEqual(confirmed.cardToken, joined.cardToken);
  assert.equal(db.getLoyaltyCardByToken(joined.cardToken), null);
  assert.ok(db.getLoyaltyCardByToken(confirmed.cardToken));

  // Loyalty off: join mints no card.
  const plain = db.createUser("loyalty5-plain@example.com", "hash");
  const noCard = db.recordConsentSignup({
    salonUserId: plain.id, name: "Beth", phone: "+15559998888", email: "",
    discountPercent: 10, source: "qr", doubleOptIn: false, smsConsent: true,
  });
  assert.equal(noCard.cardToken, "");
});

test("push/location opt-in: separate consent domains, revoke, no fake capability", () => {
  const { user } = ownerWithLoyalty("loyalty6@example.com");
  const client = clientFor(user.id);
  const token = db.mintLoyaltyCardToken(user.id, client.id) as string;

  assert.equal(db.getLoyaltyCardByToken(token)?.pushOptIn, false);
  const opted = db.recordCardOptIn(token, { push: true });
  assert.deepEqual(opted, { pushOptIn: true, locationOptIn: false });
  // Push consent never implies location (or SMS/email) consent.
  assert.equal(db.getLoyaltyCardByToken(token)?.locationOptIn, false);
  assert.equal(db.getClient(user.id, client.id)?.consentSms, "unknown");

  const both = db.recordCardOptIn(token, { locationPerks: true });
  assert.deepEqual(both, { pushOptIn: true, locationOptIn: true });
  const revoked = db.recordCardOptIn(token, { push: false, locationPerks: false });
  assert.deepEqual(revoked, { pushOptIn: false, locationOptIn: false });

  const pushEvents = db.listConsentEvents(user.id, "customer_push");
  assert.deepEqual(pushEvents.map((e) => e.action), ["revoked", "granted"]);
  assert.match(pushEvents[0].detail, /push_not_configured/);
  const locationEvents = db.listConsentEvents(user.id, "customer_location");
  assert.match(locationEvents[0].detail, /no_location_collected/);
  assert.equal(db.recordCardOptIn("not-a-real-token-at-all-123456", { push: true }), null);
});

test("progress + reason line: real balance only, ready state, disabled = silent", () => {
  assert.deepEqual(loyaltyProgress(6, 8), {
    balance: 6, threshold: 8, remaining: 2, canRedeem: false, percent: 75,
  });
  assert.equal(loyaltyProgress(9, 8).canRedeem, true);
  assert.equal(loyaltyProgress(9, 8).percent, 100);

  const settings = { ...DEFAULT_LOYALTY, enabled: true };
  assert.match(loyaltyReasonLine(6, settings), /6 points — just 2 more visits for free accent nail/);
  assert.match(loyaltyReasonLine(8, settings), /already cover your reward/);
  assert.equal(loyaltyReasonLine(0, settings), "");
  assert.equal(loyaltyReasonLine(6, { ...settings, enabled: false }), "");
});

test("rescue/slow-day texts carry the points reason; consent gate unchanged", () => {
  const settings = { ...DEFAULT_LOYALTY, enabled: true };
  const line = loyaltyReasonLine(6, settings);
  const rescue = buildRescueText({
    bucket: "overdue", salon: "Luxe Nails", clientName: "Jessica",
    service: "gel fill", timeA: "Thu 2pm", loyaltyLine: line,
  });
  assert.match(rescue, /6 points — just 2 more visits/);
  assert.match(rescue, /Reply STOP to opt out\.$/);
  const slow = buildSlowDayText({
    salon: "Luxe Nails", clientName: "Jessica", service: "gel fill",
    windowLabel: "Dec 22–24", loyaltyLine: line,
  });
  assert.match(slow, /6 points — just 2 more visits/);

  // A client 4+ weeks overdue with points but NO channel consent is
  // still never in the messageable rescue list.
  const now = new Date("2026-12-22T12:00:00Z");
  const base = {
    lastVisit: "2026-11-20", cycleDays: 18, lastContactedAt: "",
    loyaltyPoints: 6,
  };
  const consented = { ...base, consentSms: "confirmed", consentEmail: "unknown" };
  const silent = { ...base, consentSms: "unknown", consentEmail: "confirmed" };
  assert.equal(rescueClients([consented], "overdue", "sms", now).length, 1);
  assert.equal(rescueClients([silent], "overdue", "sms", now).length, 0);
});
