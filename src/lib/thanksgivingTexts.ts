/**
 * Free "Thanksgiving nails" text generator (public funnel).
 * Research 26/12/2026: the Monday, Tuesday and Wednesday before
 * Thanksgiving are consistently among the busiest salon days of
 * the fall — family dinners, travel and photos all land on one
 * Thursday, so the set has to be done before the cooking starts
 * (gel/builder holds up through dish soap and prep work; a fresh
 * set Sunday–Tuesday is the sweet spot). The winning palette is
 * warm and grown-up: cranberry, espresso/chocolate brown,
 * tortoiseshell, burnt orange, olive and gold accents, with a
 * clean nude-and-gold lane for clients who skip the theme and
 * want a set that carries into December. Social is full of
 * owner-written November availability flyers and slot lists.
 * Winning move: open November with a design-vote post, text
 * regulars first pick of pre-Thanksgiving times before the
 * public post, and lock the December holiday chair in the same
 * reply — the Thanksgiving set grows out right when Christmas
 * week fills, so the December book gets owners in November.
 * Skip the blanket discount: peak chairs sell at full price, and
 * a % cut comes straight out of the owner's share when techs are
 * paid on the original ticket; add value instead (accent nail,
 * cuticle care). Honest by construction: designs, price, travel
 * timing, times, perk and contact are only ever the owner's own
 * words — blank fields fall back to neutral wording, templates
 * never invent a price, date, time, discount or scarcity, and
 * never suggest a deposit, a prepaid plan or a gift card (paid
 * at the salon on the day). Never mention alcohol. Pure
 * templates: no AI cost, no signup.
 */

export const THANKSGIVING_MOMENTS = [
  { value: "design-vote", label: "Social post — November book open, vote the look" },
  { value: "regular-text", label: "Text regulars — first pick before Thanksgiving" },
  { value: "december-lock", label: "Thanksgiving set + December chair locked" },
] as const;

export type ThanksgivingMoment = (typeof THANKSGIVING_MOMENTS)[number]["value"];

export function isThanksgivingMoment(value: string): value is ThanksgivingMoment {
  return THANKSGIVING_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface ThanksgivingInput {
  salon: string;
  /** Regular's first name, only for the personal texts. */
  clientName?: string;
  /** Designs in the owner's words, e.g. "cranberry gloss, espresso, tortoiseshell, clean nude with gold". */
  service?: string;
  /** Price in the owner's words, e.g. "fall art from $55". */
  price?: string;
  /** Travel/dinner timing in the owner's words, e.g. "before you travel on Nov 25". */
  partyTiming?: string;
  /** Two real open times, e.g. "Mon 5pm or Tue 4:30pm". */
  times?: string;
  /** Small perk in the owner's words, e.g. "a free accent nail". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: ThanksgivingMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the Thanksgiving moment. */
export function buildThanksgivingTexts(input: ThanksgivingInput): string[] {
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
  const serviceLine = service || "cranberry, espresso brown or a clean nude with a gold accent";
  const priceLine = price ? ` (${price})` : "";
  const perkLine = perk ? ` And ${perk}.` : "";
  const timingLine = partyTiming ? ` ${partyTiming}` : " before Thanksgiving";
  const bookStep = times
    ? `I have ${times} open — which one is yours?`
    : contact
      ? `Message us here or at ${contact} and we will find your time.`
      : "Reply here and we will find your time.";
  const postStep = contact
    ? `Book at ${contact} — paid at the salon on the day.`
    : "Message us to book — paid at the salon on the day.";
  const pairStep = times
    ? `I can hold ${times} for your Thanksgiving set, and we pick your December holiday time together when you are here.`
    : "Reply with a day that suits you and we will line up both visits.";

  const banks: Record<ThanksgivingMoment, string[]> = {
    "design-vote": [
      `November nails are open at ${salon}: ${serviceLine}${priceLine}.${perkLine} Cranberry gloss or clean nude with gold — vote in the comments, then book your lane${timingLine}. ${postStep} — ${salon}`,
      `Thanksgiving sets are open at ${salon}: ${serviceLine}${priceLine}. Warm fall color for the table, soft nude and gold if themed is not your thing.${perkLine} Tell us your pick below. ${postStep} — ${salon}`,
      `Family dinner, travel, photos — one fresh set that holds up through the cooking. ${salon} is booking ${serviceLine}${priceLine}${timingLine}.${perkLine} Comment your favorite look. ${postStep} — ${salon}`,
    ],
    "regular-text": [
      `${hi}the days before Thanksgiving go first, so regulars book first at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${bookStep} Send me an inspo photo and we will match your set. Paid at the salon on the day. — ${salon}`,
      `${hi}November booking just opened and you get first pick at ${salon}: ${serviceLine}${priceLine}${timingLine}.${perkLine} ${bookStep} Not into fall color? A clean nude with gold counts too, and it carries into December. — ${salon}`,
      `${hi}your Thanksgiving set, your way, at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${bookStep} — ${salon}`,
    ],
    "december-lock": [
      `${hi}two-visit plan from ${salon}: your Thanksgiving set${timingLine}, then your December holiday set locked before Christmas week fills — ${serviceLine}${priceLine}.${perkLine} ${pairStep} Both visits paid at the salon on the day. — ${salon}`,
      `${hi}fresh through the holidays: a Thanksgiving set now, then the December holiday set at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${pairStep} — ${salon}`,
      `${hi}Thanksgiving nails plus the December chair, from ${salon}: ${serviceLine}${priceLine}.${perkLine} ${pairStep} No need to pay anything ahead — each visit is paid at the salon. — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
