import assert from "node:assert/strict";
import { test } from "node:test";
import { cycleForService, inferServiceCycle } from "../src/lib/serviceCycles.ts";
import {
  buildRescueText,
  perkMarginWarning,
  rescueBucketFor,
  rescueClients,
  rescueSummary,
} from "../src/lib/januaryRescue.ts";
import {
  activationNextHref,
  freeToolSignupHref,
  sanitizeSalonParam,
} from "../src/lib/freeToolActivation.ts";
import { previewClientImport } from "../src/lib/clientImport.ts";
import type { SegmentClient } from "../src/lib/rebook-segments.ts";

const NOW = new Date("2026-12-22T12:00:00Z");
function client(overrides: Partial<SegmentClient> = {}): SegmentClient {
  return {
    lastVisit: "2026-12-04", // gel 18d -> due 2026-12-22
    cycleDays: 18,
    lastContactedAt: "",
    consentSms: "confirmed",
    consentEmail: "unknown",
    ...overrides,
  };
}

test("service cycles: gel/acrylic 2-3wk, dip 3-4wk, pedicure longer, EN+VI", () => {
  assert.equal(inferServiceCycle("Gel manicure")?.days, 18);
  assert.equal(inferServiceCycle("sơn gel")?.days, 18);
  assert.equal(inferServiceCycle("son gel")?.days, 18);
  assert.equal(inferServiceCycle("Acrylic fill")?.days, 18);
  assert.equal(inferServiceCycle("đắp bột")?.days, 18);
  assert.equal(inferServiceCycle("dap bot")?.days, 18);
  assert.equal(inferServiceCycle("Dip powder")?.days, 25);
  assert.equal(inferServiceCycle("bột nhúng")?.days, 25);
  assert.equal(inferServiceCycle("Gel-X set")?.days, 21);
  assert.equal(inferServiceCycle("Builder gel")?.days, 21);
  assert.equal(inferServiceCycle("Pedicure")?.days, 35);
  assert.equal(inferServiceCycle("chân nước")?.days, 35);
  assert.equal(inferServiceCycle("Nail art") , null);
  assert.equal(cycleForService("something odd", 14), 14);
  assert.equal(cycleForService("", 99), 21);
});

test("import assigns per-row service cycles, fallback for unknown", () => {
  const preview = previewClientImport(
    "Anna, dip powder, 2026-12-01\nBeth, gel, 2026-12-01\nCara, mystery, 2026-12-01\nDan, pedicure, 2026-12-01",
    "2026-12-22",
    14,
  );
  assert.deepEqual(preview.clients.map((c) => c.cycleDays), [25, 18, 14, 35]);
});

test("rescue buckets: prebook / due / overdue / lapsed 60-90, one bucket each", () => {
  assert.equal(rescueBucketFor(client({ lastVisit: "2026-12-20", cycleDays: 21 }), NOW), "prebook");
  assert.equal(rescueBucketFor(client(), NOW), "due");
  assert.equal(rescueBucketFor(client({ lastVisit: "2026-11-20" }), NOW), "overdue"); // 14d late
  assert.equal(rescueBucketFor(client({ lastVisit: "2026-10-10" }), NOW), "lapsed"); // 73d gone
  assert.equal(rescueBucketFor(client({ lastVisit: "2026-09-01" }), NOW), null); // >90
  assert.equal(rescueBucketFor(client({ lastVisit: "2026-12-10", cycleDays: 35 }), NOW), "prebook");
  assert.equal(rescueBucketFor(client({ lastVisit: "junk" }), NOW), null);
});

test("rescue actionable is consent-first + 7d frequency cap; value only with owner ticket", () => {
  const clients = [
    client(), // due, consented
    client({ consentSms: "unknown" }), // due, no consent
    client({ consentSms: "opted_out" }), // due, opted out
    client({ lastContactedAt: "2026-12-21T12:00:00Z" }), // due, reminded yesterday
    client({ lastVisit: "2026-12-20", cycleDays: 21, consentSms: "unknown" }), // prebook at chair
    client({ lastVisit: "2026-10-10", consentSms: "unknown", consentEmail: "confirmed" }), // lapsed email-only
  ];
  const sms = rescueSummary(clients, "sms", NOW, 5000);
  assert.equal(sms.total.due, 4);
  assert.equal(sms.actionable.due, 1);
  assert.equal(sms.actionable.prebook, 1); // in-chair ask needs no marketing consent
  assert.equal(sms.actionable.lapsed, 0); // SMS consent never implied by email
  assert.equal(sms.valueIfBookCents.due, 5000);
  const noTicket = rescueSummary(clients, "sms", NOW, 0);
  assert.equal(noTicket.hasTicket, false);
  assert.equal(noTicket.valueIfBookCents.due, 0);
  assert.equal(rescueClients(clients, "due", "sms", NOW).length, 1);
  assert.equal(rescueClients(clients, "lapsed", "email", NOW).length, 1);
});

test("rescue text: name, two real times, owner perk, STOP; never invented discount/prepay", () => {
  const text = buildRescueText({
    bucket: "due", salon: "Luxe Nails", clientName: "Jessica M.", service: "gel fill",
    timeA: "Thu 2pm", timeB: "Fri 11am", perk: "a free accent nail",
  });
  assert.match(text, /Hi Jessica!/);
  assert.match(text, /Thu 2pm or Fri 11am/);
  assert.match(text, /free accent nail/);
  assert.match(text, /Reply STOP to opt out\.$/);
  assert.doesNotMatch(text, /% off|deposit|gift card|prepay|only \d+ left/i);
  const bare = buildRescueText({ bucket: "lapsed", salon: "", clientName: "" });
  assert.doesNotMatch(bare, /free|%|\$/i);
  assert.match(bare, /STOP/);
});

test("perk margin warning uses owner-absorbs math; real perks pass", () => {
  // $50, 20% off, 62/38: owner keeps $9 (18%) — locked PR #134 example.
  const warn = perkMarginWarning("20% off", 50, 62);
  assert.equal(warn?.discountPercent, 20);
  assert.equal(warn?.ownerKeeps, 9);
  assert.equal(warn?.ownerKeepsPercent, 18);
  assert.equal(perkMarginWarning("$10 off", 50, 60)?.ownerKeeps, 10);
  assert.equal(perkMarginWarning("a free accent nail", 50, 62), null);
  assert.equal(perkMarginWarning("", 50, 62), null);
});

test("free-tool activation carries source+salon, sanitized, lands on money action", () => {
  assert.equal(
    freeToolSignupHref("january", "Luxe Nails & Spa"),
    "/signup?from=january&salon=Luxe+Nails+%26+Spa",
  );
  assert.equal(freeToolSignupHref("slow-day", ""), "/signup?from=slow-day");
  assert.equal(activationNextHref("january"), "/app/rebook?rescue=due");
  assert.equal(activationNextHref("win-back"), "/app/rebook?rescue=lapsed");
  assert.equal(activationNextHref("evil"), null);
  assert.equal(sanitizeSalonParam('<script>"x"</script>'), "scriptx/script");
  assert.equal(sanitizeSalonParam("  Luxe   Nails "), "Luxe Nails");
});

test("post-signup preserves activation and plan through welcome", async () => {
  const { postSignupHref, activationNextHref } = await import("../src/lib/freeToolActivation.ts");
  assert.equal(postSignupHref("january", null), "/app/welcome?from=january");
  assert.equal(postSignupHref("referral", "pro"), "/app/welcome?from=referral&plan=pro");
  assert.equal(postSignupHref("evil", "enterprise"), "/app/welcome");
  assert.equal(activationNextHref("cancellation"), "/app/campaigns?type=cancellation_fill");
  assert.equal(activationNextHref("review"), "/app/reviews");
});

test("perk warning: percent wording warns, priced perk does not", () => {
  assert.equal(perkMarginWarning("20 percent off", 50, 62)?.ownerKeeps, 9);
  assert.equal(perkMarginWarning("$5 accent nail", 50, 62), null);
});

test("rescue email copy has unsubscribe language, never SMS STOP", () => {
  const email = buildRescueText({
    bucket: "due", salon: "Luxe Nails", clientName: "Anna",
    service: "gel fill", timeA: "Thu 2pm", channel: "email",
  });
  assert.match(email, /Reply to this email to unsubscribe\.$/);
  assert.doesNotMatch(email, /STOP/);
});
