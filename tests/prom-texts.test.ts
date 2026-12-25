import assert from "node:assert/strict";
import { test } from "node:test";
import { PROM_MOMENTS, buildPromTexts, isPromMoment } from "../src/lib/promTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  promDate: "Sat May 9",
  look: "Gel-X with chrome French tips",
  price: "sets from $65",
  groupSize: "4 friends",
  times: "Thu 4pm or Fri 3pm",
  perk: "a free accent nail",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of PROM_MOMENTS) {
    const texts = buildPromTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|champagne|wine|alcohol/i.test(text),
        text,
      );
    }
    assert.ok(isPromMoment(moment.value));
  }
  assert.equal(isPromMoment("christmas"), false);
});

test("moments do different jobs: post, group reply, headcount check", () => {
  const post = buildPromTexts({ ...FULL, moment: "prom-post" });
  for (const text of post) {
    assert.ok(/prom/i.test(text), text);
    assert.ok(/dress/i.test(text), text);
    assert.ok(text.includes("555-0100"), text);
    assert.ok(!text.includes("Mia"), text);
  }
  const reply = buildPromTexts({ ...FULL, moment: "group-reply" });
  for (const text of reply) {
    assert.ok(text.includes("Mia"), text);
    assert.ok(text.includes("Thu 4pm or Fri 3pm"), text);
    assert.ok(text.includes("Gel-X with chrome French tips"), text);
    assert.ok(text.includes("sets from $65"), text);
  }
  const confirm = buildPromTexts({ ...FULL, moment: "confirm-headcount" });
  for (const text of confirm) {
    assert.ok(/headcount|same number|dropped out/i.test(text), text);
    assert.ok(text.includes("Thu 4pm or Fri 3pm"), text);
  }
});

test("blank fields never invent a date, price, time or scarcity", () => {
  for (const moment of PROM_MOMENTS) {
    const texts = buildPromTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(
        !/\$\d|\d\s*(am|pm)|(April|May)\s*\d|only \d|spots left|Gel-X|chrome/i.test(text),
        text,
      );
    }
  }
});

test("activation carries the owner into the prom campaign", () => {
  assert.equal(activationNextHref("prom"), "/app/campaigns?type=prom_prebook");
  assert.ok(freeToolSignupHref("prom", "Luxe Nails").includes("from=prom"));
});

test("seed shuffles deterministically", () => {
  const a = buildPromTexts({ ...FULL, moment: "group-reply", seed: 1 });
  const b = buildPromTexts({ ...FULL, moment: "group-reply", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildPromTexts({ ...FULL, moment: "group-reply", seed: 0 });
  assert.notDeepEqual(a, c);
});
