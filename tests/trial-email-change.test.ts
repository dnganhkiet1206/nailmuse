import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

process.env.NM_DB_PATH = path.join(
  mkdtempSync(path.join(tmpdir(), "nm-trial-email-")),
  "test.db",
);

const db = await import("../src/lib/db.ts");
const { canonicalEmailForTrial, trialEmailHash } = await import(
  "../src/lib/trial.ts"
);
const { buildCheckoutParams } = await import("../src/lib/stripe.ts");
const {
  createEmailChangeToken,
  emailChangeTokenHash,
  verifyEmailChangeToken,
  EMAIL_CHANGE_MINUTES,
} = await import("../src/lib/emailChange.ts");
const {
  emailChangeConfirmEmail,
  emailChangeRequestedNotice,
  emailChangedNotice,
} = await import("../src/lib/emailTemplates.ts");

const SECRET = "test-signing-secret";

function pendingChange(userId: number, newEmail: string, locale = "en") {
  const { token, tokenHash, expiresAt } = createEmailChangeToken(
    userId,
    newEmail,
    SECRET,
  );
  db.saveEmailChange(tokenHash, userId, newEmail, locale, expiresAt);
  return token;
}

function consume(token: string) {
  const payload = verifyEmailChangeToken(token, SECRET);
  assert.ok(payload, "token should verify");
  return db.consumeEmailChange(
    emailChangeTokenHash(token),
    payload.userId,
    payload.newEmail,
  );
}

// ---------- Trial canonicalization ----------

test("canonical email folds case, plus-tags and Gmail dots", () => {
  assert.equal(
    canonicalEmailForTrial("  Owner+promo@LuxeNails.com "),
    "owner@luxenails.com",
  );
  assert.equal(
    canonicalEmailForTrial("o.w.n.e.r+test@googlemail.com"),
    "owner@gmail.com",
  );
  assert.equal(canonicalEmailForTrial("owner@gmail.com"), "owner@gmail.com");
  // Dots are significant outside Gmail: do not merge distinct inboxes.
  assert.equal(
    canonicalEmailForTrial("o.wner@luxenails.com"),
    "o.wner@luxenails.com",
  );
  assert.equal(
    trialEmailHash("Owner+1@Gmail.com"),
    trialEmailHash("o.wner@googlemail.com"),
  );
  assert.notEqual(
    trialEmailHash("owner@luxenails.com"),
    trialEmailHash("other@luxenails.com"),
  );
});

// ---------- Trial once ----------

test("trial is stamped once and survives cancellation", () => {
  const user = db.createUser("trial-cancel@example.com", "hash", "free");
  assert.equal(db.hasUsedTrial(user.id, user.email), false);
  db.markTrialUsed(user.id);
  assert.equal(db.hasUsedTrial(user.id, user.email), true);
  assert.ok(db.getBillingInfo(user.id)?.trialUsedAt);
  // Simulate subscribe -> cancel (webhook drops plan + subscription id).
  db.applySubscription(user.id, "starter", "cus_1", "sub_1");
  db.applySubscription(user.id, "free", "cus_1", "");
  assert.equal(db.getUserById(user.id)?.plan, "free");
  assert.equal(db.hasUsedTrial(user.id, user.email), true);
  // Idempotent: a second stamp keeps the first timestamp.
  const first = db.getBillingInfo(user.id)?.trialUsedAt;
  db.markTrialUsed(user.id);
  assert.equal(db.getBillingInfo(user.id)?.trialUsedAt, first);
});

test("trial follows the email identity across deletion and aliases", () => {
  const user = db.createUser("farm.me@gmail.com", "hash", "free");
  db.markTrialUsed(user.id);
  db.deleteUser(user.id);
  // Same inbox, new account, alias spellings: still no second trial.
  const reborn = db.createUser("farmme+again@googlemail.com", "hash", "free");
  assert.equal(db.hasUsedTrial(reborn.id, reborn.email), true);
  const different = db.createUser("someone-else@example.com", "hash", "free");
  assert.equal(db.hasUsedTrial(different.id, different.email), false);
});

test("checkout params attach the trial only when eligible days are passed", () => {
  const base = {
    customerId: "cus_1",
    priceId: "price_1",
    userId: 7,
    plan: "starter",
    successUrl: "https://example.com/ok",
    cancelUrl: "https://example.com/no",
    reservationId: "res-1",
    expiresAt: 1893456000,
  };
  const withTrial = buildCheckoutParams({ ...base, trialPeriodDays: 14 });
  assert.equal(withTrial["subscription_data[trial_period_days]"], "14");
  assert.equal(withTrial["metadata[trial_days]"], "14");

  const noTrial = buildCheckoutParams({ ...base, trialPeriodDays: 0 });
  assert.equal("subscription_data[trial_period_days]" in noTrial, false);
  assert.equal(noTrial["metadata[trial_days]"], "0");
});

// ---------- Email-change token ----------

test("signed email-change token verifies, tampering and expiry fail", () => {
  const { token } = createEmailChangeToken(42, "new@example.com", SECRET);
  const payload = verifyEmailChangeToken(token, SECRET);
  assert.equal(payload?.userId, 42);
  assert.equal(payload?.newEmail, "new@example.com");

  // Wrong secret, forged payload, garbage: all rejected the same way.
  assert.equal(verifyEmailChangeToken(token, "other-secret"), null);
  const [v, , sig] = token.split(".");
  const forgedPayload = Buffer.from(
    JSON.stringify({ v: 1, uid: 1, email: "victim@example.com", exp: Date.now() + 60_000, nonce: "x" }),
  ).toString("base64url");
  assert.equal(verifyEmailChangeToken(`${v}.${forgedPayload}.${sig}`, SECRET), null);
  assert.equal(verifyEmailChangeToken("not-a-token", SECRET), null);
  assert.equal(verifyEmailChangeToken("", SECRET), null);

  // Expired: minted in the past beyond the lifetime.
  const past = Date.now() - (EMAIL_CHANGE_MINUTES + 1) * 60 * 1000;
  const { token: stale } = createEmailChangeToken(42, "new@example.com", SECRET, past);
  assert.equal(verifyEmailChangeToken(stale, SECRET), null);
});

// ---------- Email-change consume ----------

test("email only changes on confirm; sessions die; replay fails", () => {
  const user = db.createUser("before@example.com", "hash", "free");
  db.saveSession("session-hash-1", user.id, new Date(Date.now() + 60_000).toISOString());
  const token = pendingChange(user.id, "after@example.com", "vi");
  // Nothing changed until the link is confirmed.
  assert.equal(db.getUserById(user.id)?.email, "before@example.com");

  const result = consume(token);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.oldEmail, "before@example.com");
    assert.equal(result.newEmail, "after@example.com");
    assert.equal(result.locale, "vi");
  }
  const updated = db.getUserById(user.id);
  assert.equal(updated?.email, "after@example.com");
  assert.equal(updated?.emailVerified, true);
  assert.equal(db.getUserBySession("session-hash-1"), null);
  // Single-use: replaying the same link does nothing.
  assert.deepEqual(consume(token), { ok: false, reason: "invalid" });
});

test("newer email-change request revokes the older link", () => {
  const user = db.createUser("revoke@example.com", "hash", "free");
  const first = pendingChange(user.id, "first-choice@example.com");
  const second = pendingChange(user.id, "second-choice@example.com");
  assert.deepEqual(consume(first), { ok: false, reason: "invalid" });
  assert.equal(consume(second).ok, true);
  assert.equal(db.getUserById(user.id)?.email, "second-choice@example.com");
});

test("duplicate email claimed after the link was sent blocks the change", () => {
  const user = db.createUser("dup-owner@example.com", "hash", "free");
  const token = pendingChange(user.id, "contested@example.com");
  db.createUser("Contested@example.com", "hash", "free");
  assert.deepEqual(consume(token), { ok: false, reason: "email_taken" });
  assert.equal(db.getUserById(user.id)?.email, "dup-owner@example.com");
  // The dead link stays dead.
  assert.deepEqual(consume(token), { ok: false, reason: "invalid" });
});

test("expired stored link and mismatched payload are rejected", () => {
  const user = db.createUser("expiry@example.com", "hash", "free");
  const { token, tokenHash } = createEmailChangeToken(
    user.id,
    "fresh@example.com",
    SECRET,
  );
  db.saveEmailChange(
    tokenHash,
    user.id,
    "fresh@example.com",
    "en",
    new Date(Date.now() - 1000).toISOString(),
  );
  assert.deepEqual(consume(token), { ok: false, reason: "invalid" });
  assert.equal(db.getUserById(user.id)?.email, "expiry@example.com");

  // A valid signature for one email cannot consume a row for another.
  const other = pendingChange(user.id, "real-target@example.com");
  const payload = verifyEmailChangeToken(other, SECRET);
  assert.ok(payload);
  assert.deepEqual(
    db.consumeEmailChange(emailChangeTokenHash(other), payload.userId, "attacker@example.com"),
    { ok: false, reason: "invalid" },
  );
  assert.deepEqual(
    db.consumeEmailChange(emailChangeTokenHash(other), payload.userId + 999, payload.newEmail),
    { ok: false, reason: "invalid" },
  );
});

test("guest (demo) accounts cannot complete an email change", () => {
  const guest = db.createUser("demo+abc123@polisha.app", "hash", "demo", true);
  const token = pendingChange(guest.id, "real@example.com");
  assert.deepEqual(consume(token), { ok: false, reason: "invalid" });
  assert.equal(db.getUserById(guest.id)?.email, "demo+abc123@polisha.app");
});

test("used trial follows the account to the new email", () => {
  const user = db.createUser("trial-move@example.com", "hash", "free");
  db.markTrialUsed(user.id);
  const token = pendingChange(user.id, "trial-moved@example.com");
  assert.equal(consume(token).ok, true);
  assert.equal(db.hasUsedTrial(user.id, "trial-moved@example.com"), true);
  // Even deleting and re-signing-up with the NEW email gets no trial.
  db.deleteUser(user.id);
  const reborn = db.createUser("trial-moved+tag@example.com", "hash", "free");
  assert.equal(db.hasUsedTrial(reborn.id, reborn.email), true);
});

test("app secret is stable per install", () => {
  const a = db.getOrCreateAppSecret("email_change_signing");
  const b = db.getOrCreateAppSecret("email_change_signing");
  assert.equal(a, b);
  assert.ok(a.length >= 32);
});

// ---------- Email copy EN/VI ----------

test("email-change templates carry link, expiry and addresses in EN and VI", () => {
  for (const locale of ["en", "vi"] as const) {
    const confirm = emailChangeConfirmEmail(
      locale,
      "https://example.com/change-email?token=abc",
      60,
      "old@example.com",
    );
    assert.match(confirm.text, /change-email\?token=abc/);
    assert.match(confirm.text, /60/);
    assert.match(confirm.text, /old@example\.com/);
    const requested = emailChangeRequestedNotice(locale, "new@example.com", 60);
    assert.match(requested.text, /new@example\.com/);
    const changed = emailChangedNotice(locale, "new@example.com");
    assert.match(changed.text, /new@example\.com/);
    assert.notEqual(confirm.subject, "");
  }
  assert.notEqual(
    emailChangeConfirmEmail("en", "x", 60, "a@b.co").subject,
    emailChangeConfirmEmail("vi", "x", 60, "a@b.co").subject,
  );
});

test("settings and auth dictionaries cover email change + trial in EN and VI", async () => {
  const { getSettingsDictionary } = await import(
    "../src/lib/messages/settings.ts"
  );
  const { getAuthDictionary } = await import("../src/lib/messages/auth.ts");
  const { apiErrorText } = await import("../src/lib/messages/common.ts");
  for (const locale of ["en", "vi"] as const) {
    const s = getSettingsDictionary(locale);
    assert.ok(s.email.title && s.email.body && s.email.send);
    assert.match(s.email.sent("new@example.com", 60), /new@example\.com/);
    assert.match(s.account.trialNoteEligible, /14/);
    assert.match(s.account.trialNoteUsed, /14/);
    const a = getAuthDictionary(locale);
    assert.match(a.changeEmail.body("new@example.com"), /new@example\.com/);
    assert.ok(a.changeEmail.confirm && a.changeEmail.done("x@y.co"));
  }
  assert.notEqual(
    getSettingsDictionary("en").account.trialNoteUsed,
    getSettingsDictionary("vi").account.trialNoteUsed,
  );
  // New server errors localize instead of leaking English into the VI UI.
  assert.match(
    apiErrorText(
      "vi",
      { message: "Email changes are turned off in the demo workspace." },
      "fallback",
    ),
    /demo/,
  );
  assert.notEqual(
    apiErrorText(
      "vi",
      {
        message:
          "Email sending is not set up yet, so your account email can't be changed right now.",
      },
      "fallback",
    ),
    "Email sending is not set up yet, so your account email can't be changed right now.",
  );
});
