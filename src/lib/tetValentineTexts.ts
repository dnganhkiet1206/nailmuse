/**
 * Free "Tet -> Valentine double peak" text generator (public funnel).
 * Research 24/12/2026: February is a slow month with two real deadlines
 * a week apart for Vietnamese-owned US salons — Tet (Lunar New Year,
 * Sat Feb 6, 2027; red/gold and hoa mai sets booked a few days before,
 * often before a holiday closure) and Valentine's week (Feb 14, 2027
 * is a Sunday, so the rush lands Thu Feb 11 - Sat Feb 13, with
 * Galentine's side-by-side bookings). Generic booking software writes
 * for neither. The money move is selling BOTH visits in one reply:
 * the Tet set, then a short Valentine color-change/refresh about a
 * week later — too soon for a full fill, perfect for a paid refresh
 * that keeps the set photo-ready — instead of letting the client
 * drift to whichever salon posts first in February. Regulars get
 * first pick in January, before either deadline does the selling.
 * Honest by construction: designs, times, perk and contact are only
 * ever the owner's own words — blank fields fall back to neutral
 * wording, templates never invent a date, time, price, discount or
 * scarcity, and never suggest a deposit, a prepaid plan or a gift
 * card (Polisha never takes salon-client money up front; both visits
 * are paid at the salon on the day). Lucky-color wording stays
 * cultural ("red and gold for luck and prosperity"), never a fortune
 * promise. Pure templates: no AI cost, no signup.
 */

export const TET_VALENTINE_MOMENTS = [
  { value: "tet-first-pick", label: "Tet set — regulars first pick" },
  { value: "two-visit-plan", label: "Book both visits in one reply" },
  { value: "valentine-refresh", label: "Valentine refresh after Tet" },
] as const;

export type TetValentineMoment = (typeof TET_VALENTINE_MOMENTS)[number]["value"];

export function isTetValentineMoment(value: string): value is TetValentineMoment {
  return TET_VALENTINE_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface TetValentineInput {
  salon: string;
  /** Client first name, only for the personal texts. */
  clientName?: string;
  /** Tet design in the owner's words, e.g. "red cat eye with gold hoa mai". */
  design?: string;
  /** Two real pre-Tet times, e.g. "Wed 10am or Thu 2pm". */
  tetTimes?: string;
  /** Two real Valentine-week times, e.g. "Fri 4pm or Sat 11am". */
  valentineTimes?: string;
  /** Small perk in the owner's words, e.g. "a gold accent nail on us". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: TetValentineMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the double-peak moment. */
export function buildTetValentineTexts(input: TetValentineInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const design = clean(input.design ?? "", 100);
  const tetTimes = clean(input.tetTimes ?? "", 100);
  const valentineTimes = clean(input.valentineTimes ?? "", 100);
  const perk = clean(input.perk ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const designLine = design
    ? `Think ${design} — `
    : "Think red and gold for luck and prosperity — ";
  const tetStep = tetTimes
    ? `I can hold ${tetTimes} for you before Tet — which works?`
    : contact
      ? `Message us here or at ${contact} and we will find your pre-Tet chair.`
      : "Reply here and we will find your pre-Tet chair.";
  const valentineStep = valentineTimes
    ? `Want me to hold ${valentineTimes} for a quick Valentine refresh?`
    : contact
      ? `Message us here or at ${contact} to hold your Valentine refresh.`
      : "Reply here and we will hold your Valentine refresh.";
  const perkLine = perk ? ` And ${perk}.` : "";

  const banks: Record<TetValentineMoment, string[]> = {
    "tet-first-pick": [
      `${hi}Tet is coming and our regulars get first pick at ${salon}. ${designLine}a fresh set for family photos and lucky-money envelopes.${perkLine} ${tetStep} — ${salon}`,
      `${hi}before the Tet rush, I wanted you to hear it first: pre-Tet chairs at ${salon} are open to regulars now. ${designLine}or your own lucky color.${perkLine} ${tetStep} — ${salon}`,
      `${hi}new year, fresh nails. ${salon} is booking Tet sets for regulars first, before we post times publicly. ${designLine}booked a few days ahead so they are perfect for the holiday.${perkLine} ${tetStep} — ${salon}`,
    ],
    "two-visit-plan": [
      `${hi}two celebrations, one plan at ${salon}: your Tet set first, then a short Valentine color-change about a week later so the same set looks brand new twice.${perkLine} ${tetStep} ${valentineStep} Both visits are paid at the salon on the day — just reply with the two times you like. — ${salon}`,
      `${hi}here is the smart February plan: book your Tet nails now, and hold a quick Valentine refresh at the same time. No full fill needed that soon — just fresh color and shine before date night or Galentine's.${perkLine} ${tetStep} ${valentineStep} — ${salon}`,
      `${hi}Tet and Valentine's land about a week apart this year, so let's plan both chairs in one reply at ${salon}: lucky red-and-gold for Tet, then a Valentine refresh while the set is still fresh.${perkLine} ${tetStep} ${valentineStep} — ${salon}`,
    ],
    "valentine-refresh": [
      `${hi}hope your Tet was full of luck. Your set is still fresh — a quick color-change refresh at ${salon} makes it Valentine-ready without a full fill.${perkLine} ${valentineStep} Bring a friend and make it Galentine's, side by side. — ${salon}`,
      `${hi}from lucky red to date-night pink: ${salon} is holding short Valentine refresh chairs for our Tet clients first.${perkLine} ${valentineStep} — ${salon}`,
      `${hi}your Tet nails did their job — now let's make them Valentine nails. A short refresh at ${salon} (fresh color, shine and shape tidy) is all a week-old set needs.${perkLine} ${valentineStep} — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
