import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PRICE_INQUIRY_MOMENTS,
  buildPriceInquiryTexts,
  isPriceInquiryMoment,
} from "../src/lib/priceInquiryTexts.ts";

test("every moment yields three distinct, specific, prepaid-free texts", () => {
  for (const moment of PRICE_INQUIRY_MOMENTS) {
    const texts = buildPriceInquiryTexts({
      salon: "Luxe Nails",
      clientName: "Megan",
      service: "gel-X set",
      price: "$55",
      openTimes: "Thu 2pm or Sat 11am",
      bookingLink: "https://book.example.com/luxe",
      moment: moment.value,
    });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("Megan"), text);
      assert.ok(text.includes("gel-X set"), text);
      assert.ok(text.endsWith("Reply STOP to opt out."), text);
      assert.ok(text.length <= 440, `${text.length}: ${text}`);
      // She pays at the salon — never a deposit, prepayment, gift card,
      // membership, or an invented discount to close the inquiry.
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|gift card|% off|membership/i.test(
          text,
        ),
        text,
      );
    }
    assert.ok(isPriceInquiryMoment(moment.value));
  }
  assert.equal(isPriceInquiryMoment("blast-everyone"), false);
});

test("price is only ever the owner's own — blank asks for a photo", () => {
  const withPrice = buildPriceInquiryTexts({
    salon: "Luxe Nails",
    service: "gel-X set",
    price: "$55",
    moment: "just-asked",
  });
  assert.ok(withPrice.every((t) => t.includes("$55")), withPrice.join("\n"));
  const noPrice = buildPriceInquiryTexts({
    salon: "Luxe Nails",
    service: "gel-X set",
    moment: "just-asked",
  });
  for (const text of noPrice) {
    // No invented number: no dollar amount appears when owner typed none.
    assert.ok(!/\$\d/.test(text), text);
    assert.ok(/photo|exact price/i.test(text), text);
  }
});

test("tone matches the moment: fast answer, nudge, warm last hello", () => {
  const base = { salon: "Luxe Nails", openTimes: "Thu 2pm or Sat 11am" };
  const fast = buildPriceInquiryTexts({ ...base, moment: "just-asked" });
  const nudge = buildPriceInquiryTexts({ ...base, moment: "next-day" });
  const last = buildPriceInquiryTexts({ ...base, moment: "last-hello" });
  assert.ok(fast.every((t) => t.includes("Thu 2pm or Sat 11am")));
  assert.ok(nudge.every((t) => /still|no pressure|hello/i.test(t)));
  assert.ok(last.every((t) => /whenever|no rush|last/i.test(t)));
  for (const text of [...fast, ...nudge, ...last]) {
    assert.ok(/reply|book/i.test(text), text);
  }
});

test("empty inputs fall back cleanly and shuffle rotates", () => {
  const texts = buildPriceInquiryTexts({ salon: "  ", moment: "just-asked" });
  assert.ok(texts.every((t) => t.includes("our salon")));
  const shuffled = buildPriceInquiryTexts({
    salon: "",
    moment: "just-asked",
    seed: 1,
  });
  assert.notEqual(shuffled[0], texts[0]);
  assert.deepEqual([...shuffled].sort(), [...texts].sort());
});
