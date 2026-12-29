import assert from "node:assert/strict";
import { test } from "node:test";
import {
  HOURS_CHANGE_MOMENTS,
  buildHoursChangeTexts,
  isHoursChangeMoment,
} from "../src/lib/hoursChangeTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  changePlan: "we are now open on Sundays",
  startPlan: "the new hours start next week",
  bookedPlan: "appointments already booked stay exactly as they are",
  service: "gel fill",
  times: "Sun 11am or Sun 2pm",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of HOURS_CHANGE_MOMENTS) {
    const texts = buildHoursChangeTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|fee\b|charge|alcohol|wine/i.test(text),
        text,
      );
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(/open on Sundays/i.test(text), text);
      assert.ok(/already booked stay exactly/i.test(text), text);
    }
    assert.ok(isHoursChangeMoment(moment.value));
  }
  assert.equal(isHoursChangeMoment("menu-post"), false);
});

test("moments do different jobs: more hours, fewer hours, starts soon", () => {
  const more = buildHoursChangeTexts({ ...FULL, moment: "more-hours" });
  for (const text of more) {
    assert.ok(/more (ways|hours)|hours are growing/i.test(text), text);
    assert.ok(/reply 1 for Sun 11am/i.test(text), text);
    assert.ok(/start next week/i.test(text), text);
  }
  const fewer = buildHoursChangeTexts({
    ...FULL,
    changePlan: "we will be closed on Mondays",
    moment: "fewer-hours",
  });
  for (const text of fewer) {
    assert.ok(/closed on Mondays/i.test(text), text);
    assert.ok(/usual time|closest chairs/i.test(text), text);
    assert.ok(/reply 1 for Sun 11am/i.test(text), text);
  }
  const soon = buildHoursChangeTexts({ ...FULL, moment: "starts-soon" });
  for (const text of soon) {
    assert.ok(/almost here|starts soon|before the new hours begin/i.test(text), text);
    assert.ok(/reply 1 for Sun 11am/i.test(text), text);
  }
});

test("blank fields never invent a day, hour, date or booked promise", () => {
  for (const moment of HOURS_CHANGE_MOMENTS) {
    const texts = buildHoursChangeTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|\d+\s*(am|pm)|gel fill|Sundays|Mondays|next week|already booked|January/i.test(text),
        text,
      );
      assert.ok(text.includes("our salon"), text);
    }
  }
});

test("change chips are used only when the owner picks them", () => {
  const withChips = buildHoursChangeTexts({
    salon: "Luxe Nails",
    changePlan: "we now stay open later on weekday evenings",
    moment: "more-hours",
  });
  for (const text of withChips) {
    assert.ok(/later on weekday evenings/i.test(text), text);
  }
});

test("activation carries the owner into the hours-update campaign", () => {
  assert.equal(
    activationNextHref("hours-change"),
    "/app/campaigns?type=hours_update",
  );
  assert.ok(
    freeToolSignupHref("hours-change", "Luxe Nails").includes("from=hours-change"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildHoursChangeTexts({ ...FULL, moment: "more-hours", seed: 1 });
  const b = buildHoursChangeTexts({ ...FULL, moment: "more-hours", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildHoursChangeTexts({ ...FULL, moment: "more-hours", seed: 0 });
  assert.notDeepEqual(a, c);
});
