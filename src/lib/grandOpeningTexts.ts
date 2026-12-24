/**
 * Free "grand opening announcement" generator (public funnel tool).
 * Research 23/12/2026: a new or reopening salon wins its first month
 * before the doors open, not on opening day. The playbook that repeats
 * across opening checklists and salon social posts is staged: a
 * "coming soon" post that makes the salon familiar (real location, one
 * concrete glimpse of the space or work) and collects a waitlist, then
 * "bookings are open" with the confirmed date, services and hours so
 * the waitlist gets first pick of chairs, then an opening-week post
 * that shows the finished space and says exactly how to book or walk
 * in. Each announcement has a different job and one next step; posting
 * the same "grand opening!!" three times books nobody. The opening
 * invitation does not need a blanket percentage off — a small perk the
 * owner chooses (an accent nail, a longer hand massage) costs less
 * than cutting every ticket, and a percentage cut comes straight out
 * of the owner's share when techs are paid on the full service total.
 * Honest by construction: opening date, location, services, hours and
 * perk are only ever the owner's own words — blank fields fall back to
 * neutral wording, templates never invent a date, an address, a price
 * or a scarcity claim, and never suggest a deposit, a prepaid plan, a
 * gift card or a founding membership (Polisha never takes salon-client
 * money up front; clients pay at the salon on the day).
 * Pure templates: no AI cost, no signup.
 */

export const GRAND_OPENING_MOMENTS = [
  { value: "coming-soon", label: "Coming soon" },
  { value: "bookings-open", label: "Bookings are open" },
  { value: "opening-week", label: "Opening week — now open" },
] as const;

export type GrandOpeningMoment = (typeof GRAND_OPENING_MOMENTS)[number]["value"];

export function isGrandOpeningMoment(value: string): value is GrandOpeningMoment {
  return GRAND_OPENING_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface GrandOpeningInput {
  salon: string;
  /** Location in the owner's words, e.g. "123 Main St, Riverside". */
  location?: string;
  /** Opening date in the owner's words, e.g. "Saturday, January 10". */
  openingDate?: string;
  /** Featured services, e.g. "gel manicures, spa pedicures, nail art". */
  services?: string;
  /** Hours in the owner's words, e.g. "open Mon-Sat 9am-7pm". */
  hours?: string;
  /** Opening perk in the owner's words, e.g. "a free accent nail". */
  perk?: string;
  /** How to book, e.g. a booking link or phone number. */
  contact?: string;
  moment: GrandOpeningMoment;
  seed?: number;
}

/** Three copy-ready announcements matched to the opening stage. */
export function buildGrandOpeningTexts(input: GrandOpeningInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const location = clean(input.location ?? "", 90);
  const openingDate = clean(input.openingDate ?? "", 60);
  const services = clean(input.services ?? "", 110);
  const hours = clean(input.hours ?? "", 80);
  const perk = clean(input.perk ?? "", 90);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const findUs = location ? `Find us at ${location}. ` : "";
  const dateLine = openingDate
    ? `We open ${openingDate}. `
    : "Our opening date is almost set — follow along and you will hear it here first. ";
  const servicesLine = services ? `On the menu: ${services}. ` : "";
  const hoursLine = hours ? `Hours: ${hours}. ` : "";
  const perkLine = perk
    ? `To celebrate, opening guests receive ${perk} with their service. `
    : "";
  const waitlistStep = contact
    ? `Join the opening list here: ${contact} — the list gets first pick of chairs.`
    : "Reply here with your name and the service you want, and you will get first pick of chairs when bookings open.";
  const bookStep = contact
    ? `Book your chair here: ${contact} — you pay at the salon on the day.`
    : "Reply here with the day and service you want and we will confirm your chair — you pay at the salon on the day.";

  const banks: Record<GrandOpeningMoment, string[]> = {
    "coming-soon": [
      `Something new is coming to the neighborhood: ${salon}. ${findUs}${dateLine}${servicesLine}${waitlistStep}`,
      `Hello, neighbors — ${salon} is getting ready to open its doors. ${findUs}${servicesLine}${dateLine}${waitlistStep}`,
      `Coming soon: ${salon}. ${findUs}We are putting the finishing touches on the space and the menu. ${servicesLine}${waitlistStep}`,
    ],
    "bookings-open": [
      `Bookings are open at ${salon}! ${openingDate ? `First appointments start ${openingDate}. ` : ""}${findUs}${servicesLine}${hoursLine}${perkLine}${bookStep}`,
      `The chairs are ready and the book is open — ${salon} is now taking appointments${openingDate ? ` from ${openingDate}` : ""}. ${findUs}${servicesLine}${perkLine}${bookStep}`,
      `You asked, we opened the book: ${salon} appointments are live${openingDate ? ` for ${openingDate} onward` : ""}. ${findUs}${servicesLine}${hoursLine}${perkLine}${bookStep}`,
    ],
    "opening-week": [
      `We are open! ${salon} is now welcoming guests${location ? ` at ${location}` : ""}. ${servicesLine}${hoursLine}${perkLine}${bookStep}`,
      `Opening week at ${salon} — come see the new space. ${findUs}${servicesLine}${perkLine}Bring a friend and make it a nail date. ${bookStep}`,
      `Doors open, chairs ready: ${salon} is officially open${location ? ` at ${location}` : ""}. ${hoursLine}${servicesLine}${perkLine}${bookStep}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
