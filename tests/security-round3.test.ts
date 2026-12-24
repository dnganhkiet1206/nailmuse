import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

process.env.NM_DB_PATH = path.join(mkdtempSync(path.join(tmpdir(), "nm-r3-")), "test.db");
process.env.STRIPE_WEBHOOK_SECRET = "whsec_r3_dummy";
const db = await import("../src/lib/db.ts");
const trial = await import("../src/lib/trial.ts");
const ai = await import("../src/lib/ai.ts");
const attribution = await import("../src/lib/attribution.ts");
const webhook = await import("../src/lib/billingWebhook.ts");
const dates = await import("../src/lib/dates.ts");

let seq = 0;
const uniq = (p: string) => `${p}${++seq}@salon.example`;

async function deliver(type: string, object: Record<string, unknown>, created: number) {
  const payload = JSON.stringify({ id: `evt_r3_${++seq}`, type, created, data: { object } });
  const t = Math.floor(Date.now() / 1000);
  const sig = createHmac("sha256", "whsec_r3_dummy").update(`${t}.${payload}`).digest("hex");
  return webhook.handleStripeWebhook(new Request("https://x/api/billing/webhook", {
    method: "POST",
    headers: { "stripe-signature": `t=${t},v1=${sig}` },
    body: payload,
  }));
}

test("1 guest/unverified cannot mint attribution redirect", () => {
  assert.equal(attribution.attributionMintBlock(
    { isGuest: true, email: "demo+abc123@polisha.app", emailVerified: true }, false), "demo");
  assert.equal(attribution.attributionMintBlock(
    { isGuest: false, email: "a@b.example", emailVerified: false }, true), "email_unverified");
  // Email unconfigured: nobody could verify, real accounts still work.
  assert.equal(attribution.attributionMintBlock(
    { isGuest: false, email: "a@b.example", emailVerified: false }, false), null);
  assert.equal(attribution.attributionMintBlock(
    { isGuest: false, email: "a@b.example", emailVerified: true }, true), null);
});

test("2 proton/yahoo aliases share one canonical identity", () => {
  assert.equal(trial.canonicalEmailForTrial("Jo.Hn.Doe@proton.me"), "johndoe@proton.me");
  assert.equal(trial.trialEmailHash("j.o.h.n.d.o.e@protonmail.com"),
    trial.trialEmailHash("johndoe@pm.me"));
  assert.equal(trial.canonicalEmailForTrial("salon-nails2026@yahoo.com"), "salon@yahoo.com");
  assert.equal(trial.trialEmailHash("salon-other@ymail.com"),
    trial.trialEmailHash("salon@yahoo.com"));
  // Non-alias domains keep dots/hyphens.
  assert.equal(trial.canonicalEmailForTrial("jo.hn-doe@example.com"), "jo.hn-doe@example.com");
});

test("2 delete + recreate proton alias does not reset quota; join mints no second code", () => {
  const user = db.createUser("lo.op@proton.me", "hash", "starter");
  const month = new Date().toISOString().slice(0, 7);
  db.insertContentBatchWithUsage(user.id, [{ kind: "post", title: "t", platform: "Facebook", format: "post", dayLabel: "", hook: "h", body: "b", hashtags: [], visualIdea: "", cta: "", bestTime: "", tips: [], goal: "", channel: "Facebook", source: "ai" }], month, 99);
  db.deleteUser(user.id);
  const again = db.createUser("loop@pm.me", "hash", "free");
  assert.equal(db.getUsage(again.id, month), 1);

  const salon = db.createUser(uniq("joinhost"), "hash", "free");
  const first = db.recordConsentSignup({
    salonUserId: salon.id, name: "A", phone: "", email: "clie.nt@proton.me",
    discountPercent: 10, source: "qr", doubleOptIn: false, emailConsent: true,
  });
  assert.ok(first.discountCode);
  const second = db.recordConsentSignup({
    salonUserId: salon.id, name: "A", phone: "", email: "client@protonmail.com",
    discountPercent: 10, source: "qr", doubleOptIn: false, emailConsent: true,
  });
  assert.equal(second.discountCode, "");
  assert.equal(db.countClients(salon.id), 1);
  const y1 = db.recordConsentSignup({
    salonUserId: salon.id, name: "B", phone: "", email: "bea-nails@yahoo.com",
    discountPercent: 10, source: "qr", doubleOptIn: false, emailConsent: true,
  });
  assert.ok(y1.discountCode);
  const y2 = db.recordConsentSignup({
    salonUserId: salon.id, name: "B", phone: "", email: "bea-other@ymail.com",
    discountPercent: 10, source: "qr", doubleOptIn: false, emailConsent: true,
  });
  assert.equal(y2.discountCode, "");
  assert.equal(db.countClients(salon.id), 2);
});

test("3 queue-full rejection does not burn AI daily ledger", async () => {
  const before = db.aiDailyCallsToday();
  const held: Promise<boolean>[] = [];
  for (let i = 0; i < 30; i += 1) held.push(ai.acquireAiSlot()); // 6 active + 24 queued
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(await ai.acquireAiSlot(), false); // queue full
  assert.equal(db.aiDailyCallsToday(), before + 6); // only slot holders claimed
  for (let i = 0; i < 40; i += 1) {
    ai.releaseAiSlot();
    await new Promise((r) => setTimeout(r, 1));
  }
  assert.deepEqual(await Promise.all(held), Array(30).fill(true));
});

test("4 past-due grace sweeper downgrades after 7 days with no new webhook", async () => {
  const user = db.createUser(uniq("pastdue"), "hash", "starter");
  db.applySubscription(user.id, "starter", "cus_r3_pd", "sub_r3_pd");
  const t0 = Math.floor(Date.now() / 1000) - 8 * 24 * 3600;
  const res = await deliver("customer.subscription.updated",
    { id: "sub_r3_pd", customer: "cus_r3_pd", status: "past_due", items: { data: [] } }, t0);
  assert.equal(res.body.outcome, "past_due_grace");
  assert.equal(db.getBillingInfo(user.id)?.plan, "starter"); // grace keeps plan
  assert.equal(db.sweepPastDueGrace(t0 + 8 * 24 * 3600), 1);
  assert.equal(db.getBillingInfo(user.id)?.plan, "free");
  assert.equal(db.getBillingInfo(user.id)?.stripeSubscriptionId, "sub_r3_pd"); // kept
  assert.equal(db.sweepPastDueGrace(t0 + 9 * 24 * 3600), 0); // idempotent
});

test("5 consuming reset / changing password kills sibling tokens", () => {
  const hash = (s: string) => createHash("sha256").update(s).digest("hex");
  const future = new Date(Date.now() + 3600_000).toISOString();
  const user = db.createUser(uniq("tokens"), "hash", "free");
  db.savePasswordReset(hash("reset-a"), user.id, future);
  db.savePasswordReset(hash("reset-b"), user.id, future);
  db.saveEmailVerification(hash("verify-a"), user.id, future);
  assert.equal(db.consumePasswordReset(hash("reset-a")), user.id);
  assert.equal(db.consumePasswordReset(hash("reset-b")), null); // sibling dead
  assert.equal(db.consumeEmailVerification(hash("verify-a")), null);

  db.savePasswordReset(hash("reset-c"), user.id, future);
  db.saveEmailVerification(hash("verify-b"), user.id, future);
  db.updatePassword(user.id, "newhash");
  assert.equal(db.consumePasswordReset(hash("reset-c")), null);
  assert.equal(db.consumeEmailVerification(hash("verify-b")), null);
});

test("6 late invoice.paid cannot overwrite charge id; real refund downgrades", async () => {
  const user = db.createUser(uniq("charge"), "hash", "starter");
  db.applySubscription(user.id, "starter", "cus_r3_ch", "sub_r3_ch");
  const now = Math.floor(Date.now() / 1000);
  await deliver("invoice.paid", { customer: "cus_r3_ch", charge: "ch_new" }, now);
  assert.equal(db.getBillingInfo(user.id)?.stripeChargeId, "ch_new");
  const late = await deliver("invoice.paid", { customer: "cus_r3_ch", charge: "ch_old" }, now - 3600);
  assert.equal(late.body.outcome, "stale_charge_event");
  assert.equal(db.getBillingInfo(user.id)?.stripeChargeId, "ch_new");
  const refund = await deliver("charge.refunded",
    { id: "ch_new", customer: "cus_r3_ch", amount: 1900, amount_refunded: 1900 }, now + 60);
  assert.equal(refund.body.outcome, "applied");
  assert.equal(db.getBillingInfo(user.id)?.plan, "free");
});

test("7 referral: only paid referred salons earn the bonus", () => {
  const host = db.createUser(uniq("refhost"), "hash", "free");
  const mule = db.createUser(uniq("mule"), "hash", "free", false, host.id);
  const raw = db.getDb();
  raw.prepare("UPDATE users SET created_at = datetime('now','-60 days') WHERE id = ?").run(mule.id);
  const oldMonth = new Date(Date.now() - 60 * 86400_000).toISOString().slice(0, 7);
  raw.prepare("INSERT INTO usage (user_id, month, count) VALUES (?, ?, 3)").run(mule.id, oldMonth);
  assert.equal(db.referralBonus(host.id), 0); // ancient usage earns nothing
  const thisMonth = new Date().toISOString().slice(0, 7);
  raw.prepare("INSERT INTO usage (user_id, month, count) VALUES (?, ?, 1) ON CONFLICT(user_id, month) DO UPDATE SET count = 1")
    .run(mule.id, thisMonth);
  // Seasoned free alt accounts no longer farm a permanent bonus: only a
  // referred salon on a paid plan counts.
  assert.equal(db.referralBonus(host.id), 0);
  raw.prepare("UPDATE users SET plan = 'starter' WHERE id = ?").run(mule.id);
  assert.equal(db.referralBonus(host.id), 5);
});

test("8 outcome events capped per user per day", () => {
  const user = db.createUser(uniq("outcomes"), "hash", "free");
  for (let i = 0; i < db.OUTCOME_DAILY_CAP; i += 1) {
    assert.equal(db.recordOutcome(user.id, "chair_filled"), true);
  }
  assert.equal(db.recordOutcome(user.id, "chair_filled"), false);
  assert.equal(db.moneyReport(user.id, 1).chairsFilled, db.OUTCOME_DAILY_CAP);
});

test("9 Chicago-evening booked uses local day and never double-counts", () => {
  const user = db.createUser(uniq("tz"), "hash", "free");
  const client = db.createClient(user.id, {
    name: "TZ", phone: "", service: "Gel", lastVisit: "2026-12-01", cycleDays: 21,
  });
  // 2026-12-23T02:00Z is Dec 22, 8pm in Chicago.
  const now = new Date("2026-12-23T02:00:00Z");
  const first = db.markClientBooked(user.id, client.id, now, "2026-12-22");
  assert.equal(first?.client.lastVisit, "2026-12-22");
  assert.equal(first?.recorded, true);
  const second = db.markClientBooked(user.id, client.id, now, "2026-12-22");
  assert.equal(second?.recorded, false);
  assert.equal(db.moneyReport(user.id, 30).clientsReturned, 1);
  assert.equal(dates.addDaysIso("2026-12-31", 1), "2027-01-01");
  assert.equal(dates.plausibleLocalToday("2020-01-01", now), null); // no backdating
  assert.equal(dates.plausibleLocalToday("2026-12-22", now), "2026-12-22");
});

test("11 listAllClients returns all 501 clients (no silent 500 cap)", () => {
  const user = db.createUser(uniq("many"), "hash", "pro");
  for (let i = 0; i < 501; i += 1) {
    db.createClient(user.id, {
      name: `Client ${i}`, phone: "", service: "Gel", lastVisit: "2026-12-01", cycleDays: 21,
    });
  }
  assert.equal(db.listClients(user.id).length, 500); // one page
  assert.equal(db.listAllClients(user.id).length, 501); // every client
  assert.equal(db.countClients(user.id), 501);
});

test("13f join stores only the ticked channel", () => {
  const salon = db.createUser(uniq("joinonly"), "hash", "free");
  const res = db.recordConsentSignup({
    salonUserId: salon.id, name: "C", phone: "+15551234567", email: "c@example.com",
    discountPercent: 10, source: "qr", doubleOptIn: false,
    smsConsent: true, emailConsent: false,
  });
  const client = db.getClient(salon.id, res.clientId);
  assert.equal(client?.phone, "+15551234567");
  assert.equal(client?.email, ""); // unticked email dropped, not stored
});
