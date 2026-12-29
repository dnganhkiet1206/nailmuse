import assert from "node:assert/strict";
import { test } from "node:test";
import {
  NEW_SERVICE_MOMENTS,
  buildNewServiceTexts,
  isNewServiceMoment,
} from "../src/lib/newServiceTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  servicePlan: "builder gel (structured gel)",
  problemPlan: "it is made for nails that keep breaking",
  launchPlan: "it joins the menu this week",
  perkPlan: "a free accent nail on us",
  times: "Thu 2pm or Sat 11am",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of NEW_SERVICE_MOMENTS) {
    const texts = buildNewServiceTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|fee\b|charge|alcohol|wine/i.test(text),
        text,
      );
      assert.ok(/builder gel \(structured gel\)/.test(text), text);
      assert.ok(/nails that keep breaking/i.test(text), text);
      assert.ok(/reply 1 for Thu 2pm/i.test(text), text);
      assert.ok(/reply 1 for Thu 2pm, or 2 for Sat 11am/i.test(text), text);
    }
  }
});

test("moment wording matches the job", () => {
  assert.ok(isNewServiceMoment("regulars-first"));
  assert.ok(!isNewServiceMoment("add-on"));
  const first = buildNewServiceTexts({ ...FULL, moment: "regulars-first" });
  for (const text of first) {
    assert.ok(/regulars hear|regulars get first|hearing it first/i.test(text), text);
  }
  const match = buildNewServiceTexts({ ...FULL, moment: "problem-match" });
  for (const text of match) {
    assert.ok(/came to mind|thought of you|favorite regulars/i.test(text), text);
  }
  const openings = buildNewServiceTexts({ ...FULL, moment: "openings-left" });
  for (const text of openings) {
    assert.ok(/openings|chairs are still open|room for you/i.test(text), text);
  }
});

test("blank fields never invent a service, benefit, date or price", () => {
  for (const moment of NEW_SERVICE_MOMENTS) {
    const texts = buildNewServiceTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|\d+\s*(am|pm)|Gel-X|builder gel|breaking|this week|accent nail|Monday/i.test(text),
        text,
      );
      assert.ok(text.includes("our salon"), text);
      assert.ok(text.includes("our newest service"), text);
      assert.ok(/reply with a day/i.test(text), text);
    }
  }
});

test("service chips are used only when the owner picks them", () => {
  const withChips = buildNewServiceTexts({
    salon: "Luxe Nails",
    servicePlan: "Gel-X extensions",
    moment: "regulars-first",
  });
  for (const text of withChips) {
    assert.ok(/Gel-X extensions/.test(text), text);
  }
});

test("activation carries the owner into the add-on campaign", () => {
  assert.equal(
    activationNextHref("new-service"),
    "/app/campaigns?type=add_on_upsell",
  );
  assert.ok(
    freeToolSignupHref("new-service", "Luxe Nails").includes("from=new-service"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildNewServiceTexts({ ...FULL, moment: "regulars-first", seed: 1 });
  const b = buildNewServiceTexts({ ...FULL, moment: "regulars-first", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildNewServiceTexts({ ...FULL, moment: "regulars-first", seed: 0 });
  assert.notDeepEqual(a, c);
});
