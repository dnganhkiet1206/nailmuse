/**
 * Free "fully booked capture" generator (public funnel).
 * Research 28/12/2026: a vague "sorry, we're full" sends the
 * client straight to the next name in search results — the
 * salon that answers with a real time first usually wins the
 * booking (fully-booked playbooks for salons, 12/2026;
 * walk-in conversion guides: never send a walk-in away with
 * only a no, offer first thing tomorrow and hold it now).
 * What keeps her is not an apology essay: thank her for
 * choosing the salon, say plainly which stretch is full, give
 * the next two real openings in the same text (reply 1 or 2),
 * say how long the chair is held, and offer a cancellation
 * list only when the owner really works one. Booking a later
 * slot now — then moving her up if something opens — stops
 * her dialling other salons. Distinct from walk-in wait
 * (she waits today) and cancellation fill (a chair opened):
 * this is the turn-away moment itself, when demand is proven
 * and one good text converts it into tomorrow's book. Honest
 * by construction: the full stretch, both openings and the
 * hold are only the owner's own choices — blanks stay
 * neutral, templates never invent a time, a price or a
 * waitlist, and never suggest a deposit, prepayment,
 * membership or gift card. Pure templates: no AI cost, no
 * signup.
 */

export const FULLY_BOOKED_MOMENTS = [
  { value: "full-today", label: "Full today — two next openings" },
  { value: "booked-out", label: "Booked out — hold her chair" },
  { value: "waitlist", label: "No date fits — cancellation list" },
] as const;

export type FullyBookedMoment =
  (typeof FULLY_BOOKED_MOMENTS)[number]["value"];

export function isFullyBookedMoment(
  value: string,
): value is FullyBookedMoment {
  return FULLY_BOOKED_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface FullyBookedInput {
  salon: string;
  clientName?: string;
  service?: string;
  /** Owner-chosen full stretch, e.g. "this weekend". Blank = neutral. */
  fullPeriod?: string;
  /** Two real next openings, e.g. "tomorrow 10am or Thu 2pm". Blank = neutral. */
  times?: string;
  /** How long the owner holds the chair, e.g. "until tonight". Blank = none. */
  hold?: string;
  contact?: string;
  moment: FullyBookedMoment;
  seed?: number;
}

/** Three copy-ready fully-booked capture texts matched to the moment. */
export function buildFullyBookedTexts(input: FullyBookedInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const fullPeriod = clean(input.fullPeriod ?? "", 60);
  const times = clean(input.times ?? "", 80);
  const hold = clean(input.hold ?? "", 60);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const svc = service || "appointment";
  const fullLine = fullPeriod
    ? `we are fully booked ${fullPeriod}`
    : "we are fully booked at the moment";
  const pair = times.split(/\s+or\s+/i).map((t) => t.trim()).filter(Boolean);
  const holdLine = hold ? ` We will hold your pick ${hold}.` : "";
  const choiceLine =
    pair.length >= 2
      ? `Reply 1 for ${pair[0]}, or 2 for ${pair[1]} — whichever suits you better, and the chair is yours.${holdLine}`
      : `Reply with a day that suits you and we will lock in the first opening that fits your ${svc}.${holdLine}`;
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<FullyBookedMoment, string[]> = {
    "full-today": [
      `${hi}thank you for choosing ${salon} — ${fullLine}, and we would love to take care of you. Here are our next real openings: ${choiceLine.charAt(0).toLowerCase()}${choiceLine.slice(1)} No need to keep calling around. — ${salon}${reachLine}`,
      `${hi}${salon} here, and thank you for thinking of us. ${fullLine.charAt(0).toUpperCase()}${fullLine.slice(1)}, but your ${svc} does not have to wait long: ${choiceLine.charAt(0).toLowerCase()}${choiceLine.slice(1)} We will confirm it right back.${reachLine}`,
      `${hi}it's ${salon} — thank you for choosing us. Good news and honest news: ${fullLine} because our regulars book ahead — and the next chairs are easy to claim. ${choiceLine} Reply once and you are on the book.${reachLine}`,
    ],
    "booked-out": [
      `${hi}thank you for choosing ${salon}. ${fullLine.charAt(0).toUpperCase()}${fullLine.slice(1)}, so let us lock your ${svc} in now instead of leaving it to chance: ${choiceLine.charAt(0).toLowerCase()}${choiceLine.slice(1)} If something sooner opens, you move up first. — ${salon}${reachLine}`,
      `${hi}${salon} here. ${fullLine.charAt(0).toUpperCase()}${fullLine.slice(1)} — that is our regulars keeping their chairs, and we want you on that list too. Book the sure thing now: ${choiceLine.charAt(0).toLowerCase()}${choiceLine.slice(1)} Sooner opening? You hear from us first.${reachLine}`,
      `${hi}it's ${salon}, with a straight answer: ${fullLine}. The way our regulars handle it is simple — hold the next real opening now, then move up if a chair frees. ${choiceLine} One reply and you can stop searching.${reachLine}`,
    ],
    waitlist: [
      `${hi}thank you for choosing ${salon}. ${fullLine.charAt(0).toUpperCase()}${fullLine.slice(1)}, and none of our next openings fit your week — so may we put you first on our cancellation list? When a chair opens we text you before anyone else, and you just reply yes or pass. Want the sure thing too? ${choiceLine} — ${salon}${reachLine}`,
      `${hi}${salon} here. ${fullLine.charAt(0).toUpperCase()}${fullLine.slice(1)}, but chairs open up most weeks when plans change. Join our cancellation list and you get the first text when one does — no pressure, just reply yes or pass. Or lock a later chair now: ${choiceLine.charAt(0).toLowerCase()}${choiceLine.slice(1)}${reachLine}`,
      `${hi}it's ${salon}. We cannot fit your ${svc} in ${fullPeriod || "right now"}, and we will not pretend otherwise. What we can do: first spot on our cancellation list, a text the moment a chair opens, and a later booking held as your backup. ${choiceLine} Tell us which way you prefer.${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
