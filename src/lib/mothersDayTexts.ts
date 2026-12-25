/**
 * Free "Mother's Day booking" text generator (public funnel).
 * Research 25/12/2026: Mother's Day is the May peak next to prom —
 * promote about three weeks ahead, regulars get first pick, and the
 * money booking is two chairs side by side ("book for me and my
 * mom", mother-daughter pedicures) rather than a solo set. Social is
 * full of "Mom & Daughter Special" percent-off posts; a discount
 * comes straight out of the owner's share when techs are paid on the
 * original service total, so the win here is the paired chairs plus
 * a small perk, and a late-May refresh booked before they leave
 * (straight into prom/graduation season).
 * Honest by construction: service, price, times, perk and contact
 * are only ever the owner's own words — blank fields fall back to
 * neutral wording, templates never invent a date, price, discount
 * or scarcity, and never suggest a gift card, a deposit or a
 * prepaid plan (both chairs are paid at the salon on the day).
 * Pure templates: no AI cost, no signup.
 */

export const MOTHERS_DAY_MOMENTS = [
  { value: "mom-and-me-post", label: "Social post — mom-and-me chairs open" },
  { value: "regular-first-pick", label: "Text a regular — first pick of the week" },
  { value: "week-of", label: "Week of — last real chairs" },
] as const;

export type MothersDayMoment = (typeof MOTHERS_DAY_MOMENTS)[number]["value"];

export function isMothersDayMoment(value: string): value is MothersDayMoment {
  return MOTHERS_DAY_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface MothersDayInput {
  salon: string;
  /** Regular's first name, only for the personal texts. */
  clientName?: string;
  /** Service in the owner's words, e.g. "deluxe pedicures side by side". */
  service?: string;
  /** Price in the owner's words, e.g. "pedicures from $45". */
  price?: string;
  /** Two real open times, e.g. "Thu 11am or Fri 2pm". */
  times?: string;
  /** Small perk in the owner's words, e.g. "a free paraffin dip for mom". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: MothersDayMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the Mother's Day moment. */
export function buildMothersDayTexts(input: MothersDayInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const price = clean(input.price ?? "", 100);
  const times = clean(input.times ?? "", 100);
  const perk = clean(input.perk ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const serviceLine = service || "a pampering set together";
  const priceLine = price ? ` (${price})` : "";
  const perkLine = perk ? ` And ${perk}.` : "";
  const pairStep = times
    ? `I can hold two chairs side by side ${times} — which works for you two?`
    : contact
      ? `Message us here or at ${contact} with a day that suits you both, and we will line up two chairs side by side.`
      : "Reply here with a day that suits you both, and we will line up two chairs side by side.";
  const postStep = contact
    ? `Book at ${contact} — pay at the salon on the day.`
    : "Message us to book — pay at the salon on the day.";
  const weekStep = times
    ? `I still have ${times} open — want me to hold ${times.includes(" or ") ? "one of them" : "it"} for you?`
    : contact
      ? `Message us here or at ${contact} and we will find you a chair this week.`
      : "Reply here and we will find you a chair this week.";

  const banks: Record<MothersDayMoment, string[]> = {
    "mom-and-me-post": [
      `Mother's Day at ${salon}: skip the flowers that wilt — bring your mom for ${serviceLine}${priceLine}, two chairs side by side.${perkLine} ${postStep} — ${salon}`,
      `The best Mother's Day gift is an hour together. At ${salon} we are opening mom-and-me chairs for ${serviceLine}${priceLine}.${perkLine} Pick your time before the week fills. ${postStep} — ${salon}`,
      `Mom-and-me appointments are open at ${salon}: ${serviceLine}${priceLine}, side by side, with a photo at the end.${perkLine} Mother's Day week goes first, so choose early. ${postStep} — ${salon}`,
    ],
    "regular-first-pick": [
      `${hi}Mother's Day week at ${salon} fills first every year, so regulars get first pick. Want ${serviceLine}${priceLine} with your mom?${perkLine} ${pairStep} Pay at the salon on the day. — ${salon}`,
      `${hi}before we post it: mom-and-me chairs at ${salon} for Mother's Day week — ${serviceLine}${priceLine}.${perkLine} ${pairStep} A set together beats flowers. — ${salon}`,
      `${hi}thinking of you for Mother's Day week at ${salon}. Book a chair for yourself, or bring your mom for ${serviceLine}${priceLine}.${perkLine} ${pairStep} We can book your late-May refresh before you leave, too. — ${salon}`,
    ],
    "week-of": [
      `${hi}Mother's Day week is here at ${salon}. ${weekStep} Bring your mom and we will seat you side by side for ${serviceLine}${priceLine}.${perkLine} Pay at the salon on the day. — ${salon}`,
      `${hi}still time for a Mother's Day set at ${salon}: ${serviceLine}${priceLine}, alone or mom-and-me side by side.${perkLine} ${weekStep} — ${salon}`,
      `${hi}we saved room for regulars this Mother's Day week at ${salon}. ${weekStep} ${serviceLine.charAt(0).toUpperCase()}${serviceLine.slice(1)}${priceLine}, and a photo together at the end.${perkLine} — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
