/**
 * Free "salon hours change" generator (public funnel).
 * Research 28/12/2026: January 1 is when salons reset their
 * schedule — social posts in late December announce new hours
 * effective January 1 (shorter days for family time, a closed
 * weekday, later evenings), and new-hours guides (12/2026)
 * agree on the playbook: announce one to two weeks before,
 * remind the day before, post again on the first day; state
 * the start date and exactly what changed, because regulars
 * know the old hours and guess at anything missing; update
 * Google and Facebook hours the day the change starts, since
 * a post does not change what Google shows. The money runs
 * both ways: expanded hours are new inventory that sits empty
 * until regulars hear about it, and a cut day or earlier
 * close silently deletes a regular's usual slot — she does
 * not complain, she books the salon whose hours still fit.
 * So every text ends in a chair: two real times in the new
 * hours, reply 1 or 2, and already-booked clients hear
 * plainly what happens to their appointment. Distinct from
 * holiday hours (a temporary closure), salon move (new door)
 * and tech vacation (one person away): same door, same team,
 * a new weekly rhythm. Honest by construction: what changed,
 * when it starts and what happens to booked appointments are
 * only the owner's own chip choices — blanks stay neutral,
 * templates never invent a day, an hour, a date or a price,
 * and never suggest a deposit, prepayment, membership or
 * gift card. Pure templates: no AI cost, no signup.
 */

export const HOURS_CHANGE_MOMENTS = [
  { value: "more-hours", label: "More hours — new times open" },
  { value: "fewer-hours", label: "Fewer hours — her usual time moves" },
  { value: "starts-soon", label: "Starts soon — first-week reminder" },
] as const;

export type HoursChangeMoment = (typeof HOURS_CHANGE_MOMENTS)[number]["value"];

export function isHoursChangeMoment(value: string): value is HoursChangeMoment {
  return HOURS_CHANGE_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface HoursChangeInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen what-changed phrase. Blank = no change claimed. */
  changePlan?: string;
  /** Owner-chosen start phrase. Blank = no date claimed. */
  startPlan?: string;
  /** Owner-chosen booked-appointment phrase. Blank = none claimed. */
  bookedPlan?: string;
  service?: string;
  /** Two real times in the new hours. Blank = neutral. */
  times?: string;
  contact?: string;
  moment: HoursChangeMoment;
  seed?: number;
}

/** Three copy-ready hours-change texts matched to the moment. */
export function buildHoursChangeTexts(input: HoursChangeInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const changePlan = clean(input.changePlan ?? "", 160);
  const startPlan = clean(input.startPlan ?? "", 140);
  const bookedPlan = clean(input.bookedPlan ?? "", 180);
  const service = clean(input.service ?? "", 100);
  const times = clean(input.times ?? "", 80);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const svc = service || "appointment";
  const pair = times.split(/\s+or\s+/i).map((t) => t.trim()).filter(Boolean);
  const sentence = (plan: string) =>
    plan ? ` ${plan.charAt(0).toUpperCase()}${plan.slice(1)}.` : "";
  const changeLine = sentence(changePlan);
  const startLine = sentence(startPlan);
  const bookedLine = sentence(bookedPlan);
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const choiceNew =
    pair.length >= 2
      ? `Reply 1 for ${pair[0]}, or 2 for ${pair[1]}, and your ${svc} chair in the new hours is held.`
      : `Reply with a day that suits you and we will hold your ${svc} chair in the new hours.`;
  const choiceMove =
    pair.length >= 2
      ? `Reply 1 for ${pair[0]}, or 2 for ${pair[1]} — the two closest chairs to your usual time, held for you first.`
      : `Reply with a day that suits you and we will find the closest chair to your usual time.`;

  const banks: Record<HoursChangeMoment, string[]> = {
    "more-hours": [
      `${hi}it's ${salon} with good news: you have more ways to get your nails done with us.${changeLine}${startLine} Same team, same chair — just more hours to choose from.${bookedLine} ${choiceNew} — ${salon}${reachLine}`,
      `${hi}${salon} here — we wanted our regulars to hear it first: our hours are growing.${changeLine}${startLine} If the old schedule was ever tight for you, the new times were made with you in mind.${bookedLine} ${choiceNew}${reachLine}`,
      `${hi}quick note from ${salon}: more hours, same favorite chair.${changeLine}${startLine}${bookedLine} ${choiceNew} Thank you for being a regular.${reachLine}`,
    ],
    "fewer-hours": [
      `${hi}it's ${salon} with a schedule update we wanted you to hear from us first.${changeLine}${startLine} We know a regular's usual time matters, so we are holding the closest chairs for our regulars before anyone else.${bookedLine} ${choiceMove} — ${salon}${reachLine}`,
      `${hi}${salon} here — our weekly hours are changing a little.${changeLine}${startLine} Nothing else changes: same team, same care with your ${svc}.${bookedLine} ${choiceMove}${reachLine}`,
      `${hi}quick, honest note from ${salon} about our hours.${changeLine}${startLine} If your usual time is one of the ones moving, do not worry — we will land you in a chair that still fits your week.${bookedLine} ${choiceMove} Thank you for understanding.${reachLine}`,
    ],
    "starts-soon": [
      `${hi}it's ${salon} with a friendly reminder: our new hours are almost here.${changeLine}${startLine}${bookedLine} ${choiceNew} — ${salon}${reachLine}`,
      `${hi}${salon} here — the new schedule starts soon, so here is the short version.${changeLine}${startLine}${bookedLine} ${choiceNew}${reachLine}`,
      `${hi}quick reminder from ${salon} before the new hours begin.${changeLine}${startLine} Your ${svc} rhythm stays the same, just inside the new week.${bookedLine} ${choiceNew} See you soon.${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
