import assert from "node:assert/strict";
import { test } from "node:test";
import {
  JUST_ENGAGED_MOMENTS,
  buildJustEngagedTexts,
  isJustEngagedMoment,
} from "../src/lib/justEngagedTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  lookPlan: "soft French",
  photoPlan: "before your engagement photos",
  servicePlan: "gel manicure",
  perkPlan: "a free accent nail on us",
  timesPlan: "Thu 2pm or Sat 11am",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of JUST_ENGAGED_MOMENTS) {
    const texts = buildJustEngagedTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|% off|fee\b|charge|alcohol|wine|discount/i.test(text),
        text,
      );
      assert.ok(/Luxe Nails/.test(text), text);
    }
  }
});

test("moment wording matches the job", () => {
  assert.ok(isJustEngagedMoment("ring-photo"));
  assert.ok(!isJustEngagedMoment("bridal-party"));
  const ring = buildJustEngagedTexts({ ...FULL, moment: "ring-photo" });
  for (const text of ring) {
    assert.ok(/congratulations/i.test(text), text);
    assert.ok(/ring/i.test(text), text);
  }
  const photos = buildJustEngagedTexts({ ...FULL, moment: "photos-party" });
  for (const text of photos) {
    assert.ok(/engagement photos/i.test(text), text);
    assert.ok(/Thu 2pm or Sat 11am/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  const rhythm = buildJustEngagedTexts({ ...FULL, moment: "planning-rhythm" });
  for (const text of rhythm) {
    assert.ok(/Mia/.test(text), text);
    assert.ok(/big day|aisle|wedding/i.test(text), text);
    assert.ok(!/guilt|hurry|last chance/i.test(text), text);
  }
});

test("blank fields never invent a look, photo moment, service, perk or slot", () => {
  for (const moment of JUST_ENGAGED_MOMENTS) {
    const texts = buildJustEngagedTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|soft French|engagement photos|gel manicure|accent nail|Thu 2pm|reply 1 or 2/i.test(text),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildJustEngagedTexts({
    salon: "Luxe Nails",
    perkPlan: "a free paraffin dip on us",
    moment: "ring-photo",
  });
  for (const text of withChips) {
    assert.ok(/paraffin dip/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the just-engaged campaign", () => {
  assert.equal(
    activationNextHref("just-engaged"),
    "/app/campaigns?type=just_engaged",
  );
  assert.ok(
    freeToolSignupHref("just-engaged", "Luxe Nails").includes("from=just-engaged"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildJustEngagedTexts({ ...FULL, moment: "ring-photo", seed: 1 });
  const b = buildJustEngagedTexts({ ...FULL, moment: "ring-photo", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildJustEngagedTexts({ ...FULL, moment: "ring-photo", seed: 0 });
  assert.notDeepEqual(a, c);
});
