import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CHECKOUT_SERVICES,
  buildCheckoutRebookScript,
  formatDueLabel,
  isCheckoutService,
} from "../src/lib/checkoutRebook.ts";
import {
  activationNextHref,
  freeToolSignupHref,
} from "../src/lib/freeToolActivation.ts";

// Thứ Năm 25/12/2026 — khách đang ở ghế dịp lễ, refresh rơi vào tháng 1.
const TODAY = new Date(2026, 11, 25);

test("every service yields five sayable lines, no discount/deposit/prepay", () => {
  for (const preset of CHECKOUT_SERVICES) {
    const script = buildCheckoutRebookScript({ service: preset.value, today: TODAY });
    assert.equal(script.lines.length, 5);
    assert.equal(script.cycleDays, preset.cycleDays);
    for (const line of script.lines) {
      assert.ok(line.say.length > 20 && line.say.length <= 400, line.say);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|discount|% off/i.test(line.say),
        line.say,
      );
      assert.ok(line.glossVi.length > 10, line.glossVi);
    }
    assert.ok(isCheckoutService(preset.value));
  }
  assert.equal(isCheckoutService("lash"), false);
});

test("due date is today plus the researched service cycle", () => {
  const gel = buildCheckoutRebookScript({ service: "gel", today: TODAY });
  assert.equal(gel.dueLabel, formatDueLabel(new Date(2027, 0, 12))); // +18d
  assert.equal(gel.altLabel, formatDueLabel(new Date(2027, 0, 15))); // +3d
  const pedi = buildCheckoutRebookScript({ service: "pedicure", today: TODAY });
  assert.equal(pedi.dueLabel, formatDueLabel(new Date(2027, 0, 29))); // +35d
  const ask = gel.lines.find((line) => line.key === "ask")!;
  assert.ok(ask.say.includes("2–3 weeks"), ask.say);
  assert.ok(ask.say.includes(gel.dueLabel), ask.say);
  assert.ok(ask.say.includes(gel.altLabel), ask.say);
});

test("blank times never invents an open slot; owner times are verbatim", () => {
  const blank = buildCheckoutRebookScript({ service: "acrylic", today: TODAY });
  const askBlank = blank.lines.find((line) => line.key === "ask")!;
  assert.ok(/same day and time/i.test(askBlank.say), askBlank.say);
  assert.ok(!/\d\s?(am|pm)/i.test(blank.cardText), blank.cardText);

  const filled = buildCheckoutRebookScript({
    service: "acrylic",
    techName: "Emma",
    times: "Tue Jan 12 at 11am or Fri Jan 15 at 2pm",
    today: TODAY,
  });
  for (const key of ["ask", "front-desk"] as const) {
    const line = filled.lines.find((l) => l.key === key)!;
    assert.ok(line.say.includes("Tue Jan 12 at 11am or Fri Jan 15 at 2pm"), line.say);
  }
  const desk = filled.lines.find((l) => l.key === "front-desk")!;
  assert.ok(desk.say.startsWith("Emma suggests"), desk.say);
});

test("objection lines do their jobs: consent ask and easy-move pencil", () => {
  const script = buildCheckoutRebookScript({ service: "dip", today: TODAY });
  const illCall = script.lines.find((l) => l.key === "ill-call")!;
  assert.ok(/one reminder/i.test(illCall.say), illCall.say);
  assert.ok(/text or email/i.test(illCall.say), illCall.say);
  assert.ok(illCall.say.includes(script.dueLabel), illCall.say);
  const notSure = script.lines.find((l) => l.key === "not-sure")!;
  assert.ok(/pencil/i.test(notSure.say), notSure.say);
  assert.ok(/no pressure/i.test(notSure.say), notSure.say);
  const yes = script.lines.find((l) => l.key === "yes")!;
  assert.ok(/reminder/i.test(yes.say), yes.say);
});

test("inputs are capped and activation lands on the in-app card", () => {
  const script = buildCheckoutRebookScript({
    service: "gel",
    techName: "E".repeat(200),
    times: "x".repeat(500),
    today: TODAY,
  });
  assert.ok(script.cardText.length <= 3000, `${script.cardText.length}`);
  assert.equal(activationNextHref("checkout-rebook"), "/app/rebook#checkout-rebook");
  assert.ok(
    freeToolSignupHref("checkout-rebook", "Luxe Nails").includes("from=checkout-rebook"),
  );
});
