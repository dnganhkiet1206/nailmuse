import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

process.env.NM_DB_PATH = path.join(
  mkdtempSync(path.join(tmpdir(), "nm-verify-")),
  "test.db",
);

const db = await import("../src/lib/db.ts");
const { aiRequiresVerification } = await import("../src/lib/email.ts");

test("verification token consumes once and marks email verified", () => {
  const user = db.createUser("owner@luxenails.example", "hash", "free");
  assert.equal(user.emailVerified, false);
  const token = "a".repeat(64);
  const hash = createHash("sha256").update(token).digest("hex");
  db.saveEmailVerification(
    hash,
    user.id,
    new Date(Date.now() + 60_000).toISOString(),
  );
  assert.equal(db.consumeEmailVerification(hash), user.id);
  assert.equal(db.getUserById(user.id)?.emailVerified, true);
  assert.equal(db.consumeEmailVerification(hash), null);
});

test("expired verification token is rejected", () => {
  const user = db.createUser("two@luxenails.example", "hash", "free");
  const hash = createHash("sha256").update("b".repeat(64)).digest("hex");
  db.saveEmailVerification(
    hash,
    user.id,
    new Date(Date.now() - 1000).toISOString(),
  );
  assert.equal(db.consumeEmailVerification(hash), null);
  assert.equal(db.getUserById(user.id)?.emailVerified, false);
});

test("AI verification gate only applies when email is configured", () => {
  const prevKey = process.env.RESEND_API_KEY;
  const prevFrom = process.env.EMAIL_FROM;
  try {
    delete process.env.RESEND_API_KEY;
    delete process.env.EMAIL_FROM;
    assert.equal(aiRequiresVerification(false), false);
    process.env.RESEND_API_KEY = "re_test";
    process.env.EMAIL_FROM = "Polisha AI <hello@example.com>";
    assert.equal(aiRequiresVerification(false), true);
    assert.equal(aiRequiresVerification(true), false);
  } finally {
    if (prevKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = prevKey;
    if (prevFrom === undefined) delete process.env.EMAIL_FROM;
    else process.env.EMAIL_FROM = prevFrom;
  }
});
