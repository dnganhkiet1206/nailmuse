/**
 * Free "Halloween / fall nails" text generator (public funnel).
 * Research 25/12/2026: October is the most shareable nail month of
 * the fall — Halloween art posts early in the month, design-vote
 * posts pull comments, and salons that win offer two lanes (spooky-
 * cute themed sets AND deep fall neutrals for clients who skip the
 * theme) instead of one look. Social is full of owner-written
 * "October special" flyers leading with 10-20% off, which comes
 * straight out of the owner's share when techs are paid on the
 * original ticket. Winning move: a vote post that starts the
 * conversation, regulars get first pick of party-weekend times with
 * a costume/inspo photo match, and the after-Halloween refresh into
 * Thanksgiving browns is locked in the same reply so the themed set
 * becomes a November chair instead of a one-off. Honest by
 * construction: designs, price, party timing, times, perk and
 * contact are only ever the owner's own words — blank fields fall
 * back to neutral wording, templates never invent a price, date,
 * time, discount or scarcity, and never suggest a deposit, a
 * prepaid plan or a gift card (paid at the salon on the day).
 * Keep it cute, never gory, and never mention alcohol. Pure
 * templates: no AI cost, no signup.
 */

export const HALLOWEEN_MOMENTS = [
  { value: "design-vote", label: "Social post — vote: spooky-cute or fall neutral" },
  { value: "regular-text", label: "Text regulars — first pick of party-weekend times" },
  { value: "refresh-pair", label: "Halloween set + lock the after-Halloween refresh" },
] as const;

export type HalloweenMoment = (typeof HALLOWEEN_MOMENTS)[number]["value"];

export function isHalloweenMoment(value: string): value is HalloweenMoment {
  return HALLOWEEN_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface HalloweenInput {
  salon: string;
  /** Regular's first name, only for the personal texts. */
  clientName?: string;
  /** Designs in the owner's words, e.g. "tiny ghosts, matte black, tortoiseshell". */
  service?: string;
  /** Price in the owner's words, e.g. "Halloween art from $55". */
  price?: string;
  /** Party timing in the owner's words, e.g. "before your party on Oct 31". */
  partyTiming?: string;
  /** Two real open times, e.g. "Thu 5pm or Fri 4:30pm". */
  times?: string;
  /** Small perk in the owner's words, e.g. "a free accent nail". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: HalloweenMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the Halloween moment. */
export function buildHalloweenTexts(input: HalloweenInput): string[] {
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
  const serviceLine = service || "spooky-cute art or a deep fall set";
  const priceLine = price ? ` (${price})` : "";
  const perkLine = perk ? ` And ${perk}.` : "";
  const timingLine = partyTiming ? ` ${partyTiming}` : " before Halloween";
  const bookStep = times
    ? `I have ${times} open — which one is yours?`
    : contact
      ? `Message us here or at ${contact} and we will find your time.`
      : "Reply here and we will find your time.";
  const postStep = contact
    ? `Book at ${contact} — paid at the salon on the day.`
    : "Message us to book — paid at the salon on the day.";
  const pairStep = times
    ? `I can hold ${times} for the Halloween set, and we pick your refresh time together when you are here.`
    : "Reply with a day that suits you and we will line up both visits.";

  const banks: Record<HalloweenMoment, string[]> = {
    "design-vote": [
      `Spooky-cute or fall neutral — which team are you? At ${salon} this October: ${serviceLine}${priceLine}.${perkLine} Vote in the comments, then book your lane before the party weekend. ${postStep} — ${salon}`,
      `October nails are open at ${salon}: ${serviceLine}${priceLine}. Tiny ghosts and matte black for the bold, warm browns and tortoiseshell if themed is not your thing.${perkLine} Tell us your pick below. ${postStep} — ${salon}`,
      `Halloween, but make it cute. ${salon} is booking ${serviceLine}${priceLine}${timingLine}.${perkLine} Comment your favorite look and tag the friend who needs matching nails. ${postStep} — ${salon}`,
    ],
    "regular-text": [
      `${hi}October is here and you get first pick at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${bookStep} Send me a costume or inspo photo and we will match your set. Paid at the salon on the day. — ${salon}`,
      `${hi}party weekend fills first, so regulars book first at ${salon}: ${serviceLine}${priceLine}${timingLine}.${perkLine} ${bookStep} Not into themed nails? A deep fall set counts too. — ${salon}`,
      `${hi}your Halloween set, your way, at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${bookStep} — ${salon}`,
    ],
    "refresh-pair": [
      `${hi}two-visit October plan from ${salon}: ${serviceLine}${priceLine}${timingLine}, then a refresh into warm fall browns after Halloween so the set carries into November.${perkLine} ${pairStep} Both visits paid at the salon on the day. — ${salon}`,
      `${hi}spooky now, polished after: ${serviceLine}${priceLine} at ${salon}${timingLine}, and we set your after-Halloween refresh before you leave the chair.${perkLine} ${pairStep} — ${salon}`,
      `${hi}Halloween nails plus a November refresh, from ${salon}: ${serviceLine}${priceLine}.${perkLine} ${pairStep} No need to pay anything ahead — each visit is paid at the salon. — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
