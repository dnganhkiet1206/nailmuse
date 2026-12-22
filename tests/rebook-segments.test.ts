import assert from "node:assert/strict";
import { test } from "node:test";
import {
  dueDaysFor,
  inSegment,
  isRecentlyContacted,
  segmentClients,
  segmentCounts,
  type SegmentClient,
} from "../src/lib/rebook-segments.ts";

const NOW = new Date("2026-12-22T12:00:00Z");

function client(overrides: Partial<SegmentClient> = {}): SegmentClient {
  return {
    lastVisit: "2026-12-01", // +21d cycle = due 2026-12-22 (today)
    cycleDays: 21,
    lastContactedAt: "",
    consentSms: "confirmed",
    consentEmail: "unknown",
    consentSmsAt: "2026-11-01T12:00:00Z",
    consentEmailAt: "",
    consentAt: "2026-11-01T12:00:00Z",
    ...overrides,
  };
}

test("due-soon covers due in 3 days through a week overdue, win-back beyond", () => {
  assert.equal(dueDaysFor(client(), NOW), 0);
  assert.ok(inSegment(client({ lastVisit: "2026-12-04" }), "due-soon", "sms", NOW)); // due in 3d
  assert.ok(!inSegment(client({ lastVisit: "2026-12-05" }), "due-soon", "sms", NOW)); // due in 4d
  assert.ok(inSegment(client({ lastVisit: "2026-11-24" }), "due-soon", "sms", NOW)); // 7d overdue
  const lapsed = client({ lastVisit: "2026-11-23" }); // 8d overdue
  assert.ok(!inSegment(lapsed, "due-soon", "sms", NOW));
  assert.ok(inSegment(lapsed, "win-back", "sms", NOW));
  assert.ok(!inSegment(client(), "win-back", "sms", NOW));
});

test("marketing segments always AND confirmed consent on the selected channel", () => {
  const smsOnly = client({ lastVisit: "2026-11-01" }); // win-back timing
  assert.ok(inSegment(smsOnly, "win-back", "sms", NOW));
  // SMS consent never implies email consent.
  assert.ok(!inSegment(smsOnly, "win-back", "email", NOW));
  for (const status of ["unknown", "pending", "opted_out", undefined]) {
    const c = client({ consentSms: status });
    assert.ok(!inSegment(c, "due-soon", "sms", NOW), String(status));
    assert.ok(!inSegment(c, "new-consent", "sms", NOW), String(status));
  }
  const emailOnly = client({
    consentSms: "unknown",
    consentEmail: "confirmed",
    consentEmailAt: "2026-12-20T12:00:00Z",
  });
  assert.ok(inSegment(emailOnly, "due-soon", "email", NOW));
  assert.ok(!inSegment(emailOnly, "due-soon", "sms", NOW));
});

test("recently reminded clients are excluded from every marketing segment", () => {
  const reminded = client({
    lastVisit: "2026-11-01",
    lastContactedAt: "2026-12-20T12:00:00Z", // 2 days ago
    consentSmsAt: "2026-12-21T12:00:00Z",
  });
  assert.ok(isRecentlyContacted(reminded, NOW));
  for (const segment of ["new-consent", "due-soon", "win-back"] as const) {
    assert.ok(!inSegment(reminded, segment, "sms", NOW), segment);
  }
  // Exactly 7 days ago is no longer "recent".
  const weekAgo = client({ lastContactedAt: "2026-12-15T12:00:00Z" });
  assert.ok(!isRecentlyContacted(weekAgo, NOW));
  assert.ok(inSegment(weekAgo, "due-soon", "sms", NOW));
  // Garbage / future timestamps never crash and future counts as not recent.
  assert.ok(!isRecentlyContacted(client({ lastContactedAt: "junk" }), NOW));
});

test("new-consent is the 14 days after channel consent, per channel", () => {
  const fresh = client({ consentSmsAt: "2026-12-15T12:00:00Z" });
  assert.ok(inSegment(fresh, "new-consent", "sms", NOW));
  const edge = client({ consentSmsAt: "2026-12-08T12:00:00Z" }); // exactly 14d
  assert.ok(inSegment(edge, "new-consent", "sms", NOW));
  const stale = client({ consentSmsAt: "2026-12-07T12:00:00Z" }); // 15d
  assert.ok(!inSegment(stale, "new-consent", "sms", NOW));
  // Falls back to overall consentAt when channel timestamp is missing.
  const legacy = client({ consentSmsAt: "", consentAt: "2026-12-21T12:00:00Z" });
  assert.ok(inSegment(legacy, "new-consent", "sms", NOW));
  // No timestamp at all: not claimed as new.
  const unknown = client({ consentSmsAt: "", consentAt: "" });
  assert.ok(!inSegment(unknown, "new-consent", "sms", NOW));
});

test("no-consent is an invite list: unknown/pending only, never opted out", () => {
  assert.ok(inSegment(client({ consentSms: "unknown" }), "no-consent", "sms", NOW));
  assert.ok(inSegment(client({ consentSms: "pending" }), "no-consent", "sms", NOW));
  assert.ok(!inSegment(client({ consentSms: "opted_out" }), "no-consent", "sms", NOW));
  assert.ok(!inSegment(client({ consentSms: "confirmed" }), "no-consent", "sms", NOW));
  // Channel-specific: confirmed SMS + unknown email = invite for email only.
  const c = client();
  assert.ok(!inSegment(c, "no-consent", "sms", NOW));
  assert.ok(inSegment(c, "no-consent", "email", NOW));
});

test("counts and filtering agree; all returns everyone untouched", () => {
  const clients = [
    client(), // due today, sms confirmed (old consent)
    client({ lastVisit: "2026-11-01", consentSmsAt: "2026-12-21T12:00:00Z" }), // win-back + new
    client({ consentSms: "unknown" }), // invite list
    client({ consentSms: "opted_out" }), // nowhere
    client({ lastContactedAt: "2026-12-22T11:00:00Z" }), // due but reminded
  ];
  const counts = segmentCounts(clients, "sms", NOW);
  assert.deepEqual(counts, {
    all: 5,
    "new-consent": 1,
    "due-soon": 1,
    "win-back": 1,
    "no-consent": 1,
  });
  assert.equal(segmentClients(clients, "all", "sms", NOW).length, 5);
  assert.equal(segmentClients(clients, "win-back", "sms", NOW)[0], clients[1]);
});

test("invalid visit dates never land in timed segments", () => {
  const broken = client({ lastVisit: "not-a-date" });
  assert.ok(Number.isNaN(dueDaysFor(broken, NOW)));
  assert.ok(!inSegment(broken, "due-soon", "sms", NOW));
  assert.ok(!inSegment(broken, "win-back", "sms", NOW));
});
