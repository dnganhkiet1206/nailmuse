/**
 * Free "salon moving" generator (public funnel).
 * Research 28/12/2026: when a salon moves, regulars must hear it
 * from the salon before they show up at a locked door — guides
 * for salon moves and change notices (12/2026) agree on three
 * touches: a heads-up two to three weeks before with the date
 * and new address, a note around the last day at the old spot,
 * and an opening-day message with parking/entrance details;
 * clients already booked in the first week get a reminder that
 * their appointment is at the new location, same time. Three
 * facts carry the message — we are moving, here is where and
 * when, here is how to book the next visit — plus parking, the
 * one sentence that saves ten phone calls. A move announced
 * late reads like an emergency; a calm note weeks out reads
 * like a business opening, and the chair she books at the new
 * address is the regular the salon keeps. Distinct from grand
 * opening (a new salon), tech departure (a person leaves) and
 * hours update (same door, new schedule): the whole book has
 * to change doors. Honest by construction: timing, distance
 * and parking are only the owner's own chip choices, the new
 * address is a folded optional identifier — blanks stay neutral,
 * templates never invent an address, a date, a distance or a
 * price, and never suggest a deposit, prepayment, membership
 * or gift card. Pure templates: no AI cost, no signup.
 */

export const SALON_MOVE_MOMENTS = [
  { value: "heads-up", label: "Heads-up — we are moving" },
  { value: "last-days", label: "Last days at the old spot" },
  { value: "new-home", label: "New home — first chairs open" },
] as const;

export type SalonMoveMoment = (typeof SALON_MOVE_MOMENTS)[number]["value"];

export function isSalonMoveMoment(value: string): value is SalonMoveMoment {
  return SALON_MOVE_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface SalonMoveInput {
  salon: string;
  clientName?: string;
  /** New address, owner-typed identifier. Blank = no address invented. */
  newAddress?: string;
  /** Owner-chosen timing phrase. Blank = no date claimed. */
  movePlan?: string;
  /** Owner-chosen distance phrase. Blank = no distance claimed. */
  distancePlan?: string;
  /** Owner-chosen parking/entrance phrase. Blank = none claimed. */
  parkingPlan?: string;
  service?: string;
  /** Two real times, e.g. "Thu 2pm or Sat 11am". Blank = neutral. */
  times?: string;
  contact?: string;
  moment: SalonMoveMoment;
  seed?: number;
}

/** Three copy-ready salon-move texts matched to the moment. */
export function buildSalonMoveTexts(input: SalonMoveInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const newAddress = clean(input.newAddress ?? "", 120);
  const movePlan = clean(input.movePlan ?? "", 140);
  const distancePlan = clean(input.distancePlan ?? "", 140);
  const parkingPlan = clean(input.parkingPlan ?? "", 140);
  const service = clean(input.service ?? "", 100);
  const times = clean(input.times ?? "", 80);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const svc = service || "appointment";
  const pair = times.split(/\s+or\s+/i).map((t) => t.trim()).filter(Boolean);
  const addressLine = newAddress ? ` You will find us at ${newAddress}.` : "";
  const moveLine = movePlan
    ? ` ${movePlan.charAt(0).toUpperCase()}${movePlan.slice(1)}.`
    : "";
  const distanceLine = distancePlan
    ? ` ${distancePlan.charAt(0).toUpperCase()}${distancePlan.slice(1)}.`
    : "";
  const parkingLine = parkingPlan
    ? ` ${parkingPlan.charAt(0).toUpperCase()}${parkingPlan.slice(1)}.`
    : "";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const choiceBook =
    pair.length >= 2
      ? `Reply 1 for ${pair[0]}, or 2 for ${pair[1]}, and your ${svc} chair is held at the new place.`
      : `Reply with a day that suits you and we will hold your ${svc} chair at the new place.`;
  const choiceFirst =
    pair.length >= 2
      ? `Reply 1 for ${pair[0]}, or 2 for ${pair[1]} — regulars get first pick of the first chairs.`
      : `Reply with a day that suits you — regulars get first pick of the first chairs.`;

  const banks: Record<SalonMoveMoment, string[]> = {
    "heads-up": [
      `${hi}it's ${salon} with happy news: we are moving to a new home.${moveLine}${addressLine}${distanceLine} Same team, same phone number, same chair with your name on it.${parkingLine} ${choiceBook} — ${salon}${reachLine}`,
      `${hi}${salon} here — we wanted you to hear it from us first: we are moving.${moveLine}${addressLine}${distanceLine} Nothing about your visits changes except the door you walk through.${parkingLine} ${choiceBook}${reachLine}`,
      `${hi}big news from ${salon}: a new home for your nails.${moveLine}${addressLine}${distanceLine} Your tech, your usual set and your rhythm all come with us.${parkingLine} ${choiceBook} Thank you for being a regular.${reachLine}`,
    ],
    "last-days": [
      `${hi}it's ${salon} — these are our last days at the old spot, and we did not want you to arrive at a locked door.${moveLine}${addressLine}${distanceLine}${parkingLine} ${choiceBook} — ${salon}${reachLine}`,
      `${hi}${salon} here with a friendly reminder: we are saying goodbye to this address.${moveLine}${addressLine}${distanceLine} Your next ${svc} is at the new place, same time, same team.${parkingLine} ${choiceBook}${reachLine}`,
      `${hi}quick note from ${salon}: the old shop is closing its doors and the new one is almost ready.${moveLine}${addressLine}${distanceLine}${parkingLine} ${choiceBook} See you at the new home.${reachLine}`,
    ],
    "new-home": [
      `${hi}it's ${salon} — we are open at our new home and your chair came with us.${addressLine}${distanceLine}${parkingLine} ${choiceFirst} — ${salon}${reachLine}`,
      `${hi}${salon} here: the move is done and the new place is ready for your ${svc}.${addressLine}${distanceLine}${parkingLine} ${choiceFirst}${reachLine}`,
      `${hi}welcome to our new home at ${salon}.${addressLine}${distanceLine} Same team who knows your color and shape, in a space we cannot wait for you to see.${parkingLine} ${choiceFirst} Thank you for following us.${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
