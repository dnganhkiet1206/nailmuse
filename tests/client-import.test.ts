import assert from "node:assert/strict";
import test from "node:test";
import { parseClientLines } from "../src/lib/clientImport.ts";

test("parses name, service, ISO date lines", () => {
  const { clients } = parseClientLines(
    "Jessica M., Gel-X fill, 2026-11-26\nAnna, acrylic, 12/01/2026",
    "2026-12-18",
  );
  assert.equal(clients.length, 2);
  assert.deepEqual(clients[0], {
    name: "Jessica M.",
    phone: "",
    email: "",
    service: "Gel-X fill",
    lastVisit: "2026-11-26",
    cycleDays: 21,
    consentSms: "unknown",
    consentEmail: "unknown",
    consentSmsAt: "",
    consentEmailAt: "",
    consentSource: "",
  });
  assert.equal(clients[1].lastVisit, "2026-12-01");
});

test("skips header, uses fallback date for plain names", () => {
  const { clients } = parseClientLines(
    "Name,Service,Last visit\nMaria\nLinh, gel",
    "2026-12-18",
    14,
  );
  assert.equal(clients.length, 2);
  assert.equal(clients[0].lastVisit, "2026-12-18");
  assert.equal(clients[0].cycleDays, 14);
  assert.equal(clients[1].service, "gel");
});

test("handles POS-style rows with phone numbers", () => {
  const { clients } = parseClientLines(
    "Jessica M., (312) 555-0142, Gel-X fill, 2026-11-26\nAnna, 3125550199, acrylic, 2026-12-01",
    "2026-12-18",
  );
  assert.equal(clients[0].name, "Jessica M.");
  assert.equal(clients[0].service, "Gel-X fill");
  assert.equal(clients[1].service, "acrylic");
  assert.equal(clients[0].phone, "(312) 555-0142");
  assert.equal(clients[1].phone, "3125550199");
});

test("plain name + phone lines and 2-digit years parse", () => {
  const { clients } = parseClientLines(
    "Jane Doe 5551234567\nMary, gel, 12/01/26",
    "2026-12-18",
  );
  assert.equal(clients[0].name, "Jane Doe");
  assert.equal(clients[0].phone, "5551234567");
  assert.equal(clients[1].lastVisit, "2026-12-01");
});

test("future or impossible import dates fall back to today", () => {
  const { clients } = parseClientLines(
    "Future Fran, gel, 2099-01-01\nBad Date Beth, acrylic, 2026-02-31",
    "2026-12-21",
  );
  assert.equal(clients[0].lastVisit, "2026-12-21");
  assert.equal(clients[1].lastVisit, "2026-12-21");
});

test("quoted CSV commas, escaped quotes and embedded newlines", () => {
  const { clients } = parseClientLines(
    '"Nguyễn, Lan","Gel ""luxury""\nset",555-123-4567,12/01/26\r\n"Trần Mai",Pedicure,2026-11-20',
    "2026-12-22",
  );
  assert.equal(clients.length, 2);
  assert.equal(clients[0].name, "Nguyễn, Lan");
  assert.match(clients[0].service, /Gel "luxury"/);
  assert.equal(clients[0].phone, "555-123-4567");
  assert.equal(clients[0].lastVisit, "2026-12-01");
});

import { previewClientImport } from "../src/lib/clientImport.ts";

test("preview classifies valid, duplicate and error rows with line numbers", () => {
  const text = [
    "Name,Service,Phone,Last visit",
    '"Nguyễn, Lan","Gel ""luxury"" set",555-123-4567,12/01/26',
    "Anna, acrylic, 3125550199, 2026-12-01",
    "Anna, acrylic, 3125550199, 2026-12-01",
    "Existing Erin, gel, 3125550100, 2026-11-20",
    ",,,",
    "12345, gel, 2026-12-01",
    "No Date Nina, pedicure",
    "Future Fran, gel, 2099-01-01",
  ].join("\n");
  const preview = previewClientImport(text, "2026-12-22", 21, [
    { name: "Existing Erin", phone: "312-555-0100", lastVisit: "2026-11-01" },
  ]);
  assert.deepEqual(preview.counts, { valid: 4, duplicate: 2, error: 1, header: 1, consentUpdates: 0 });
  assert.equal(preview.clients.length, 4);
  const byLine = new Map(preview.rows.map((r) => [r.line, r]));
  assert.equal(byLine.get(2)?.status, "valid");
  assert.equal(byLine.get(2)?.client?.name, "Nguyễn, Lan");
  assert.equal(byLine.get(4)?.status, "duplicate"); // same row twice
  assert.equal(byLine.get(5)?.status, "duplicate"); // phone already on list
  assert.equal(byLine.get(7)?.status, "error");
  assert.equal(byLine.get(7)?.reason, "missing_name");
  assert.ok(byLine.get(8)?.warnings.includes("date_missing"));
  assert.ok(byLine.get(8)?.warnings.includes("no_phone"));
  assert.ok(byLine.get(9)?.warnings.includes("date_invalid"));
  assert.equal(byLine.get(9)?.client?.lastVisit, "2026-12-22");
});

test("preview reports unclosed quotes and embedded-newline line numbers", () => {
  const text =
    '"Multi\nLine Mai", gel, 2026-12-01\nAnna, acrylic, 2026-12-02\n"Broken Beth, gel';
  const preview = previewClientImport(text, "2026-12-22");
  assert.equal(preview.counts.valid, 2);
  assert.equal(preview.counts.error, 1);
  assert.equal(preview.rows[0].line, 1);
  assert.equal(preview.rows[1].line, 3);
  assert.equal(preview.rows[2].line, 4);
  assert.equal(preview.rows[2].reason, "unclosed_quote");
});

test("preview caps valid rows at 500 and flags the rest", () => {
  const text = Array.from({ length: 505 }, (_, i) => `Client ${i}, gel, 2026-12-01`).join("\n");
  const preview = previewClientImport(text, "2026-12-22");
  assert.equal(preview.counts.valid, 500);
  assert.equal(preview.counts.error, 5);
  assert.equal(preview.rows[500].reason, "too_many");
});
