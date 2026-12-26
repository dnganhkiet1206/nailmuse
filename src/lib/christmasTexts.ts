/**
 * Free "Christmas nails" text generator (public funnel).
 * Research 25/12/2026: the stretch from Thanksgiving through New
 * Year's Eve is the highest-revenue window of the year for most
 * nail salons, with booking volume up roughly 30–40% on holiday
 * parties, family gatherings and year-end photos; holiday
 * appointments start climbing in the third week of October and
 * roughly double by the first week of November, so December is
 * won in November, not December. The week before Christmas fills
 * first (Saturdays first of all) while early-December weekdays
 * stay the easiest chairs to get — and social is full of
 * owner-written "holiday prebooking reminder" countdowns and
 * December slot flyers. Winning move: open the holiday book with
 * a design-vote post (classic red and gold vs clean winter
 * neutral, so clients who skip the theme still book), give
 * regulars first pick of party-week times before the public post,
 * and lock BOTH chairs in one reply — an early-December weekday
 * refresh plus the Christmas-week set — so the quiet weekday and
 * the peak week fill together. Skip the blanket discount: peak
 * chairs sell at full price, and a % cut comes straight out of
 * the owner's share when techs are paid on the original ticket;
 * add value instead (accent nail, cuticle care). Honest by
 * construction: designs, price, party timing, times, perk and
 * contact are only ever the owner's own words — blank fields fall
 * back to neutral wording, templates never invent a price, date,
 * time, discount or scarcity, and never suggest a deposit, a
 * prepaid plan or a gift card (paid at the salon on the day).
 * Never mention alcohol. Pure templates: no AI cost, no signup.
 */

export const CHRISTMAS_MOMENTS = [
  { value: "books-open", label: "Social post — holiday book open, vote the look" },
  { value: "regular-text", label: "Text regulars — first pick of Christmas-week times" },
  { value: "december-pair", label: "Early-December refresh + Christmas-week set" },
] as const;

export type ChristmasMoment = (typeof CHRISTMAS_MOMENTS)[number]["value"];

export function isChristmasMoment(value: string): value is ChristmasMoment {
  return CHRISTMAS_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface ChristmasInput {
  salon: string;
  /** Regular's first name, only for the personal texts. */
  clientName?: string;
  /** Designs in the owner's words, e.g. "velvet red, gold French, clean winter nude". */
  service?: string;
  /** Price in the owner's words, e.g. "holiday art from $55". */
  price?: string;
  /** Party timing in the owner's words, e.g. "before your office party on Dec 18". */
  partyTiming?: string;
  /** Two real open times, e.g. "Tue 5pm or Wed 4:30pm". */
  times?: string;
  /** Small perk in the owner's words, e.g. "a free accent nail". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: ChristmasMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the Christmas moment. */
export function buildChristmasTexts(input: ChristmasInput): string[] {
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
  const serviceLine = service || "classic red and gold or a clean winter neutral set";
  const priceLine = price ? ` (${price})` : "";
  const perkLine = perk ? ` And ${perk}.` : "";
  const timingLine = partyTiming ? ` ${partyTiming}` : " before Christmas";
  const bookStep = times
    ? `I have ${times} open — which one is yours?`
    : contact
      ? `Message us here or at ${contact} and we will find your time.`
      : "Reply here and we will find your time.";
  const postStep = contact
    ? `Book at ${contact} — paid at the salon on the day.`
    : "Message us to book — paid at the salon on the day.";
  const pairStep = times
    ? `I can hold ${times} for the early-December refresh, and we pick your Christmas-week time together when you are here.`
    : "Reply with a weekday that suits you and we will line up both visits.";

  const banks: Record<ChristmasMoment, string[]> = {
    "books-open": [
      `The holiday book is open at ${salon}: ${serviceLine}${priceLine}.${perkLine} Classic red or clean winter neutral — vote in the comments, then book your lane${timingLine}. ${postStep} — ${salon}`,
      `Christmas nails are open at ${salon}: ${serviceLine}${priceLine}. Velvet red and gold for the bold, soft white and clean nude if themed is not your thing.${perkLine} Tell us your pick below. ${postStep} — ${salon}`,
      `Party season, family photos, one fresh set. ${salon} is booking ${serviceLine}${priceLine}${timingLine}.${perkLine} Comment your favorite look and tag who you are celebrating with. ${postStep} — ${salon}`,
    ],
    "regular-text": [
      `${hi}Christmas-week chairs go first, so regulars book first at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${bookStep} Send me an outfit or inspo photo and we will match your set. Paid at the salon on the day. — ${salon}`,
      `${hi}the holiday book just opened and you get first pick at ${salon}: ${serviceLine}${priceLine}${timingLine}.${perkLine} ${bookStep} Not into themed nails? A clean winter neutral counts too. — ${salon}`,
      `${hi}your Christmas set, your way, at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${bookStep} — ${salon}`,
    ],
    "december-pair": [
      `${hi}two-visit plan from ${salon}: an early-December weekday refresh, then your Christmas set${timingLine} — ${serviceLine}${priceLine}.${perkLine} ${pairStep} Both visits paid at the salon on the day. — ${salon}`,
      `${hi}fresh all month: a quiet weekday refresh in early December, then the Christmas-week set at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${pairStep} — ${salon}`,
      `${hi}December nails plus the Christmas set, from ${salon}: ${serviceLine}${priceLine}.${perkLine} ${pairStep} No need to pay anything ahead — each visit is paid at the salon. — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
