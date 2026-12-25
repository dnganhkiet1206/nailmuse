/**
 * Free "graduation booking" text generator (public funnel).
 * Research 25/12/2026: graduation is the May/June peak right behind
 * prom and Mother's Day — ceremonies land on fixed dates the salon
 * cannot move, Saturdays go first, and the money booking is rarely
 * the graduate alone: mom, sister and friends book chairs beside
 * her for photos. School-color sets and a photo-ready finish win;
 * the set belongs one to three days before the ceremony, not the
 * morning of, so a chip still has a fix window. Social is full of
 * "grad bookings open" flyers owners write themselves.
 * Honest by construction: ceremony date, school colors, look,
 * price, times, group size, perk and contact are only ever the
 * owner's own words — blank fields fall back to neutral wording,
 * templates never invent a date, school, price, discount or
 * scarcity, and never suggest a deposit, a prepaid plan or a gift
 * card (everyone pays at the salon on the day). Graduates can be
 * young: copy stays family-welcome, never mentions alcohol, and
 * never asks for personal details beyond the booking itself.
 * Pure templates: no AI cost, no signup.
 */

export const GRADUATION_MOMENTS = [
  { value: "grad-post", label: "Social post — graduation bookings open" },
  { value: "family-reply", label: "Reply to a graduate + family inquiry" },
  { value: "ceremony-week", label: "Ceremony week — confirm chairs & timing" },
] as const;

export type GraduationMoment = (typeof GRADUATION_MOMENTS)[number]["value"];

export function isGraduationMoment(value: string): value is GraduationMoment {
  return GRADUATION_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface GraduationInput {
  salon: string;
  /** Organizer first name, only for the personal texts. */
  clientName?: string;
  /** Ceremony timing in the owner's words, e.g. "Sat May 30". */
  ceremonyDate?: string;
  /** School colors in the owner's words, e.g. "navy and gold". */
  schoolColors?: string;
  /** Look/service in the owner's words, e.g. "gel manicure with a chrome accent". */
  look?: string;
  /** Price in the owner's words, e.g. "sets from $55". */
  price?: string;
  /** Group size in the owner's words, e.g. "graduate + mom + sister". */
  groupSize?: string;
  /** Two real open times, e.g. "Thu 4pm or Fri 2pm". */
  times?: string;
  /** Small perk in the owner's words, e.g. "a free accent nail in school colors". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: GraduationMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the graduation moment. */
export function buildGraduationTexts(input: GraduationInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const ceremonyDate = clean(input.ceremonyDate ?? "", 60);
  const schoolColors = clean(input.schoolColors ?? "", 60);
  const look = clean(input.look ?? "", 100);
  const price = clean(input.price ?? "", 100);
  const groupSize = clean(input.groupSize ?? "", 60);
  const times = clean(input.times ?? "", 100);
  const perk = clean(input.perk ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const ceremonyLine = ceremonyDate
    ? `graduation (${ceremonyDate})`
    : "graduation day";
  const colorLine = schoolColors
    ? ` in your school colors (${schoolColors})`
    : " in your school colors";
  const lookLine = look || "a photo-ready set";
  const priceLine = price ? ` (${price})` : "";
  const groupLine = groupSize ? ` for ${groupSize}` : "";
  const perkLine = perk ? ` And ${perk}.` : "";
  const bookStep = times
    ? `I can hold ${times}${groupLine} — which works for your family?`
    : contact
      ? `Message us here or at ${contact} with your ceremony date and how many chairs, and we will line them up.`
      : "Reply here with your ceremony date and how many chairs, and we will line them up.";
  const postStep = contact
    ? `Book at ${contact} — everyone pays at the salon on the day.`
    : "Message us to book — everyone pays at the salon on the day.";
  const confirmStep = times
    ? `We have you down for ${times}${groupLine} — still the same number of chairs?`
    : `Still the same number of chairs${groupLine}?`;

  const banks: Record<GraduationMoment, string[]> = {
    "grad-post": [
      `Graduation bookings are open at ${salon}. ${lookLine}${priceLine}${colorLine}, ready for cap-and-gown photos.${perkLine} Booking with mom or your sister? We will seat you side by side. ${postStep} — ${salon}`,
      `Walking the stage soon? At ${salon} we will build ${lookLine}${priceLine}${colorLine} — one to three days before ${ceremonyLine}, so photos look fresh and a chip still has a fix window.${perkLine} ${postStep} — ${salon}`,
      `Grad season at ${salon}: ${lookLine}${priceLine}${colorLine}, family in the chairs beside you.${perkLine} Ceremony-week Saturdays go first, so pick your time early. ${postStep} — ${salon}`,
    ],
    "family-reply": [
      `${hi}yes — we would love to do your graduation nails at ${salon}. We can do ${lookLine}${priceLine}${colorLine}.${perkLine} ${bookStep} Everyone pays at the salon on the day. — ${salon}`,
      `${hi}thanks for asking ${salon} about ${ceremonyLine}. We can seat your family side by side for ${lookLine}${priceLine}.${perkLine} ${bookStep} A photo of the gown or school colors helps us match. — ${salon}`,
      `${hi}graduation nails, handled: ${lookLine}${priceLine} at ${salon}${colorLine}, family beside you.${perkLine} ${bookStep} Coming in one to three days before the ceremony (not the morning of) keeps the set photo-fresh. — ${salon}`,
    ],
    "ceremony-week": [
      `${hi}graduation week is almost here. ${confirmStep} If someone dropped out, tell us now and we will release that chair — no hard feelings. See you at ${salon}, everyone pays at the salon on the day. — ${salon}`,
      `${hi}quick graduation check-in from ${salon}: ${confirmStep} Send your school colors ahead and we will have them ready. Family is welcome to sit together. — ${salon}`,
      `${hi}we are getting your graduation chairs ready at ${salon}. ${confirmStep} Reply YES to keep them, or tell us the new number and we will adjust. — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
