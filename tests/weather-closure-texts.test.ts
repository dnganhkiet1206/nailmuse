import assert from "node:assert/strict";
import { test } from "node:test";
import {
  WEATHER_CLOSURE_MOMENTS,
  buildWeatherClosureTexts,
  isWeatherClosureMoment,
} from "../src/lib/weatherClosureTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Mia",
  service: "gel fill",
  appointment: "tomorrow 10am",
  condition: "the snow storm",
  times: "Thu 2pm or Sat 11am",
  perk: "a free paraffin dip on us",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of WEATHER_CLOSURE_MOMENTS) {
    const texts = buildWeatherClosureTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off|fee\b|charge|alcohol|wine/i.test(text),
        text,
      );
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("the snow storm"), text);
    }
    assert.ok(isWeatherClosureMoment(moment.value));
  }
  assert.equal(isWeatherClosureMoment("menu-post"), false);
});

test("moments do different jobs: heads-up, closed with two times, reopening first pick", () => {
  const heads = buildWeatherClosureTexts({ ...FULL, moment: "heads-up" });
  for (const text of heads) {
    assert.ok(/reply 1 for Thu 2pm/i.test(text), text);
    assert.ok(/safety|safe|unsafe/i.test(text), text);
  }
  const closed = buildWeatherClosureTexts({ ...FULL, moment: "closed-today" });
  for (const text of closed) {
    assert.ok(/closed/i.test(text), text);
    assert.ok(/reply 1 for Thu 2pm/i.test(text), text);
    assert.ok(/safe|stay home|stay warm/i.test(text), text);
  }
  const open = buildWeatherClosureTexts({ ...FULL, moment: "reopening" });
  for (const text of open) {
    assert.ok(/open/i.test(text), text);
    assert.ok(/first/i.test(text), text);
  }
});

test("blank fields never invent a forecast, a time or a price", () => {
  for (const moment of WEATHER_CLOSURE_MOMENTS) {
    const texts = buildWeatherClosureTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(!/\$\d|\d+\s*(am|pm)|\d+\s*minutes|gel fill|paraffin|snow|ice|storm/i.test(text), text);
      assert.ok(text.includes("our salon"), text);
      assert.ok(text.includes("the weather"), text);
    }
  }
});

test("activation carries the owner into the weather-closure campaign", () => {
  assert.equal(
    activationNextHref("weather-closure"),
    "/app/campaigns?type=weather_closure",
  );
  assert.ok(
    freeToolSignupHref("weather-closure", "Luxe Nails").includes(
      "from=weather-closure",
    ),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildWeatherClosureTexts({ ...FULL, moment: "closed-today", seed: 1 });
  const b = buildWeatherClosureTexts({ ...FULL, moment: "closed-today", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildWeatherClosureTexts({ ...FULL, moment: "closed-today", seed: 0 });
  assert.notDeepEqual(a, c);
});
