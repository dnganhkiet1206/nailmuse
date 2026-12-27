import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import {
  IDENTITY_FIELDS,
  exampleFromHint,
  labelForChoiceField,
  localizedChoiceOptions,
  optionsForChoiceField,
} from "../src/lib/choiceOptions.ts";
import { buildFathersDayTexts } from "../src/lib/fathersDayTexts.ts";
import { buildPriceInquiryTexts } from "../src/lib/priceInquiryTexts.ts";

const CONTENT_FIELDS = [
  "service", "services", "design", "look", "price", "pricePerPerson",
  "repairPrice", "priceDifference", "newPrices", "times", "openTimes",
  "timeA", "slot", "perk", "treat", "partyTiming", "holidayHours",
  "groupSize", "occasion", "reason", "newTechStrength", "pay", "schedule",
  "fixWindow", "schoolColors",
];

test("every content field offers choices with a safe empty default first", () => {
  for (const field of CONTENT_FIELDS) {
    const options = optionsForChoiceField(field, "Field, optional (e.g. sample value)");
    assert.ok(options.length >= 3, `${field}: ${options.length} options`);
    assert.equal(options[0].value, "", `${field} must default to no claim`);
    const values = options.map((o) => o.value);
    assert.equal(new Set(values).size, values.length, `${field} duplicate values`);
    for (const option of options) assert.ok(option.label.trim(), field);
  }
});

test("no choice bank smuggles deposit, gift card, prepaid or blanket discount", () => {
  const banned = /deposit|gift card|prepaid|prepay|membership|% off|discount/i;
  for (const field of CONTENT_FIELDS) {
    for (const option of optionsForChoiceField(field)) {
      assert.ok(!banned.test(option.value), `${field}: ${option.value}`);
      assert.ok(!banned.test(option.label), `${field}: ${option.label}`);
    }
  }
  for (const kind of ["perk", "offer", "campaignNotes", "calendarNotes", "photoNote", "replyNotes", "service", "singleTime", "timePair", "price", "hours", "whenWindow"] as const) {
    for (const vi of [false, true]) {
      for (const option of localizedChoiceOptions(kind, vi)) {
        assert.ok(!banned.test(option.value), `${kind}: ${option.value}`);
      }
    }
  }
});

test("placeholder example becomes a chip; label drops the example", () => {
  const hint = "Designs, optional (e.g. tiny ghosts, matte black)";
  assert.equal(exampleFromHint(hint), "tiny ghosts, matte black");
  assert.equal(optionsForChoiceField("design", hint)[1].value, "tiny ghosts, matte black");
  assert.equal(labelForChoiceField(hint), "Designs");
  assert.equal(labelForChoiceField("Two real times (e.g. Sat 11am)"), "Two real times");
});

test("identity fields stay typed; content fields are not identity", () => {
  for (const field of ["salon", "clientName", "contact", "bookingLink", "city"]) {
    assert.ok(IDENTITY_FIELDS.has(field), field);
  }
  for (const field of CONTENT_FIELDS) assert.ok(!IDENTITY_FIELDS.has(field), field);
});

test("choosing nothing invents no price, time or perk; choosing shows it", () => {
  const empty = buildFathersDayTexts({
    salon: "", clientName: "", service: "", price: "", partyTiming: "",
    times: "", perk: "", contact: "", moment: "regular-text",
  });
  for (const text of empty) {
    assert.ok(!/\$\d/.test(text), text);
    assert.ok(!/\b\d{1,2}(?::\d{2})?\s?(?:am|pm)\b/i.test(text), text);
    assert.ok(!/free accent|paraffin|massage on us/i.test(text), text);
  }
  const chosen = buildFathersDayTexts({
    salon: "", clientName: "", service: "spa pedicure", price: "from $55",
    partyTiming: "this weekend", times: "Sat 11am or Sun 10am",
    perk: "a free accent nail on us", contact: "", moment: "regular-text",
  });
  assert.ok(chosen.some((t) => t.includes("from $55")), chosen.join("\n"));
  assert.ok(chosen.some((t) => t.includes("Sat 11am or Sun 10am")), chosen.join("\n"));
  assert.ok(chosen.some((t) => t.includes("free accent nail")), chosen.join("\n"));
});

test("price inquiry with no chosen price asks for a photo instead of inventing", () => {
  const texts = buildPriceInquiryTexts({
    salon: "", clientName: "", service: "Gel-X set", price: "",
    openTimes: "", bookingLink: "", moment: "just-asked",
  });
  for (const text of texts) assert.ok(!/\$\d/.test(text), text);
});

test("every free tool is choose-first: chips present or identity-only", () => {
  const files = readdirSync(new URL("../src/components/", import.meta.url))
    .filter((f) => /^Free.*Tool\.tsx$/.test(f));
  assert.ok(files.length >= 39, `${files.length} free tools`);
  let chipFields = 0;
  for (const file of files) {
    const source = readFileSync(
      new URL(`../src/components/${file}`, import.meta.url),
      "utf8",
    );
    chipFields += (source.match(/<ChoiceChips/g) ?? []).length;
    // Any remaining typed input must be folded in a details block.
    const detailsAt = source.indexOf("<details");
    for (const match of source.matchAll(/<input/g)) {
      assert.ok(
        detailsAt !== -1 && (match.index ?? 0) > detailsAt,
        `${file}: typed input outside folded identity block`,
      );
    }
  }
  assert.ok(chipFields >= 140, `${chipFields} choice fields across free tools`);
});

test("ChoiceChips exposes radio semantics and 44px targets", () => {
  const source = readFileSync(
    new URL("../src/components/ChoiceChips.tsx", import.meta.url),
    "utf8",
  );
  assert.ok(source.includes('role="radiogroup"'));
  assert.ok(source.includes('role="radio"'));
  assert.ok(source.includes("aria-checked"));
  assert.ok(source.includes("min-h-11"));
});
