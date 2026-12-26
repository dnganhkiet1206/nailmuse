/**
 * Free "Labor Day nails" text generator (public funnel).
 * Research 26/12/2026: Labor Day weekend is the last summer
 * weekend and the hinge into fall — late summer is a seasonal
 * dip, then September routines restart (marketing calendars:
 * rebooking reminders to clients who drifted over summer,
 * Google hours updated for the holiday). Social is full of
 * owner-written "OPEN Labor Day" flyers in late August and
 * 20–25% off specials: whether the salon is open, on short
 * hours or closed is itself the announcement clients search
 * for, and the blanket discount is the reflex. Winning move:
 * open late August with a design-vote post (one last bright
 * summer set vs the first fall color — espresso, cranberry,
 * olive, clean neutral), text regulars first pick of
 * long-weekend times with the owner's own holiday hours
 * stated plainly, and lock the September routine slot in the
 * same reply so the holiday set becomes a standing chair
 * instead of a one-off. Skip the blanket discount: long-
 * weekend chairs are deadline chairs, and a % cut comes
 * straight out of the owner's share when techs are paid on
 * the original ticket; add value instead (accent nail,
 * longer massage). Honest by construction: designs, price,
 * holiday timing, holiday hours, times, perk and contact
 * are only ever the owner's own words — blank fields fall
 * back to neutral wording, templates never invent a price,
 * date, time, open/closed claim, discount or scarcity, and
 * never suggest a deposit, a prepaid plan or a gift card
 * (paid at the salon on the day). Family weekend: keep copy
 * family-welcome, never mention alcohol. No medical claims.
 * Pure templates: no AI cost, no signup.
 */

export const LABOR_DAY_MOMENTS = [
  { value: "design-vote", label: "Social post — last summer vs first fall, vote" },
  { value: "regular-text", label: "Text regulars — first pick + holiday hours" },
  { value: "routine-pair", label: "Labor Day set + September routine, locked" },
] as const;

export type LaborDayMoment = (typeof LABOR_DAY_MOMENTS)[number]["value"];

export function isLaborDayMoment(value: string): value is LaborDayMoment {
  return LABOR_DAY_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface LaborDayInput {
  salon: string;
  /** Regular's first name, only for the personal texts. */
  clientName?: string;
  /** Designs in the owner's words, e.g. "espresso, cranberry, last bright coral". */
  service?: string;
  /** Price in the owner's words, e.g. "fall art from $55". */
  price?: string;
  /** Holiday timing in the owner's words, e.g. "before the long weekend". */
  partyTiming?: string;
  /** Holiday hours in the owner's words, e.g. "open Labor Day, 10am-5pm" or "closed Labor Day". */
  holidayHours?: string;
  /** Two real open times, e.g. "Fri 5pm or Sat 11am". */
  times?: string;
  /** Small perk in the owner's words, e.g. "a free accent nail". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: LaborDayMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the Labor Day moment. */
export function buildLaborDayTexts(input: LaborDayInput): string[] {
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
  const serviceLine = service || "one last bright summer set, or the first fall color";
  const priceLine = price ? ` (${price})` : "";
  const perkLine = perk ? ` And ${perk}.` : "";
  const timingLine = partyTiming ? ` ${partyTiming}` : " before the long weekend";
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
    ? `I can hold ${times} for your Labor Day set, and we pick your September routine time together when you are here.`
    : "Reply with a day that suits you and we will line up both visits.";

  const banks: Record<LaborDayMoment, string[]> = {
    "design-vote": [
      `Labor Day nails are open at ${salon}: ${serviceLine}${priceLine}.${perkLine} Last bright summer or first fall color — vote in the comments, then book your lane${timingLine}.${hoursLine} ${postStep} — ${salon}`,
      `Long weekend coming up? ${salon} is booking ${serviceLine}${priceLine}${timingLine}.${perkLine} Fresh for the last summer photos, ready for fall when September starts.${hoursLine} Tell us your pick below. ${postStep} — ${salon}`,
      `The Labor Day book is open at ${salon}: ${serviceLine}${priceLine}. Bright if summer is not done with you, deep and clean if fall already has you.${perkLine}${hoursLine} Comment your favorite look. ${postStep} — ${salon}`,
    ],
    "regular-text": [
      `${hi}long-weekend chairs go first, so regulars book first at ${salon}: ${serviceLine}${priceLine}.${perkLine}${hoursLine} ${bookStep} Send me an inspo photo and we will match your set. Paid at the salon on the day. — ${salon}`,
      `${hi}Labor Day booking just opened and you get first pick at ${salon}: ${serviceLine}${priceLine}${timingLine}.${perkLine}${hoursLine} ${bookStep} Not ready for fall colors? One last summer set counts too. — ${salon}`,
      `${hi}your long-weekend set, your way, at ${salon}: ${serviceLine}${priceLine}.${perkLine}${hoursLine} ${bookStep} — ${salon}`,
    ],
    "routine-pair": [
      `${hi}two-visit plan from ${salon}: your set${timingLine}, then your September routine slot locked while routines restart — ${serviceLine}${priceLine}.${perkLine}${hoursLine} ${pairStep} Both visits paid at the salon on the day. — ${salon}`,
      `${hi}fresh for the long weekend and back on rhythm after: a Labor Day set now, then your standing September time at ${salon}: ${serviceLine}${priceLine}.${perkLine}${hoursLine} ${pairStep} — ${salon}`,
      `${hi}Labor Day nails plus the September chair, from ${salon}: ${serviceLine}${priceLine}.${perkLine}${hoursLine} ${pairStep} No need to pay anything ahead — each visit is paid at the salon. — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
