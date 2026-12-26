/**
 * Free "Spring break nails" text generator (public funnel).
 * Research 26/12/2026: Easter + spring break (Mar–Apr) is the
 * first pedicure wave after the slow winter — travel nails and
 * the first sandal-ready feet of the year, promoted two to
 * three weeks ahead; the first warm weeks kick off pedicure
 * demand within 24–48 hours, and spring break is a named
 * secondary spike right before the travel window. The set
 * belongs in the last few days before leaving, not the week
 * before, so it still looks fresh in trip photos; gel or dip
 * on hands and gel on toes hold up through sand, water and
 * packing. Social is full of owner-written "BOOK YOUR SPRING
 * BREAK NAILS" / "Books Open" flyers. Winning move: open
 * March with a design-vote post (pastel and bright spring
 * color vs a clean spring neutral for clients who skip the
 * theme), text regulars first pick of pre-trip times before
 * the public post, and lock the after-trip refresh in the
 * same reply — sun, sand and pool water wear a set down, so
 * the refresh chair gets an owner before the client leaves.
 * Skip the blanket discount: pre-trip chairs are deadline
 * chairs, and a % cut comes straight out of the owner's
 * share when techs are paid on the original ticket; add
 * value instead (accent nail, longer massage). Honest by
 * construction: designs, price, trip timing, times, perk and
 * contact are only ever the owner's own words — blank fields
 * fall back to neutral wording, templates never invent a
 * price, date, time, discount or scarcity, and never suggest
 * a deposit, a prepaid plan or a gift card (paid at the
 * salon on the day). Spring-break clients can be young: keep
 * copy parent-welcome, never mention alcohol, and never ask
 * for personal details beyond the booking. No medical
 * claims. Pure templates: no AI cost, no signup.
 */

export const SPRING_BREAK_MOMENTS = [
  { value: "design-vote", label: "Social post — spring break book open, vote the look" },
  { value: "regular-text", label: "Text regulars — first pick before the trip" },
  { value: "trip-pair", label: "Before the trip + refresh after, locked" },
] as const;

export type SpringBreakMoment = (typeof SPRING_BREAK_MOMENTS)[number]["value"];

export function isSpringBreakMoment(value: string): value is SpringBreakMoment {
  return SPRING_BREAK_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface SpringBreakInput {
  salon: string;
  /** Regular's first name, only for the personal texts. */
  clientName?: string;
  /** Designs in the owner's words, e.g. "pastel chrome, coral gloss, clean spring neutral". */
  service?: string;
  /** Price in the owner's words, e.g. "spring art from $55". */
  price?: string;
  /** Trip timing in the owner's words, e.g. "before you leave on Mar 14". */
  partyTiming?: string;
  /** Two real open times, e.g. "Wed 5pm or Thu 4:30pm". */
  times?: string;
  /** Small perk in the owner's words, e.g. "a free accent nail". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: SpringBreakMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the spring break moment. */
export function buildSpringBreakTexts(input: SpringBreakInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const price = clean(input.price ?? "", 100);
  const partyTiming = clean(input.partyTiming ?? "", 100);
  const times = clean(input.times ?? "", 100);
  const perk = clean(input.perk ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const serviceLine = service || "pastel or bright spring color, or a clean spring neutral";
  const priceLine = price ? ` (${price})` : "";
  const perkLine = perk ? ` And ${perk}.` : "";
  const timingLine = partyTiming ? ` ${partyTiming}` : " before spring break";
  const bookStep = times
    ? `I have ${times} open — which one is yours?`
    : contact
      ? `Message us here or at ${contact} and we will find your time.`
      : "Reply here and we will find your time.";
  const postStep = contact
    ? `Book at ${contact} — paid at the salon on the day.`
    : "Message us to book — paid at the salon on the day.";
  const pairStep = times
    ? `I can hold ${times} for your pre-trip set, and we pick your after-trip refresh time together when you are here.`
    : "Reply with a day that suits you and we will line up both visits.";

  const banks: Record<SpringBreakMoment, string[]> = {
    "design-vote": [
      `Spring break nails are open at ${salon}: ${serviceLine}${priceLine}.${perkLine} Pastel chrome or clean spring neutral — vote in the comments, then book your lane${timingLine}. ${postStep} — ${salon}`,
      `First pedicure wave of the year at ${salon}: ${serviceLine}${priceLine}. Bright spring color for the trip, soft neutral if themed is not your thing.${perkLine} Tell us your pick below. ${postStep} — ${salon}`,
      `Trip coming up? Book the set for the last few days before you leave so it still looks fresh in photos. ${salon} is booking ${serviceLine}${priceLine}${timingLine}.${perkLine} Comment your favorite look. ${postStep} — ${salon}`,
    ],
    "regular-text": [
      `${hi}pre-trip chairs go first, so regulars book first at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${bookStep} Send me an inspo photo and we will match your set. Paid at the salon on the day. — ${salon}`,
      `${hi}spring break booking just opened and you get first pick at ${salon}: ${serviceLine}${priceLine}${timingLine}.${perkLine} ${bookStep} Not into bright color? A clean spring neutral counts too. — ${salon}`,
      `${hi}your spring break set, your way, at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${bookStep} — ${salon}`,
    ],
    "trip-pair": [
      `${hi}two-visit plan from ${salon}: your set${timingLine}, then your refresh locked for after the trip — ${serviceLine}${priceLine}.${perkLine} ${pairStep} Both visits paid at the salon on the day. — ${salon}`,
      `${hi}fresh there and fresh back: a spring break set now, then the after-trip refresh at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${pairStep} — ${salon}`,
      `${hi}spring break nails plus the refresh chair, from ${salon}: ${serviceLine}${priceLine}.${perkLine} ${pairStep} No need to pay anything ahead — each visit is paid at the salon. — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
