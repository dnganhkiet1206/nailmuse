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
    service: "Gel-X fill",
    lastVisit: "2026-11-26",
    cycleDays: 21,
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
