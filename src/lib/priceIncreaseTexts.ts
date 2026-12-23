/**
 * Free price-increase announcement generator (public funnel tool).
 * Research 23/12/2026: January is when salons raise prices and when
 * owners most fear losing regulars — yet guides agree the reaction
 * is far quieter than feared when the increase is announced early
 * (about four weeks, more for bigger jumps), regulars hear it from
 * the owner before any public post, and the message stays short:
 * gratitude, the effective date, the new prices, one honest reason,
 * what happens to appointments already booked, and how to book.
 * Over-apologizing and long justifications read as defensive; a
 * surprise at the register is what actually costs clients.
 * One form becomes three channel-ready texts: a heads-up text to
 * regulars first, a public post/sign, and a calm reply for the
 * client who pushes back.
 * Honest by construction: prices, dates and reasons are only ever
 * the owner's own words — blank prices point to the updated menu,
 * a blank date asks the owner to add one, and templates never
 * invent a figure, never apologize for the price, and never suggest
 * buying packages, gift cards or anything in advance to "lock in"
 * the old price (Polisha never takes salon-client money up front).
 * Pure templates: no AI cost, no signup.
 */

export const PRICE_UPDATE_MOMENTS = [
  { value: "regulars-first", label: "Text regulars first" },
  { value: "public-post", label: "Public post / front-desk sign" },
  { value: "pushback-reply", label: "Reply when a client pushes back" },
] as const;

export type PriceUpdateMoment = (typeof PRICE_UPDATE_MOMENTS)[number]["value"];

export function isPriceUpdateMoment(
  value: string,
): value is PriceUpdateMoment {
  return PRICE_UPDATE_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface PriceIncreaseInput {
  salon: string;
  /** Effective date in the owner's words, e.g. "January 5" — never invented. */
  effectiveDate?: string;
  /** Services + new prices in the owner's words, e.g. "gel manicure $45, fill $40". */
  newPrices?: string;
  /** One honest reason, e.g. "rising product costs and training". */
  reason?: string;
  /** Owner promises appointments already booked keep the booked price. */
  honorBooked?: boolean;
  /** How to book / see the menu, e.g. a booking link or phone number. */
  contact?: string;
  moment: PriceUpdateMoment;
  seed?: number;
}

/** Three copy-ready price-update texts matched to the moment. */
export function buildPriceIncreaseTexts(input: PriceIncreaseInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const date = clean(input.effectiveDate ?? "", 40);
  const prices = clean(input.newPrices ?? "", 200);
  const reason = clean(input.reason ?? "", 120);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const from = date ? `starting ${date}` : "starting soon";
  const fromCap = date ? `Starting ${date}` : "Starting soon";
  const priceLine = prices
    ? `Updated prices: ${prices}. `
    : "Our updated menu is at the front desk and on our booking page — just ask and we will walk you through it. ";
  const reasonLine = reason
    ? `This reflects ${reason}, so we can keep giving every set the time and quality you expect. `
    : "This keeps up with the cost of quality products, so we can keep giving every set the time it deserves. ";
  const honorLine = input.honorBooked
    ? "Anything you have already booked stays at the price you booked at. "
    : "";
  const bookLine = contact
    ? `Book or see the full menu: ${contact}`
    : "Reply here to book your next visit.";

  const banks: Record<PriceUpdateMoment, string[]> = {
    "regulars-first": [
      `Hi, this is ${salon} — I wanted you to hear this from us first. ${fromCap}, our prices update a little. ${priceLine}${reasonLine}${honorLine}Thank you for trusting us with your nails. ${bookLine}`,
      `A quick heads-up from ${salon} before we post it anywhere: new prices begin ${date || "soon"}. ${priceLine}${honorLine}${reasonLine}We are grateful for every visit. ${bookLine}`,
      `Hi from ${salon} — a small menu update ${from}. ${priceLine}${reasonLine}${honorLine}Your chair is always here. ${bookLine}`,
    ],
    "public-post": [
      `A small update from ${salon}: ${from}, our prices change. ${priceLine}${reasonLine}${honorLine}Thank you for every booking, every share, and every "you have to try my nail salon." ${bookLine}`,
      `New year, updated menu at ${salon} — new prices ${from}. ${priceLine}${honorLine}${reasonLine}Thank you for supporting a local salon. ${bookLine}`,
      `Price update at ${salon} ${from}. ${priceLine}${reasonLine}${honorLine}Questions? Just message us — we are happy to confirm the price of your next visit before you book. ${bookLine}`,
    ],
    "pushback-reply": [
      `Thank you for telling us, and thank you for being a ${salon} client. We review our prices so we can keep using quality products and giving your set the time it deserves — ${priceLine.trim()} ${honorLine}We would love to keep seeing you, and we are happy to suggest a service that fits your budget. ${bookLine}`,
      `We completely understand, and we appreciate you. ${fromCap} our updated prices are: ${prices || "on the new menu — ask us and we will confirm your service"}. ${reasonLine}${honorLine}Either way, you are always welcome at ${salon}. ${bookLine}`,
      `Thank you for asking — being clear matters to us. ${priceLine}${reasonLine}${honorLine}If a shorter service works better for your budget, tell us and we will find the right fit. Thank you for supporting ${salon}. ${bookLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
