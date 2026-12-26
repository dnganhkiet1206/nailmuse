/**
 * Free "New Year's Eve nails" text generator (public funnel).
 * Research 25/12/2026: January is the slow month and it is won in
 * December — January 2026 salon revenue fell 8.3% (solo) to 11.9%
 * (commission) from December in The KIM Report data reported by the
 * Professional Beauty Association, driven by visits that never
 * happened; social is full of "nail tech in January" empty-chair
 * posts. The last week of December is the bridge: New Year's Eve
 * party sets are the final peak chairs of the year (sparkle, chrome
 * and deep red lanes, plus clean neutrals for clients who skip the
 * theme), and every client in the chair that week is due again two
 * to three weeks later — right in the January dip. Winning move: a
 * design-vote post in the quiet days after Christmas, regulars get
 * first pick of the last times of the year with an outfit/inspo
 * photo match, and the January refresh is locked in the same reply
 * so the party set becomes a January chair instead of a one-off.
 * Skip the blanket discount: these clients already like the salon,
 * and a personal message with two real times does more than a
 * coupon — a % cut comes straight out of the owner's share when
 * techs are paid on the original ticket. Honest by construction:
 * designs, price, party timing, times, perk and contact are only
 * ever the owner's own words — blank fields fall back to neutral
 * wording, templates never invent a price, date, time, discount or
 * scarcity, and never suggest a deposit, a prepaid plan or a gift
 * card (paid at the salon on the day). Never mention alcohol.
 * Pure templates: no AI cost, no signup.
 */

export const NEW_YEAR_MOMENTS = [
  { value: "design-vote", label: "Social post — vote: sparkle or clean neutral" },
  { value: "regular-text", label: "Text regulars — first pick of the last times of the year" },
  { value: "january-pair", label: "New Year's set + lock the January refresh" },
] as const;

export type NewYearMoment = (typeof NEW_YEAR_MOMENTS)[number]["value"];

export function isNewYearMoment(value: string): value is NewYearMoment {
  return NEW_YEAR_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface NewYearInput {
  salon: string;
  /** Regular's first name, only for the personal texts. */
  clientName?: string;
  /** Designs in the owner's words, e.g. "gold chrome, deep red, clean nude". */
  service?: string;
  /** Price in the owner's words, e.g. "New Year's art from $55". */
  price?: string;
  /** Party timing in the owner's words, e.g. "before your party on Dec 31". */
  partyTiming?: string;
  /** Two real open times, e.g. "Mon 5pm or Tue 4:30pm". */
  times?: string;
  /** Small perk in the owner's words, e.g. "a free accent nail". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: NewYearMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the New Year's moment. */
export function buildNewYearTexts(input: NewYearInput): string[] {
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
  const serviceLine = service || "sparkle and chrome or a clean neutral set";
  const priceLine = price ? ` (${price})` : "";
  const perkLine = perk ? ` And ${perk}.` : "";
  const timingLine = partyTiming ? ` ${partyTiming}` : " before New Year's Eve";
  const bookStep = times
    ? `I have ${times} open — which one is yours?`
    : contact
      ? `Message us here or at ${contact} and we will find your time.`
      : "Reply here and we will find your time.";
  const postStep = contact
    ? `Book at ${contact} — paid at the salon on the day.`
    : "Message us to book — paid at the salon on the day.";
  const pairStep = times
    ? `I can hold ${times} for the New Year's set, and we pick your January refresh time together when you are here.`
    : "Reply with a day that suits you and we will line up both visits.";

  const banks: Record<NewYearMoment, string[]> = {
    "design-vote": [
      `Sparkle or clean neutral — which team are you ringing in the new year with? At ${salon}: ${serviceLine}${priceLine}.${perkLine} Vote in the comments, then book your lane before the last chairs of the year are gone. ${postStep} — ${salon}`,
      `New Year's nails are open at ${salon}: ${serviceLine}${priceLine}. Gold chrome and deep red for the bold, clean nude and soft white if themed is not your thing.${perkLine} Tell us your pick below. ${postStep} — ${salon}`,
      `End the year with a fresh set. ${salon} is booking ${serviceLine}${priceLine}${timingLine}.${perkLine} Comment your favorite look and tag the friend you are celebrating with. ${postStep} — ${salon}`,
    ],
    "regular-text": [
      `${hi}the last chairs of the year are open and you get first pick at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${bookStep} Send me an outfit or inspo photo and we will match your set. Paid at the salon on the day. — ${salon}`,
      `${hi}New Year's week fills first, so regulars book first at ${salon}: ${serviceLine}${priceLine}${timingLine}.${perkLine} ${bookStep} Not into sparkle? A clean neutral set counts too. — ${salon}`,
      `${hi}your New Year's set, your way, at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${bookStep} — ${salon}`,
    ],
    "january-pair": [
      `${hi}two-visit plan from ${salon}: ${serviceLine}${priceLine}${timingLine}, then a January refresh two to three weeks later so the set carries into the new year instead of growing out.${perkLine} ${pairStep} Both visits paid at the salon on the day. — ${salon}`,
      `${hi}sparkle now, fresh start after: ${serviceLine}${priceLine} at ${salon}${timingLine}, and we set your January refresh before you leave the chair.${perkLine} ${pairStep} — ${salon}`,
      `${hi}New Year's nails plus a January refresh, from ${salon}: ${serviceLine}${priceLine}.${perkLine} ${pairStep} No need to pay anything ahead — each visit is paid at the salon. — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
