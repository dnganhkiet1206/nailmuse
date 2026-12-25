/**
 * Free "back-to-school routine reset" text generator (public funnel).
 * Research 25/12/2026: late August is the second predictable salon
 * dip after January — vacations, back-to-school logistics and
 * spending fatigue loosen the regular rhythm until after Labor Day,
 * and nail fills are especially August-sensitive. Social is full of
 * owner-written "back-to-school special" flyers leading with 10-20%
 * student discounts. Winning move: sell the routine reset instead —
 * short, practical sets that hold up to a busy week, after-school
 * and teacher-friendly weekday times (the chairs that sit empty),
 * mom-and-student chairs side by side, and lock the September
 * routine slot in the same reply so the rhythm survives the dip.
 * Add value instead of cutting price: a % discount comes straight
 * out of the owner's share when techs are paid on the original
 * ticket. Honest by construction: service, price, school timing,
 * times, perk and contact are only ever the owner's own words —
 * blank fields fall back to neutral wording, templates never invent
 * a price, date, time, discount or scarcity, and never suggest a
 * deposit, a prepaid plan or a gift card (paid at the salon on the
 * day). Students can be young: copy is parent-welcome, never asks
 * for personal details beyond the booking, and never mentions
 * alcohol. Pure templates: no AI cost, no signup.
 */

export const BACK_TO_SCHOOL_MOMENTS = [
  { value: "routine-post", label: "Social post — back-to-school routine reset" },
  { value: "weekday-text", label: "Text teachers & parents — weekday times" },
  { value: "routine-pair", label: "First-day set + lock the September routine" },
] as const;

export type BackToSchoolMoment =
  (typeof BACK_TO_SCHOOL_MOMENTS)[number]["value"];

export function isBackToSchoolMoment(
  value: string,
): value is BackToSchoolMoment {
  return BACK_TO_SCHOOL_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface BackToSchoolInput {
  salon: string;
  /** Regular's first name, only for the personal texts. */
  clientName?: string;
  /** Service in the owner's words, e.g. "short gel set with simple nail art". */
  service?: string;
  /** Price in the owner's words, e.g. "gel sets from $40". */
  price?: string;
  /** School timing in the owner's words, e.g. "before the first day on Aug 18". */
  schoolTiming?: string;
  /** Two real open times, e.g. "Tue 4:30pm or Thu 5pm". */
  times?: string;
  /** Small perk in the owner's words, e.g. "a free simple nail-art accent". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: BackToSchoolMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the back-to-school moment. */
export function buildBackToSchoolTexts(
  input: BackToSchoolInput,
): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const price = clean(input.price ?? "", 100);
  const schoolTiming = clean(input.schoolTiming ?? "", 100);
  const times = clean(input.times ?? "", 100);
  const perk = clean(input.perk ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const serviceLine = service || "a fresh, practical set for the new routine";
  const priceLine = price ? ` (${price})` : "";
  const perkLine = perk ? ` And ${perk}.` : "";
  const timingLine = schoolTiming ? ` ${schoolTiming}` : " before the first day";
  const bookStep = times
    ? `I have ${times} open — which one is yours?`
    : contact
      ? `Message us here or at ${contact} and we will find your time.`
      : "Reply here and we will find your time.";
  const postStep = contact
    ? `Book at ${contact} — paid at the salon on the day.`
    : "Message us to book — paid at the salon on the day.";
  const pairStep = times
    ? `I can hold ${times} for the first one, and we pick your regular September time together when you are here.`
    : "Reply with a weekday that suits your schedule and we will line up both visits.";

  const banks: Record<BackToSchoolMoment, string[]> = {
    "routine-post": [
      `Back to school, back to your routine at ${salon}. ${serviceLine}${priceLine} — short, clean and built for a busy week.${perkLine} Teachers, parents and students: after-school and weekday times are open, and mom-and-student chairs sit side by side. ${postStep} — ${salon}`,
      `New school year, fresh nails. At ${salon} we are booking ${serviceLine}${priceLine}${timingLine} — practical sets that hold up to keyboards, backpacks and busy mornings.${perkLine} ${postStep} — ${salon}`,
      `School is back and so is your schedule — let ${salon} make one part easy: ${serviceLine}${priceLine}.${perkLine} Weekday appointments before the weekend rush, parents welcome to book for the family. ${postStep} — ${salon}`,
    ],
    "weekday-text": [
      `${hi}back-to-school season is here and you get first pick of weekday times at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${bookStep} Paid at the salon on the day. — ${salon}`,
      `${hi}new routine, fresh set: ${serviceLine}${priceLine} at ${salon}, timed for teachers and parents who need a weekday chair.${perkLine} ${bookStep} Bringing your student? Two chairs side by side, just say the word. — ${salon}`,
      `${hi}before the first bell rings, let ${salon} reset the routine: ${serviceLine}${priceLine}${timingLine}.${perkLine} ${bookStep} — ${salon}`,
    ],
    "routine-pair": [
      `${hi}two-visit back-to-school plan from ${salon}: ${serviceLine}${priceLine}${timingLine}, then your regular September time locked in so the routine never slips.${perkLine} ${pairStep} Both visits paid at the salon on the day. — ${salon}`,
      `${hi}start the school year fresh and stay on schedule: ${serviceLine}${priceLine} at ${salon}${timingLine}, and we set your September refresh before you leave the chair.${perkLine} ${pairStep} — ${salon}`,
      `${hi}first-day nails plus a routine that sticks, from ${salon}: ${serviceLine}${priceLine}.${perkLine} ${pairStep} No need to pay anything ahead — each visit is paid at the salon. — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
