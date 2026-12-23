import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

process.env.NM_DB_PATH = path.join(mkdtempSync(path.join(tmpdir(), "polisha-")), "test.db");
const db = await import("../src/lib/db.ts");

const NOW = new Date("2026-12-22T12:00:00Z");
function daysAgo(n: number): string {
  return new Date(NOW.getTime() - n * 86400000).toISOString().slice(0, 10);
}

test("booked tap records rescue bucket into money report without double counting", () => {
  const user = db.createUser("rescue@example.com", "hash");
  db.setAvgTicketCents(user.id, 5500);
  const lapsed = db.createClient(user.id, { name: "Lan", phone: "555", service: "gel", lastVisit: daysAgo(70), cycleDays: 18 });
  const due = db.createClient(user.id, { name: "Mai", phone: "556", service: "dip", lastVisit: daysAgo(25), cycleDays: 25 });

  const r1 = db.markClientBooked(user.id, lapsed.id, NOW);
  assert.equal(r1?.bucket, "lapsed");
  assert.equal(r1?.recorded, true);
  assert.equal(r1?.client.lastVisit, "2026-12-22");
  const r2 = db.markClientBooked(user.id, due.id, NOW);
  assert.equal(r2?.bucket, "due");

  // Double tap same day: no second outcome.
  const again = db.markClientBooked(user.id, lapsed.id, NOW);
  assert.equal(again?.recorded, false);

  const report = db.moneyReport(user.id, 30);
  assert.equal(report.clientsReturned, 2);
  assert.equal(report.rescueBooked.lapsed, 1);
  assert.equal(report.rescueBooked.due, 1);
  assert.equal(report.rescueBooked.prebook, 0);
  assert.equal(report.estimatedGrossCents, 2 * 5500);
});

test("booked outside rescue buckets counts as returned, no bucket; other user isolated", () => {
  const user = db.createUser("plain@example.com", "hash");
  const other = db.createUser("other2@example.com", "hash");
  const c = db.createClient(user.id, { name: "Hoa", phone: "557", service: "gel", lastVisit: daysAgo(120), cycleDays: 18 });
  const r = db.markClientBooked(user.id, c.id, NOW);
  assert.equal(r?.bucket, null);
  assert.equal(r?.recorded, true);
  assert.equal(db.markClientBooked(other.id, c.id, NOW), null);
  const report = db.moneyReport(user.id, 30);
  assert.equal(report.clientsReturned, 1);
  assert.deepEqual(Object.values(report.rescueBooked), [0, 0, 0, 0]);
  assert.equal(db.moneyReport(other.id, 30).clientsReturned, 0);
});
