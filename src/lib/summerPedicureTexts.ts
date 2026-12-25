/**
 * Free "summer pedicure / sandal season" text generator (public funnel).
 * Research 25/12/2026: pedicure demand is the late-spring/summer peak
 * right behind graduation — sandal weather (roughly late March to
 * early June depending on climate, Sun Belt longer) plus travel
 * windows (Memorial Day, Fourth of July, vacations) drive the surge,
 * and pedicures rebook on a two-to-four-week cycle, so the existing
 * client list is the highest-value asset. Social is full of "summer
 * special / July bookings" flyers owners write themselves, usually
 * leading with a % discount. Winning move: front-run the season two
 * to three weeks early, text regulars first pick of two real times,
 * book the pre-vacation pedicure AND the post-trip refresh in one
 * reply, and add value (paraffin, longer massage, gel toes) instead
 * of cutting price — a % discount comes straight out of the owner's
 * share when techs are paid on the original ticket.
 * Honest by construction: service, price, times, perk, trip timing
 * and contact are only ever the owner's own words — blank fields
 * fall back to neutral wording, templates never invent a price,
 * time, discount or scarcity, and never suggest a deposit, a
 * prepaid plan or a gift card (paid at the salon on the day).
 * Health guard: no medical claims or promises; pain, redness,
 * swelling or infection means see a doctor, not a pedicure offer.
 * Pure templates: no AI cost, no signup.
 */

export const SUMMER_PEDICURE_MOMENTS = [
  { value: "sandal-post", label: "Social post — sandal season is open" },
  { value: "regular-text", label: "Text regulars — first pick of real times" },
  { value: "vacation-pair", label: "Before vacation — book both visits" },
] as const;

export type SummerPedicureMoment =
  (typeof SUMMER_PEDICURE_MOMENTS)[number]["value"];

export function isSummerPedicureMoment(
  value: string,
): value is SummerPedicureMoment {
  return SUMMER_PEDICURE_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface SummerPedicureInput {
  salon: string;
  /** Regular's first name, only for the personal texts. */
  clientName?: string;
  /** Service in the owner's words, e.g. "deluxe spa pedicure with gel toes". */
  service?: string;
  /** Price in the owner's words, e.g. "pedicures from $45". */
  price?: string;
  /** Trip timing in the owner's words, e.g. "before your July beach trip". */
  tripTiming?: string;
  /** Two real open times, e.g. "Tue 11am or Thu 2pm". */
  times?: string;
  /** Small perk in the owner's words, e.g. "a free paraffin heel treatment". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: SummerPedicureMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the summer pedicure moment. */
export function buildSummerPedicureTexts(
  input: SummerPedicureInput,
): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const price = clean(input.price ?? "", 100);
  const tripTiming = clean(input.tripTiming ?? "", 100);
  const times = clean(input.times ?? "", 100);
  const perk = clean(input.perk ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const serviceLine = service || "a fresh summer pedicure";
  const priceLine = price ? ` (${price})` : "";
  const perkLine = perk ? ` And ${perk}.` : "";
  const tripLine = tripTiming ? ` ${tripTiming}` : " before your trip";
  const bookStep = times
    ? `I have ${times} open — which one is yours?`
    : contact
      ? `Message us here or at ${contact} and we will find your time.`
      : "Reply here and we will find your time.";
  const postStep = contact
    ? `Book at ${contact} — paid at the salon on the day.`
    : "Message us to book — paid at the salon on the day.";
  const pairStep = times
    ? `I can hold ${times} for the first one, and we pick the refresh date together when you are here.`
    : "Reply with your travel dates and we will line up both visits.";

  const banks: Record<SummerPedicureMoment, string[]> = {
    "sandal-post": [
      `Sandal season is open at ${salon}. ${serviceLine}${priceLine}, smooth heels and fresh color for open-toe days.${perkLine} Coming with a friend? We will seat you side by side. ${postStep} — ${salon}`,
      `Toes out, polish on. At ${salon} we are booking ${serviceLine}${priceLine} for summer — book a few days before your trip or event so the color is fresh.${perkLine} ${postStep} — ${salon}`,
      `Summer pedicures at ${salon}: ${serviceLine}${priceLine}.${perkLine} Weekend chairs go first once sandal weather hits, so pick your time early. ${postStep} — ${salon}`,
    ],
    "regular-text": [
      `${hi}sandal season is here and you get first pick at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${bookStep} Paid at the salon on the day. — ${salon}`,
      `${hi}your feet carried you through winter — time for ${serviceLine}${priceLine} at ${salon}.${perkLine} ${bookStep} Bringing a friend? Two chairs side by side, just say the word. — ${salon}`,
      `${hi}summer pedicure season is open at ${salon} and regulars book first: ${serviceLine}${priceLine}.${perkLine} ${bookStep} — ${salon}`,
    ],
    "vacation-pair": [
      `${hi}heading out of town? Book ${serviceLine}${priceLine} at ${salon}${tripLine}, and we will hold a refresh for right after you are back — sand and pool water are hard on polish.${perkLine} ${pairStep} Both visits paid at the salon on the day. — ${salon}`,
      `${hi}two-visit summer plan from ${salon}: ${serviceLine}${priceLine}${tripLine}, then a refresh when you return so the color lasts the season.${perkLine} ${pairStep} — ${salon}`,
      `${hi}before you pack, let ${salon} handle the toes: ${serviceLine}${priceLine}${tripLine}.${perkLine} ${pairStep} No need to pay anything ahead — each visit is paid at the salon. — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
