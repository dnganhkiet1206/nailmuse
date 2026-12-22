/**
 * Free appointment-confirmation text generator (public funnel tool).
 * A no-show is a chair that was sold and turned into nothing — and the
 * industry's usual answer, a deposit, asks the client for money before
 * she ever sits down. The kinder fix that keeps the chair full: confirm
 * the day before, nudge the morning of, and make rescheduling one reply
 * instead of a phone call she avoids. If she still misses, a warm
 * "life happens" text brings her back instead of a guilt trip or a fee.
 * Pure templates: no AI cost, no signup, no deposit, no no-show fee.
 */

export const APPOINTMENT_MOMENTS = [
  { value: "day-before", label: "Day before — confirm" },
  { value: "morning-of", label: "Morning of — gentle nudge" },
  { value: "missed", label: "She missed it — win her back" },
] as const;

export type AppointmentMoment = (typeof APPOINTMENT_MOMENTS)[number]["value"];

export function isAppointmentMoment(value: string): value is AppointmentMoment {
  return APPOINTMENT_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface AppointmentTextInput {
  salon: string;
  /** Optional first name — a named text gets answered, a blast gets ignored. */
  clientName?: string;
  /** The real appointment, e.g. "tomorrow Tue at 10am" — specificity confirms. */
  appointment?: string;
  /** What she booked, e.g. "gel fill". */
  service?: string;
  bookingLink?: string;
  moment: AppointmentMoment;
  seed?: number;
}

/** Three copy-ready confirmation texts matched to the moment. */
export function buildAppointmentTexts(input: AppointmentTextInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const name = clean(input.clientName ?? "", 30);
  const appointment = clean(input.appointment ?? "", 40);
  const service = clean(input.service ?? "", 40);
  const link = clean(input.bookingLink ?? "", 200);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = name ? `Hi ${name}!` : "Hi!";
  const when = appointment ? ` ${appointment}` : "";
  const what = service ? ` for your ${service}` : "";
  const move = link
    ? ` Need a different time? Move it here anytime: ${link}`
    : " Need a different time? Just reply here and we'll find you another chair.";

  const banks: Record<AppointmentMoment, string[]> = {
    "day-before": [
      `${hi} This is ${salon} — we're looking forward to seeing you${when}${what}. Reply YES to confirm your chair.${move}`,
      `${hi} ${salon} here 💅 Your appointment${when}${what} is on our book. Still good for you? Reply YES and we'll have everything ready.${move}`,
      `${hi} Quick hello from ${salon}: you're booked${when}${what}. Reply YES to keep your chair held for you.${move}`,
    ],
    "morning-of": [
      `${hi} See you soon at ${salon}${when}${what}! Running a few minutes late? No stress — just reply and tell us.${move}`,
      `${hi} ${salon} here — your chair is ready${when}${what}. Reply YES if you're on your way.${move}`,
      `${hi} Today's the day 💅 You're booked at ${salon}${when}${what}. Life changed? Reply and we'll move you, no hard feelings.${move}`,
    ],
    missed: [
      `${hi} This is ${salon} — we missed you${when}, and hope everything is okay. No fee, no hard feelings. Want us to find you a new time${what}?${move}`,
      `${hi} ${salon} here. Life happens, so no worries about${when || " today"}. Your nails still deserve their moment — reply with a day that works and we'll rebook you${what}.${move}`,
      `${hi} We held your chair${when} at ${salon} and hope you're alright. Whenever you're ready, we'd love to see you — just reply and we'll pick a new time together.${move}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map(
    (i) => `${bank[(seed + i) % bank.length]} Reply STOP to opt out.`,
  );
}
