/**
 * Free "prom season booking" text generator (public funnel).
 * Research 24/12/2026: prom is the spring money peak after the
 * tax-refund bridge — bookings open in March, several schools hold
 * prom within the same few April/May weekends, and the Fridays and
 * Saturdays closest to prom fill first. Groups of friends book
 * together and want chairs side by side; the winning reply asks for
 * a dress photo to match the set, gives two real times, and books
 * the week of prom (not the morning of) so a chip still has a fix
 * window. A headcount confirmation the week before protects the
 * chairs without taking any money up front.
 * Honest by construction: prom date, look, price, times, group
 * size, perk and contact are only ever the owner's own words —
 * blank fields fall back to neutral wording, templates never invent
 * a date, price, discount or scarcity, and never suggest a deposit,
 * a prepaid plan or a gift card (paid at the salon on the day).
 * Prom clients are often young: copy stays parent-welcome, never
 * mentions alcohol, and never asks for personal details beyond the
 * booking itself.
 * Pure templates: no AI cost, no signup.
 */

export const PROM_MOMENTS = [
  { value: "prom-post", label: "Social post — prom bookings open" },
  { value: "group-reply", label: "Reply to a prom group inquiry" },
  { value: "confirm-headcount", label: "Week before — confirm the headcount" },
] as const;

export type PromMoment = (typeof PROM_MOMENTS)[number]["value"];

export function isPromMoment(value: string): value is PromMoment {
  return PROM_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface PromInput {
  salon: string;
  /** Organizer first name, only for the personal texts. */
  clientName?: string;
  /** Prom timing in the owner's words, e.g. "Sat May 9". */
  promDate?: string;
  /** Look/service in the owner's words, e.g. "Gel-X with chrome French tips". */
  look?: string;
  /** Price in the owner's words, e.g. "sets from $65". */
  price?: string;
  /** Group size in the owner's words, e.g. "4 friends". */
  groupSize?: string;
  /** Two real open times, e.g. "Thu 4pm or Fri 3pm". */
  times?: string;
  /** Small perk in the owner's words, e.g. "a free accent nail for the group". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: PromMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the prom moment. */
export function buildPromTexts(input: PromInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const promDate = clean(input.promDate ?? "", 60);
  const look = clean(input.look ?? "", 100);
  const price = clean(input.price ?? "", 100);
  const groupSize = clean(input.groupSize ?? "", 60);
  const times = clean(input.times ?? "", 100);
  const perk = clean(input.perk ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const promLine = promDate ? `prom (${promDate})` : "prom night";
  const lookLine = look || "a set matched to your dress";
  const priceLine = price ? ` (${price})` : "";
  const groupLine = groupSize ? ` for ${groupSize}` : "";
  const perkLine = perk ? ` And ${perk}.` : "";
  const bookStep = times
    ? `I can hold ${times}${groupLine} — which works for your group?`
    : contact
      ? `Message us here or at ${contact} with your prom date and how many chairs, and we will line them up.`
      : "Reply here with your prom date and how many chairs, and we will line them up.";
  const postStep = contact
    ? `Book at ${contact} — pay at the salon on the day.`
    : "Message us to book — pay at the salon on the day.";
  const confirmStep = times
    ? `We have you down for ${times}${groupLine} — still the same headcount?`
    : `Still the same headcount${groupLine}?`;

  const banks: Record<PromMoment, string[]> = {
    "prom-post": [
      `Prom bookings are open at ${salon}. Send us a photo of your dress and we will match your set to it — ${lookLine}${priceLine}.${perkLine} Booking with friends? We will seat you side by side. ${postStep} — ${salon}`,
      `Your prom set starts with your dress. At ${salon}, bring a dress photo and we will build ${lookLine}${priceLine} around it.${perkLine} Groups sit side by side, parents welcome. ${postStep} — ${salon}`,
      `Prom season at ${salon}: ${lookLine}${priceLine}, matched to your dress, with your friends in the chairs beside you.${perkLine} The week of ${promLine} goes first, so pick your time early. ${postStep} — ${salon}`,
    ],
    "group-reply": [
      `${hi}yes — we would love to do your prom nails at ${salon}. Send a photo of your dress and we will match ${lookLine}${priceLine}.${perkLine} ${bookStep} Everyone pays at the salon on the day. — ${salon}`,
      `${hi}thanks for asking ${salon} about ${promLine}. We can seat your group side by side for ${lookLine}${priceLine}.${perkLine} ${bookStep} A dress photo helps us match your colors. — ${salon}`,
      `${hi}prom nails, handled: ${lookLine}${priceLine} at ${salon}, matched to your dress, friends beside you.${perkLine} ${bookStep} Booking the week of prom (not the morning of) leaves time for a quick fix if you need one. — ${salon}`,
    ],
    "confirm-headcount": [
      `${hi}prom week is almost here. ${confirmStep} If someone dropped out, tell us now and we will release that chair — no hard feelings. See you at ${salon}, pay at the salon on the day. — ${salon}`,
      `${hi}quick prom check-in from ${salon}: ${confirmStep} A dress photo before you come helps us have your colors ready. Parents are welcome to stop in. — ${salon}`,
      `${hi}we are getting your prom chairs ready at ${salon}. ${confirmStep} Reply YES to keep them, or tell us the new number and we will adjust. — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
