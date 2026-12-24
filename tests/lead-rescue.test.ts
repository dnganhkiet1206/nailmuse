import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import {
  buildLeadMessage,
  leadAgeDays,
  leadDedupeKey,
  leadNextDueDate,
  leadQueueToday,
  leadWaiting,
  type Lead,
} from "../src/lib/leadRescue.ts";
import { activationNextHref } from "../src/lib/freeToolActivation.ts";
import { buildLeadsCsv } from "../src/lib/csv.ts";
import { entitlementsFor } from "../src/lib/plans.ts";

const TODAY = "2026-12-24";
let nextId = 1;
function lead(overrides: Partial<Lead>): Lead {
  return {
    id: nextId++,
    name: "Mai",
    channel: "instagram",
    contact: "@mai",
    service: "gel-X set",
    priceText: "$55",
    openTimes: "Thu 2pm",
    status: "open",
    touches: 0,
    askedDate: TODAY,
    nextDueDate: TODAY,
    lastTouchedDate: "",
    createdAt: "",
    updatedAt: "",
    ...overrides,
  };
}

test("today queue: fresh unanswered first, then by touches and age; closed/opted-out/exhausted never queue", () => {
  const freshOld = lead({ name: "FreshOld", askedDate: "2026-12-20", nextDueDate: "2026-12-20" });
  const freshNew = lead({ name: "FreshNew", askedDate: TODAY });
  const nudged = lead({ name: "Nudged", touches: 1, askedDate: "2026-12-18", nextDueDate: "2026-12-23" });
  const lastHello = lead({ name: "LastHello", touches: 2, askedDate: "2026-12-15", nextDueDate: "2026-12-24" });
  const waitingLead = lead({ name: "Waiting", touches: 1, nextDueDate: "2026-12-25" });
  const booked = lead({ name: "Booked", status: "booked", nextDueDate: "" });
  const closed = lead({ name: "Closed", status: "closed", nextDueDate: "" });
  const optedOut = lead({ name: "Stop", status: "opted_out", nextDueDate: "" });
  const exhausted = lead({ name: "Exhausted", touches: 3, nextDueDate: TODAY });

  const all = [lastHello, nudged, freshNew, waitingLead, booked, closed, optedOut, exhausted, freshOld];
  assert.deepEqual(
    leadQueueToday(all, TODAY).map((l) => l.name),
    ["FreshOld", "FreshNew", "Nudged", "LastHello"],
  );
  assert.deepEqual(leadWaiting(all, TODAY).map((l) => l.name), ["Waiting"]);
});

test("cadence: answer now, nudge tomorrow, last hello +4d, then stop", () => {
  assert.equal(leadNextDueDate(1, TODAY), "2026-12-25");
  assert.equal(leadNextDueDate(2, TODAY), "2026-12-28");
  assert.equal(leadNextDueDate(3, TODAY), "");
  assert.equal(leadAgeDays("2026-12-20", TODAY), 4);
  assert.equal(leadAgeDays(TODAY, TODAY), 0);
});

test("dedupe key: same person + channel collapses across case/accents, contact is identity", () => {
  const a = leadDedupeKey({ name: "Mai Trần", channel: "instagram", contact: "@Mai.Nails" });
  const b = leadDedupeKey({ name: "mai tran", channel: "instagram", contact: "@mai.nails" });
  assert.equal(a, b);
  // Same handle on a different channel is a different conversation.
  assert.notEqual(a, leadDedupeKey({ name: "Mai", channel: "facebook", contact: "@mai.nails" }));
  // No contact: name + service, accent-insensitive.
  assert.equal(
    leadDedupeKey({ name: "Lan Nguyễn", channel: "call", service: "Sơn gel" }),
    leadDedupeKey({ name: "lan nguyen", channel: "call", service: "son gel" }),
  );
});

test("message: owner words only, channel-aware, STOP only on SMS, no discount/prepay", () => {
  const full = buildLeadMessage({
    salon: "Luxe Nails",
    lead: lead({ name: "Mai Tran", touches: 0 }),
    bookingLink: "https://book.example.com/luxe",
  });
  assert.ok(full.includes("Hi Mai!"), full);
  assert.ok(full.includes("thanks for messaging about a gel-X set"), full);
  assert.ok(full.includes("A gel-X set is $55 at Luxe Nails."), full);
  assert.ok(full.includes("We have Thu 2pm open."), full);
  assert.ok(!full.includes("STOP"), full); // DM thread: no fake STOP line
  assert.ok(!/deposit|prepay|gift card|membership|% off|discount/i.test(full), full);

  const blank = buildLeadMessage({
    salon: "",
    lead: lead({ name: "", service: "", priceText: "", openTimes: "", channel: "sms", touches: 0 }),
  });
  assert.ok(blank.includes("our salon"), blank);
  assert.ok(blank.includes("Send us a photo"), blank);
  assert.ok(blank.endsWith("Reply STOP to opt out."), blank);
  assert.ok(!/\$\d|\d\s*(am|pm)|gel|dip|acrylic/i.test(blank.replace("STOP", "")), blank);

  const call = buildLeadMessage({ salon: "Luxe", lead: lead({ channel: "call", touches: 0 }) });
  assert.ok(call.includes("thanks for calling"), call);

  const nudge = buildLeadMessage({ salon: "Luxe", lead: lead({ touches: 1 }) });
  assert.ok(nudge.includes("floating this back up"), nudge);
  const last = buildLeadMessage({ salon: "Luxe", lead: lead({ touches: 2 }) });
  assert.ok(last.includes("ball in your court"), last);
});

test("plan caps: free is bounded, paid scales; activation lands on the queue", () => {
  assert.equal(entitlementsFor("free").maxOpenLeads, 25);
  assert.ok(entitlementsFor("starter").maxOpenLeads > 25);
  assert.ok(entitlementsFor("pro").maxOpenLeads > entitlementsFor("starter").maxOpenLeads);
  assert.equal(activationNextHref("price-inquiry"), "/app/rebook#lead-rescue");
});

test("leads CSV is formula-guarded", () => {
  const csv = buildLeadsCsv([
    {
      name: "=HYPERLINK(\"x\")", channel: "sms", contact: "+1555", service: "gel",
      priceText: "$55", openTimes: "", status: "open", touches: 1,
      askedDate: TODAY, nextDueDate: "2026-12-25",
    },
  ]);
  assert.ok(csv.includes("\"'=HYPERLINK"), csv);
  assert.ok(csv.startsWith("name,channel,contact"), csv);
});

test("DB pipeline: dedupe, cadence, 3-touch stop, booked money once, opt-out wins, ownership, export/delete", async () => {
  process.env.NM_DB_PATH = path.join(
    mkdtempSync(path.join(tmpdir(), "polisha-leads-")),
    "test.db",
  );
  const db = await import("../src/lib/db.ts");
  const owner = db.createUser("leads-owner@example.com", "hash");
  const other = db.createUser("leads-other@example.com", "hash");
  db.setAvgTicketCents(owner.id, 5500);

  const created = db.createLead(owner.id, {
    name: "Mai", channel: "instagram", contact: "@mai",
    service: "gel-X set", priceText: "$55", openTimes: "Thu 2pm",
    askedDate: "2026-12-23", today: TODAY,
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  assert.equal(created.duplicate, false);
  assert.equal(created.lead.nextDueDate, TODAY); // asked yesterday → due now
  const id = created.lead.id;

  // Duplicate add (different case) returns the same lead, no second row.
  const dup = db.createLead(owner.id, {
    name: "MAI", channel: "instagram", contact: "@MAI",
    askedDate: TODAY, today: TODAY,
  });
  assert.equal(dup.ok && dup.duplicate, true);
  assert.equal(db.listLeads(owner.id).length, 1);

  // Ownership: the other salon cannot see or touch this lead.
  assert.equal(db.getLead(other.id, id), null);
  assert.deepEqual(db.markLeadSent(other.id, id, TODAY), { ok: false, error: "not_found" });
  assert.equal(db.deleteLead(other.id, id), false);

  // Touch 1 today, double-tap same day records nothing, touch 2 +4d, touch 3 closes.
  const sent1 = db.markLeadSent(owner.id, id, TODAY);
  assert.equal(sent1.ok && sent1.recorded, true);
  assert.equal(sent1.ok && sent1.lead.nextDueDate, "2026-12-25");
  const doubleTap = db.markLeadSent(owner.id, id, TODAY);
  assert.equal(doubleTap.ok && doubleTap.recorded, false);
  assert.equal(doubleTap.ok && doubleTap.lead.touches, 1);
  const sent2 = db.markLeadSent(owner.id, id, "2026-12-25");
  assert.equal(sent2.ok && sent2.lead.nextDueDate, "2026-12-29");
  const sent3 = db.markLeadSent(owner.id, id, "2026-12-29");
  assert.equal(sent3.ok && sent3.lead.touches, 3);
  assert.equal(sent3.ok && sent3.lead.status, "closed");
  assert.deepEqual(db.markLeadSent(owner.id, id, "2026-12-30"), {
    ok: false, error: "lead_not_open",
  });
  // Exhausted lead cannot be reopened into the queue.
  assert.deepEqual(db.reopenLead(owner.id, id, "2026-12-30"), {
    ok: false, error: "lead_exhausted",
  });

  // Booked from closed still counts once; second tap records nothing.
  const booked = db.markLeadBooked(owner.id, id);
  assert.equal(booked.ok && booked.recorded, true);
  const bookedAgain = db.markLeadBooked(owner.id, id);
  assert.equal(bookedAgain.ok && bookedAgain.recorded, false);
  const report = db.moneyReport(owner.id, 30);
  assert.equal(report.clientsReturned, 1);
  assert.equal(report.leadBooked, 1);
  assert.equal(report.estimatedGrossCents, 5500); // not double-counted

  // Opt-out is permanent: cannot send, cannot re-add, cannot downgrade.
  const stop = db.createLead(owner.id, {
    name: "Stop Sue", channel: "sms", contact: "(312) 555-0142",
    askedDate: TODAY, today: TODAY,
  });
  assert.equal(stop.ok, true);
  if (!stop.ok) return;
  const opted = db.closeLead(owner.id, stop.lead.id, "opted_out");
  assert.equal(opted.ok && opted.lead.status, "opted_out");
  assert.deepEqual(db.markLeadSent(owner.id, stop.lead.id, TODAY), {
    ok: false, error: "lead_not_open",
  });
  assert.deepEqual(
    db.createLead(owner.id, {
      name: "Stop Sue", channel: "sms", contact: "(312) 555-0142",
      askedDate: TODAY, today: TODAY,
    }),
    { ok: false, error: "lead_opted_out" },
  );
  const downgrade = db.closeLead(owner.id, stop.lead.id, "closed");
  assert.equal(downgrade.ok && downgrade.lead.status, "opted_out");

  // Contact matching an opted-out client is born opted_out, never queued.
  db.createClient(owner.id, {
    name: "Old Client", phone: "+13125550199", service: "gel",
    lastVisit: "2026-11-01", cycleDays: 18, consentSms: "opted_out",
  });
  const born = db.createLead(owner.id, {
    name: "Old Client", channel: "sms", contact: "312-555-0199",
    askedDate: TODAY, today: TODAY,
  });
  assert.equal(born.ok && born.lead.status, "opted_out");
  assert.equal(born.ok && born.lead.nextDueDate, "");

  // Export carries leads; delete removes one; account delete cascades.
  const exported = db.exportUserData(owner.id) as { leads: unknown[] };
  assert.equal(exported.leads.length, db.listLeads(owner.id).length);
  assert.equal(db.deleteLead(owner.id, stop.lead.id), true);
  assert.equal(db.getLead(owner.id, stop.lead.id), null);
  db.deleteUser(owner.id);
  assert.equal(db.listLeads(owner.id).length, 0);
});

test("DB free-plan cap: 25 open leads max, closing frees a slot", async () => {
  const db = await import("../src/lib/db.ts");
  const free = db.createUser("leads-free@example.com", "hash");
  for (let i = 0; i < 25; i += 1) {
    const r = db.createLead(free.id, {
      name: `Lead ${i}`, channel: "instagram", contact: `@lead${i}`,
      askedDate: TODAY, today: TODAY,
    });
    assert.equal(r.ok, true, `lead ${i}`);
  }
  assert.deepEqual(
    db.createLead(free.id, {
      name: "One Too Many", channel: "instagram", contact: "@toomany",
      askedDate: TODAY, today: TODAY,
    }),
    { ok: false, error: "lead_limit_reached" },
  );
  const first = db.listLeads(free.id)[0];
  db.closeLead(free.id, first.id, "closed");
  const after = db.createLead(free.id, {
    name: "One Too Many", channel: "instagram", contact: "@toomany",
    askedDate: TODAY, today: TODAY,
  });
  assert.equal(after.ok, true);
});
