import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BRIDAL_PARTY_MOMENTS,
  buildBridalPartyTexts,
  isBridalPartyMoment,
} from "../src/lib/bridalPartyTexts.ts";

const FULL = {
  salon: "Luxe Nails",
  occasion: "bridal party",
  capacity: "up to 8 guests side by side",
  services: "Gel-X sets and luxury pedicures",
  pricePerPerson: "$65 per person",
  hostPerk: "refreshments on us for the whole group",
  openings: "Saturday mornings this spring",
  contact: "book at luxenails.example",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of BRIDAL_PARTY_MOMENTS) {
    const texts = buildBridalPartyTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("up to 8 guests side by side"), text);
      assert.ok(text.includes("$65 per person"), text);
      assert.ok(text.includes("refreshments on us"), text);
      assert.ok(text.includes("pays at the salon on the day"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      // Never prepaid client money, never invented artifacts.
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|gift card|membership|package/i.test(
          text,
        ),
        text,
      );
    }
    assert.ok(isBridalPartyMoment(moment.value));
  }
  assert.equal(isBridalPartyMoment("story"), false);
});

test("inquiry reply has one next step; week-of confirms final headcount", () => {
  const reply = buildBridalPartyTexts({ ...FULL, moment: "reply-inquiry" });
  assert.ok(reply.every((t) => t.includes("luxenails.example")), reply.join("\n"));
  assert.ok(reply.every((t) => /date, group size/i.test(t)), reply.join("\n"));
  const confirm = buildBridalPartyTexts({ ...FULL, moment: "confirm-week" });
  assert.ok(
    confirm.every((t) => /final (group size|headcount)/i.test(t)),
    confirm.join("\n"),
  );
});

test("capacity, price and perk are only the owner's words — blank invents nothing", () => {
  for (const moment of BRIDAL_PARTY_MOMENTS) {
    const texts = buildBridalPartyTexts({
      salon: "Luxe Nails",
      moment: moment.value,
    });
    for (const text of texts) {
      assert.ok(!/\$\d|%|\d\s*(am|pm|guests)\b|refreshments on us/i.test(text), text);
      assert.ok(text.includes("bridal party"), text);
      assert.ok(text.includes("pays at the salon on the day"), text);
    }
  }
});

test("occasion is the owner's word; empty salon falls back and shuffle rotates", () => {
  const bachelorette = buildBridalPartyTexts({
    salon: "Luxe Nails",
    occasion: "bachelorette party",
    moment: "invite-post",
  });
  assert.ok(bachelorette.every((t) => t.includes("bachelorette party")));

  const texts = buildBridalPartyTexts({ salon: "  ", moment: "reply-inquiry" });
  assert.ok(texts.every((t) => t.includes("our salon")));
  const shuffled = buildBridalPartyTexts({
    salon: "",
    moment: "reply-inquiry",
    seed: 1,
  });
  assert.notEqual(shuffled[0], texts[0]);
  assert.deepEqual([...shuffled].sort(), [...texts].sort());
});
