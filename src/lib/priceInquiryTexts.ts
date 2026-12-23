/**
 * Free price-inquiry text generator (public funnel tool).
 * The warmest lead a salon gets is someone who already asked "how much?"
 * or "do you have openings?" — then goes quiet while the owner is busy
 * with a client and replies hours later, or never. January research
 * (Ruta/KIM-PBA) names December price-askers who went quiet as a January
 * fill list; booking-gap audits name slow DM/text replies as a top leak.
 * The fix is speed plus a concrete next step, not a discount: answer
 * with the owner's own price, offer two real times, then one gentle
 * next-day nudge and one warm last hello — then stop. Pure templates:
 * no AI cost, no signup, and the price is only ever what the owner
 * typed; with no price typed, the text asks for a photo/details
 * instead of inventing a number. She pays at the salon.
 */

export const PRICE_INQUIRY_MOMENTS = [
  { value: "just-asked", label: "Just asked — answer fast" },
  { value: "next-day", label: "No reply — gentle nudge" },
  { value: "last-hello", label: "A week later — warm last hello" },
] as const;

export type PriceInquiryMoment = (typeof PRICE_INQUIRY_MOMENTS)[number]["value"];

export function isPriceInquiryMoment(value: string): value is PriceInquiryMoment {
  return PRICE_INQUIRY_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface PriceInquiryTextInput {
  salon: string;
  /** Optional first name — a named text feels personal, not blasted. */
  clientName?: string;
  /** What she asked about, in the owner's words, e.g. "gel-X set". */
  service?: string;
  /** Owner's own price, e.g. "$55" — never invented when left blank. */
  price?: string;
  /** Two real open times, e.g. "Thu 2pm or Sat 11am" — specificity books. */
  openTimes?: string;
  bookingLink?: string;
  moment: PriceInquiryMoment;
  seed?: number;
}

/** Three copy-ready price-inquiry texts matched to the moment. */
export function buildPriceInquiryTexts(input: PriceInquiryTextInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const name = clean(input.clientName ?? "", 30);
  const service = clean(input.service ?? "", 60);
  const price = clean(input.price ?? "", 30);
  const times = clean(input.openTimes ?? "", 60);
  const link = clean(input.bookingLink ?? "", 200);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = name ? `Hi ${name}!` : "Hi!";
  const what = service ? `a ${service}` : "that set";
  const cost = price
    ? ` ${service ? `A ${service}` : "That"} is ${price} at ${salon}.`
    : ` Send us a photo of what you have in mind and we'll confirm the exact price for you — no surprises.`;
  const when = times ? ` We have ${times} open.` : "";
  const book = link
    ? ` Book here: ${link}`
    : " Just reply here and we'll save your chair.";

  const banks: Record<PriceInquiryMoment, string[]> = {
    "just-asked": [
      `${hi} Thanks for asking ${salon} about ${what} 💅${cost}${when} Want us to save one for you?${book}`,
      `${hi} ${salon} here — happy to help with ${what}!${cost}${when} Reply with the time that suits you and we'll hold your chair.${link ? ` Or book here: ${link}` : ""}`,
      `${hi} Great taste — ${what} at ${salon} would look lovely on you 💅${cost}${when}${book}`,
    ],
    "next-day": [
      `${hi} ${salon} here — just floating this back up in case yesterday got busy 💅 Still thinking about ${what}?${cost}${when}${book}`,
      `${hi} No pressure at all — did you still want ${what}?${when} We'd love to take care of you at ${salon}.${book}`,
      `${hi} Quick hello from ${salon}: ${what} is still on our mind for you 💅${when} Pick a time and we'll handle the rest.${book}`,
    ],
    "last-hello": [
      `${hi} ${salon} here — we'll leave the ball in your court 💅 Whenever you're ready for ${what}, your chair is here.${when}${book}`,
      `${hi} Hope you're doing well! No rush at all, but if ${what} is still on your list, ${salon} would be happy to see you.${when}${book}`,
      `${hi} Last little hello from ${salon} 💅 Whenever the timing is right for ${what}, just reply here and we'll find you a time.${link ? ` Book here: ${link}` : ""}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map(
    (i) => `${bank[(seed + i) % bank.length]} Reply STOP to opt out.`,
  );
}
