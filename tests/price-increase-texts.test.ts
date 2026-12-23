import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PRICE_UPDATE_MOMENTS,
  buildPriceIncreaseTexts,
  isPriceUpdateMoment,
} from "../src/lib/priceIncreaseTexts.ts";

const FULL = {
  salon: "Luxe Nails",
  effectiveDate: "January 5",
  newPrices: "gel manicure $45, fill $40",
  reason: "rising product costs and ongoing training",
  honorBooked: true,
  contact: "book at luxenails.example",
};

test("every moment yields three distinct texts with date, prices, honor line", () => {
  for (const moment of PRICE_UPDATE_MOMENTS) {
    const texts = buildPriceIncreaseTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("gel manicure $45, fill $40"), text);
      assert.ok(text.includes("already booked stays at the price"), text);
      assert.ok(text.length <= 800, `${text.length}: ${text}`);
      // Never apologetic, never prepaid client money, never invented.
      assert.ok(
        !/undefined|NaN|\[object|sorry|apolog|deposit|prepay|gift card|membership|package|lock in/i.test(
          text,
        ),
        text,
      );
    }
    assert.ok(isPriceUpdateMoment(moment.value));
  }
  assert.equal(isPriceUpdateMoment("story"), false);
});

test("regulars and public texts carry the owner's date; pushback stays calm", () => {
  for (const moment of ["regulars-first", "public-post"] as const) {
    const texts = buildPriceIncreaseTexts({ ...FULL, moment });
    assert.ok(texts.every((t) => t.includes("January 5")), texts.join("\n"));
  }
  const regulars = buildPriceIncreaseTexts({ ...FULL, moment: "regulars-first" });
  assert.ok(regulars.some((t) => /hear this from us first|before we post/i.test(t)));
  const pushback = buildPriceIncreaseTexts({ ...FULL, moment: "pushback-reply" });
  assert.ok(pushback.every((t) => /thank|understand|appreciate/i.test(t)));
});

test("prices and date are only ever the owner's words — blank invents nothing", () => {
  for (const moment of PRICE_UPDATE_MOMENTS) {
    const texts = buildPriceIncreaseTexts({
      salon: "Luxe Nails",
      moment: moment.value,
    });
    for (const text of texts) {
      assert.ok(!/\$\d|January|February|%/.test(text), text);
      assert.ok(!/already booked stays/.test(text), text);
    }
  }
});

test("honorBooked off removes the promise; empty inputs fall back and shuffle rotates", () => {
  const noHonor = buildPriceIncreaseTexts({
    ...FULL,
    honorBooked: false,
    moment: "public-post",
  });
  assert.ok(noHonor.every((t) => !/already booked stays/.test(t)));

  const texts = buildPriceIncreaseTexts({ salon: "  ", moment: "public-post" });
  assert.ok(texts.every((t) => t.includes("our salon")));
  const shuffled = buildPriceIncreaseTexts({
    salon: "",
    moment: "public-post",
    seed: 1,
  });
  assert.notEqual(shuffled[0], texts[0]);
  assert.deepEqual([...shuffled].sort(), [...texts].sort());
});
