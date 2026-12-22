import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { referralBonusFor } from "../src/lib/plans.ts";

process.env.NM_DB_PATH = path.join(
  mkdtempSync(path.join(tmpdir(), "nm-referral-")),
  "test.db",
);
delete process.env.RESEND_API_KEY;
delete process.env.EMAIL_FROM;

const db = await import("../src/lib/db.ts");

test("give-get bonus math caps the total bonus as advertised", () => {
  assert.equal(referralBonusFor({ eligibleReferrals: 0, wasReferred: false }), 0);
  assert.equal(referralBonusFor({ eligibleReferrals: 1, wasReferred: false }), 5);
  assert.equal(referralBonusFor({ eligibleReferrals: 0, wasReferred: true }), 5);
  assert.equal(referralBonusFor({ eligibleReferrals: 99, wasReferred: true }), 20);
  assert.equal(referralBonusFor({ eligibleReferrals: -3, wasReferred: false }), 0);
});

test("both salons earn bonus generations, guests never do", () => {
  const referrer = db.createUser("referrer@salon.example", "hash", "free");
  const invited = db.createUser(
    "invited@salon.example",
    "hash",
    "free",
    false,
    referrer.id,
  );
  const guest = db.createUser("guest@salon.example", "hash", "demo", true, referrer.id);

  // Email sending is not configured, so verification cannot gate the bonus.
  assert.equal(db.referralBonus(referrer.id), 5);
  assert.equal(db.referralBonus(invited.id), 5);
  assert.equal(db.referralBonus(guest.id), 0);
  assert.equal(db.effectiveMonthlyLimit(referrer.id, "free"), 12);
  assert.equal(db.effectiveMonthlyLimit(invited.id, "starter"), 35);
});

test("unverified referrals stop counting once email sending is on", () => {
  const referrer = db.createUser("host@salon.example", "hash", "free");
  db.createUser("pending@salon.example", "hash", "free", false, referrer.id);
  process.env.RESEND_API_KEY = "test-key";
  process.env.EMAIL_FROM = "Polisha <hello@polisha.example>";
  try {
    assert.equal(db.referralBonus(referrer.id), 0);
  } finally {
    delete process.env.RESEND_API_KEY;
    delete process.env.EMAIL_FROM;
  }
  assert.equal(db.referralBonus(referrer.id), 5);
});
