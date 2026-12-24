import assert from "node:assert/strict";
import { test } from "node:test";
import {
  HOLIDAY_HOURS_MOMENTS,
  buildHolidayHoursTexts,
  isHolidayHoursMoment,
} from "../src/lib/holidayHoursTexts.ts";

const FULL = {
  salon: "Luxe Nails",
  occasion: "Christmas",
  closedDates: "closed Dec 25-26",
  specialHours: "Dec 24 open 9am-4pm",
  lastOpenings: "2 chairs left Thu morning",
  reopening: "back Sat Dec 27 at 10am",
  contact: "book at luxenails.example",
};

test("every moment yields three distinct complete texts with owner facts", () => {
  for (const moment of HOLIDAY_HOURS_MOMENTS) {
    const texts = buildHolidayHoursTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("Christmas"), text);
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|gift card|membership|package|discount|% off/i.test(text),
        text,
      );
    }
    assert.ok(isHolidayHoursMoment(moment.value));
  }
  assert.equal(isHolidayHoursMoment("story"), false);
});

test("announce carries exact dates, special hours and last openings", () => {
  const texts = buildHolidayHoursTexts({ ...FULL, moment: "announce" });
  for (const text of texts) {
    assert.ok(text.includes("closed Dec 25-26"), text);
    assert.ok(text.includes("2 chairs left Thu morning"), text);
  }
  assert.ok(texts.some((t) => t.includes("Dec 24 open 9am-4pm")));
});

test("closed reply captures the booking and reopen announces return", () => {
  const closed = buildHolidayHoursTexts({ ...FULL, moment: "closed-reply" });
  for (const text of closed) assert.ok(text.includes("back Sat Dec 27 at 10am"), text);
  const reopen = buildHolidayHoursTexts({ ...FULL, moment: "reopen" });
  for (const text of reopen) assert.ok(text.includes("back Sat Dec 27 at 10am"), text);
});

test("blank fields never invent dates, hours or scarcity", () => {
  for (const moment of HOLIDAY_HOURS_MOMENTS) {
    const texts = buildHolidayHoursTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(text.includes("our salon"), text);
      assert.ok(!/Dec|Jan|\d\s*(am|pm)|chairs left|only \d/i.test(text), text);
      assert.ok(!/the holidays hours|happy the|the holidays is/i.test(text), text);
    }
  }
});

test("Tet wording flows through and seed shuffles deterministically", () => {
  const tet = buildHolidayHoursTexts({
    salon: "Luxe Nails",
    occasion: "Lunar New Year (Tet)",
    closedDates: "closed Feb 16-18",
    moment: "announce",
  });
  for (const text of tet) assert.ok(text.includes("Lunar New Year (Tet)"), text);
  const a = buildHolidayHoursTexts({ ...FULL, moment: "announce", seed: 1 });
  const b = buildHolidayHoursTexts({ ...FULL, moment: "announce", seed: 1 });
  assert.deepEqual(a, b);
});
