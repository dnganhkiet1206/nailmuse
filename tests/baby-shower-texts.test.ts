import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BABY_SHOWER_MOMENTS,
  buildBabyShowerTexts,
  isBabyShowerMoment,
} from "../src/lib/babyShowerTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Maya",
  lookPlan: "soft pastel with a tiny bow accent",
  groupPlan: "mom-to-be and her closest friends",
  servicePlan: "spa pedicure",
  perkPlan: "a free accent nail on us",
  timesPlan: "Thu 2pm or Sat 11am",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of BABY_SHOWER_MOMENTS) {
    const texts = buildBabyShowerTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|% off|fee\b|charge|alcohol|wine|discount|pregnancy-safe|safe for (the )?baby/i.test(text),
        text,
      );
      assert.ok(/Luxe Nails/.test(text), text);
    }
  }
});

test("moment wording matches the job", () => {
  assert.ok(isBabyShowerMoment("host-invite"));
  assert.ok(!isBabyShowerMoment("bridal-party"));
  const host = buildBabyShowerTexts({ ...FULL, moment: "host-invite" });
  for (const text of host) {
    assert.ok(/baby shower/i.test(text), text);
  }
  const group = buildBabyShowerTexts({ ...FULL, moment: "group-booking" });
  for (const text of group) {
    assert.ok(/mom-to-be and her closest friends/i.test(text), text);
    assert.ok(/Thu 2pm or Sat 11am/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  const weekOf = buildBabyShowerTexts({ ...FULL, moment: "week-of" });
  for (const text of weekOf) {
    assert.ok(/Maya/.test(text), text);
    assert.ok(/shower/i.test(text), text);
    assert.ok(!/guilt|hurry|last chance/i.test(text), text);
  }
  assert.ok(weekOf.some((text) => /doctor/i.test(text)), weekOf.join("\n"));
});

test("blank fields never invent a look, group, service, perk or slot", () => {
  for (const moment of BABY_SHOWER_MOMENTS) {
    const texts = buildBabyShowerTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|tiny bow|closest friends|spa pedicure|accent nail|Thu 2pm|reply 1 or 2/i.test(text),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildBabyShowerTexts({
    salon: "Luxe Nails",
    perkPlan: "a free paraffin dip on us",
    moment: "host-invite",
  });
  for (const text of withChips) {
    assert.ok(/paraffin dip/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the baby shower campaign", () => {
  assert.equal(
    activationNextHref("baby-shower"),
    "/app/campaigns?type=baby_shower",
  );
  assert.ok(
    freeToolSignupHref("baby-shower", "Luxe Nails").includes("from=baby-shower"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildBabyShowerTexts({ ...FULL, moment: "host-invite", seed: 1 });
  const b = buildBabyShowerTexts({ ...FULL, moment: "host-invite", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildBabyShowerTexts({ ...FULL, moment: "host-invite", seed: 0 });
  assert.notDeepEqual(a, c);
});
