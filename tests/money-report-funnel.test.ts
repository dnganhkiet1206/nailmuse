import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

process.env.NM_DB_PATH = path.join(mkdtempSync(path.join(tmpdir(), "polisha-")), "test.db");

const db = await import("../src/lib/db.ts");

test("money report counts real outcomes and estimates kept money", () => {
  const user = db.createUser("owner@example.com", "hash");
  db.setAvgTicketCents(user.id, 4500);
  db.recordOutcome(user.id, "chair_filled");
  db.recordOutcome(user.id, "chair_filled");
  db.recordOutcome(user.id, "client_returned");
  db.recordOutcome(user.id, "review_received");
  const report = db.moneyReport(user.id, 30);
  assert.equal(report.chairsFilled, 2);
  assert.equal(report.clientsReturned, 1);
  assert.equal(report.reviewsReceived, 1);
  assert.equal(report.postsPublished, 0);
  assert.equal(report.estimatedGrossCents, 3 * 4500);
});

test("funnel records signup and activation steps for admin", () => {
  const stats = db.adminStats();
  const byStep = Object.fromEntries(stats.funnel.map((f) => [f.step, f]));
  assert.ok(byStep.signup.users >= 1);
  assert.equal(byStep.signup.conversionFromPrevious, null);
  assert.ok("upgraded" in byStep);
});

test("outcomes are isolated per user", () => {
  const other = db.createUser("other@example.com", "hash");
  const report = db.moneyReport(other.id, 30);
  assert.equal(report.chairsFilled, 0);
  assert.equal(report.estimatedGrossCents, 0);
});
