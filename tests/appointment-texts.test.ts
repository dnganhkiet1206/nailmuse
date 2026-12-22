import assert from "node:assert/strict";
import { test } from "node:test";
import {
  APPOINTMENT_MOMENTS,
  buildAppointmentTexts,
  isAppointmentMoment,
} from "../src/lib/appointmentTexts.ts";

test("every moment yields three distinct, specific, deposit-free texts", () => {
  for (const moment of APPOINTMENT_MOMENTS) {
    const texts = buildAppointmentTexts({
      salon: "Luxe Nails",
      clientName: "Megan",
      appointment: "tomorrow Tue at 10am",
      service: "gel fill",
      bookingLink: "https://book.example.com/luxe",
      moment: moment.value,
    });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.includes("Luxe Nails"), text);
      assert.ok(text.includes("Megan"), text);
      assert.ok(text.includes("tomorrow Tue at 10am"), text);
      assert.ok(text.includes("https://book.example.com/luxe"), text);
      assert.ok(text.endsWith("Reply STOP to opt out."), text);
      assert.ok(text.length <= 440, `${text.length}: ${text}`);
      // Confirmation protects the chair; it never asks for money up front
      // and never threatens a no-show fee.
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|gift card|% off|no-show fee|charged/i.test(
          text,
        ),
        text,
      );
    }
    assert.ok(isAppointmentMoment(moment.value));
  }
  assert.equal(isAppointmentMoment("blast-everyone"), false);
});

test("tone matches the moment: confirm, nudge, warm win-back", () => {
  const base = { salon: "Luxe Nails" };
  const before = buildAppointmentTexts({ ...base, moment: "day-before" });
  const morning = buildAppointmentTexts({ ...base, moment: "morning-of" });
  const missed = buildAppointmentTexts({ ...base, moment: "missed" });
  assert.ok(before.every((t) => /reply yes/i.test(t)));
  assert.ok(morning.some((t) => /see you soon|on your way|today/i.test(t)));
  assert.ok(
    missed.every((t) => /missed you|life happens|hope you're alright/i.test(t)),
  );
  // Rescheduling is always one reply away — that is what prevents no-shows.
  for (const text of [...before, ...morning, ...missed]) {
    assert.ok(/reply/i.test(text), text);
  }
});

test("empty inputs fall back cleanly and shuffle rotates", () => {
  const texts = buildAppointmentTexts({ salon: "  ", moment: "day-before" });
  assert.ok(texts.every((t) => t.includes("our salon")));
  assert.ok(texts.every((t) => /reply/i.test(t)));
  const shuffled = buildAppointmentTexts({
    salon: "",
    moment: "day-before",
    seed: 1,
  });
  assert.notEqual(shuffled[0], texts[0]);
  assert.deepEqual([...shuffled].sort(), [...texts].sort());
});
