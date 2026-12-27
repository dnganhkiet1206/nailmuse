import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import {
  buildSecondTouchText,
  secondTouchQueue,
} from "../src/lib/rescueFollowUp.ts";
import { inSegment } from "../src/lib/rebook-segments.ts";
import { rescueTextable } from "../src/lib/januaryRescue.ts";

process.env.NM_DB_PATH = path.join(mkdtempSync(path.join(tmpdir(), "polisha-")), "test.db");
const db = await import("../src/lib/db.ts");

const NOW = new Date("2026-12-26T12:00:00Z");
const day = 86400000;
const isoDaysAgo = (n: number) => new Date(NOW.getTime() - n * day).toISOString();
const dateDaysAgo = (n: number) => isoDaysAgo(n).slice(0, 10);

interface TestClient {
  name: string; lastVisit: string; cycleDays: number; lastContactedAt: string;
  consentSms: string; consentEmail: string; followUpSentAt: string;
}
function client(over: Partial<TestClient> = {}): TestClient {
  return {
    name: "Lan",
    lastVisit: dateDaysAgo(30),
    cycleDays: 21,
    lastContactedAt: isoDaysAgo(10),
    consentSms: "confirmed",
    consentEmail: "unknown",
    followUpSentAt: "",
    ...over,
  };
}

test("queue: texted 7-21d ago, still due, consented — most overdue first", () => {
  const rows = secondTouchQueue(
    [
      client({ name: "A", lastVisit: dateDaysAgo(24) }), // 3d overdue
      client({ name: "B", lastVisit: dateDaysAgo(40) }), // 19d overdue
      client({ name: "recent", lastContactedAt: isoDaysAgo(3) }),
      client({ name: "stale", lastContactedAt: isoDaysAgo(30) }),
      client({ name: "noconsent", consentSms: "unknown" }),
      client({ name: "optout", consentSms: "opted_out" }),
      client({ name: "visited-since", lastVisit: dateDaysAgo(5), cycleDays: 21 }),
      client({ name: "not-due", lastVisit: dateDaysAgo(20), cycleDays: 30, lastContactedAt: isoDaysAgo(10) }),
      client({ name: "already", followUpSentAt: isoDaysAgo(2) }),
    ],
    "sms",
    NOW,
  );
  assert.deepEqual(rows.map((r) => r.client.name), ["B", "A"]);
  assert.equal(rows[0].contactedDaysAgo, 10);
});

test("queue: email consent never borrows SMS consent", () => {
  assert.equal(secondTouchQueue([client()], "email", NOW).length, 0);
  assert.equal(
    secondTouchQueue([client({ consentEmail: "confirmed" })], "email", NOW).length,
    1,
  );
});

test("after follow-up, marketing segments and rescue stop this cycle", () => {
  const sent = client({ followUpSentAt: isoDaysAgo(1), lastContactedAt: isoDaysAgo(1) });
  const later = new Date(NOW.getTime() + 14 * day);
  assert.equal(inSegment(sent, "win-back", "sms", later), false);
  assert.equal(inSegment(sent, "due-soon", "sms", later), false);
  assert.equal(rescueTextable(sent, "sms", later), false);
  // Previous cycle's follow-up (before last visit) does not block.
  const prevCycle = client({ followUpSentAt: isoDaysAgo(40), lastContactedAt: "" });
  assert.equal(rescueTextable(prevCycle, "sms", NOW), true);
});

test("text: real times only, stop promise, STOP, no discount/deposit/gift card", () => {
  const withTimes = buildSecondTouchText({
    salon: "Polisha Nails",
    clientName: "Lan Nguyen",
    service: "gel fill",
    timeA: "Thu 2pm",
    timeB: "Fri 11am",
    bookingLink: "https://example.com/book",
    channel: "sms",
  });
  assert.match(withTimes, /Hi Lan!/);
  assert.match(withTimes, /Thu 2pm or Fri 11am/);
  assert.match(withTimes, /won't keep nudging/);
  assert.match(withTimes, /Reply STOP to opt out\./);
  assert.doesNotMatch(withTimes, /% off|discount|deposit|gift card|prepay/i);

  const bare = buildSecondTouchText({ salon: "", clientName: "", channel: "email" });
  assert.doesNotMatch(bare, /still have/);
  assert.match(bare, /Reply to this email to unsubscribe\./);
});

test("db: markFollowUpSent records once per cycle; booking resets it", () => {
  const user = db.createUser("second-touch@example.com", "hash");
  const other = db.createUser("second-touch-other@example.com", "hash");
  const c = db.createClient(user.id, {
    name: "Mai",
    phone: "555",
    service: "gel",
    lastVisit: dateDaysAgo(30),
    cycleDays: 21,
  });
  assert.equal(c.followUpSentAt, "");
  const r1 = db.markFollowUpSent(user.id, c.id, NOW);
  assert.equal(r1?.recorded, true);
  assert.equal(r1?.client.followUpSentAt, NOW.toISOString());
  assert.equal(r1?.client.lastContactedAt, NOW.toISOString());
  // Double tap / third nudge attempt: no overwrite.
  const r2 = db.markFollowUpSent(user.id, c.id, new Date(NOW.getTime() + day));
  assert.equal(r2?.recorded, false);
  assert.equal(r2?.client.followUpSentAt, NOW.toISOString());
  assert.equal(db.markFollowUpSent(other.id, c.id, NOW), null);
  // Booking starts a fresh cycle.
  const booked = db.markClientBooked(user.id, c.id, NOW);
  assert.equal(booked?.client.followUpSentAt, "");
  assert.equal(booked?.client.lastContactedAt, "");
});
