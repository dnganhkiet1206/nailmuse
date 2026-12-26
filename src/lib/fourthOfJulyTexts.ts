/**
 * Free "Fourth of July nails" text generator (public funnel).
 * Research 26/12/2026: July is the Fourth of July + vacation
 * peak — red, white and blue sets and long-wear pedicures
 * booked a day or two before the beach, lake or pool weekend,
 * promoted two to three weeks ahead (marketing calendars put
 * the announcement in mid-to-late June). Social is full of
 * owner-written "GET READY TO SPARKLE" flyers in late June and
 * open-hours posts in the first days of July: whether the
 * salon is open, on short hours or closed on the holiday is
 * itself the announcement clients search for. Winning move:
 * open late June with a design-vote post (red, white and blue
 * vs a clean summer neutral for clients who skip the theme),
 * text regulars first pick of pre-holiday times with the
 * owner's own holiday hours stated plainly, and lock the
 * mid-July refresh in the same reply — a patriotic set has a
 * built-in expiry date, so the refresh chair gets an owner
 * before the fireworks. Skip the blanket discount:
 * pre-holiday chairs are deadline chairs, and a % cut comes
 * straight out of the owner's share when techs are paid on
 * the original ticket; add value instead (accent nail, longer
 * massage). Honest by construction: designs, price, holiday
 * timing, holiday hours, times, perk and contact are only
 * ever the owner's own words — blank fields fall back to
 * neutral wording, templates never invent a price, date,
 * time, open/closed claim, discount or scarcity, and never
 * suggest a deposit, a prepaid plan or a gift card (paid at
 * the salon on the day). Family weekend: keep copy
 * family-welcome, never mention alcohol. No medical claims.
 * Pure templates: no AI cost, no signup.
 */

export const FOURTH_OF_JULY_MOMENTS = [
  { value: "design-vote", label: "Social post — July book open, vote the look" },
  { value: "regular-text", label: "Text regulars — first pick + holiday hours" },
  { value: "holiday-pair", label: "Holiday set + mid-July refresh, locked" },
] as const;

export type FourthOfJulyMoment = (typeof FOURTH_OF_JULY_MOMENTS)[number]["value"];

export function isFourthOfJulyMoment(value: string): value is FourthOfJulyMoment {
  return FOURTH_OF_JULY_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface FourthOfJulyInput {
  salon: string;
  /** Regular's first name, only for the personal texts. */
  clientName?: string;
  /** Designs in the owner's words, e.g. "red chrome, star accent, clean summer neutral". */
  service?: string;
  /** Price in the owner's words, e.g. "holiday art from $55". */
  price?: string;
  /** Holiday timing in the owner's words, e.g. "before the long weekend". */
  partyTiming?: string;
  /** Holiday hours in the owner's words, e.g. "open July 4, 10am-2pm" or "closed July 4". */
  holidayHours?: string;
  /** Two real open times, e.g. "Wed 5pm or Thu 4:30pm". */
  times?: string;
  /** Small perk in the owner's words, e.g. "a free accent nail". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: FourthOfJulyMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the Fourth of July moment. */
export function buildFourthOfJulyTexts(input: FourthOfJulyInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const price = clean(input.price ?? "", 100);
  const partyTiming = clean(input.partyTiming ?? "", 100);
  const holidayHours = clean(input.holidayHours ?? "", 100);
  const times = clean(input.times ?? "", 100);
  const perk = clean(input.perk ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const serviceLine = service || "red, white and blue, or a clean summer neutral";
  const priceLine = price ? ` (${price})` : "";
  const perkLine = perk ? ` And ${perk}.` : "";
  const timingLine = partyTiming ? ` ${partyTiming}` : " before the holiday weekend";
  const hoursLine = holidayHours ? ` Holiday hours: ${holidayHours}.` : "";
  const bookStep = times
    ? `I have ${times} open — which one is yours?`
    : contact
      ? `Message us here or at ${contact} and we will find your time.`
      : "Reply here and we will find your time.";
  const postStep = contact
    ? `Book at ${contact} — paid at the salon on the day.`
    : "Message us to book — paid at the salon on the day.";
  const pairStep = times
    ? `I can hold ${times} for your holiday set, and we pick your mid-July refresh time together when you are here.`
    : "Reply with a day that suits you and we will line up both visits.";

  const banks: Record<FourthOfJulyMoment, string[]> = {
    "design-vote": [
      `Fourth of July nails are open at ${salon}: ${serviceLine}${priceLine}.${perkLine} Stars and stripes or clean summer neutral — vote in the comments, then book your lane${timingLine}.${hoursLine} ${postStep} — ${salon}`,
      `Beach, lake or backyard weekend coming up? ${salon} is booking ${serviceLine}${priceLine}${timingLine}.${perkLine} Pedicures that hold up in the water, sets that still look fresh in photos.${hoursLine} Tell us your pick below. ${postStep} — ${salon}`,
      `The July book is open at ${salon}: ${serviceLine}${priceLine}. Patriotic for the holiday, soft neutral if themed is not your thing.${perkLine}${hoursLine} Comment your favorite look. ${postStep} — ${salon}`,
    ],
    "regular-text": [
      `${hi}pre-holiday chairs go first, so regulars book first at ${salon}: ${serviceLine}${priceLine}.${perkLine}${hoursLine} ${bookStep} Send me an inspo photo and we will match your set. Paid at the salon on the day. — ${salon}`,
      `${hi}Fourth of July booking just opened and you get first pick at ${salon}: ${serviceLine}${priceLine}${timingLine}.${perkLine}${hoursLine} ${bookStep} Not into themed nails? A clean summer neutral counts too. — ${salon}`,
      `${hi}your holiday set, your way, at ${salon}: ${serviceLine}${priceLine}.${perkLine}${hoursLine} ${bookStep} — ${salon}`,
    ],
    "holiday-pair": [
      `${hi}two-visit plan from ${salon}: your set${timingLine}, then your refresh locked for mid-July when the holiday colors come off — ${serviceLine}${priceLine}.${perkLine}${hoursLine} ${pairStep} Both visits paid at the salon on the day. — ${salon}`,
      `${hi}fresh for the fireworks and fresh after: a Fourth of July set now, then the mid-July refresh at ${salon}: ${serviceLine}${priceLine}.${perkLine}${hoursLine} ${pairStep} — ${salon}`,
      `${hi}holiday nails plus the refresh chair, from ${salon}: ${serviceLine}${priceLine}.${perkLine}${hoursLine} ${pairStep} No need to pay anything ahead — each visit is paid at the salon. — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
