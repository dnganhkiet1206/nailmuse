/**
 * Free "Memorial Day nails" text generator (public funnel).
 * Research 26/12/2026: Memorial Day weekend is the unofficial
 * kickoff to summer — the first refresh before weddings,
 * graduations, beach trips and outdoor events. There is no
 * national standard for the holiday itself: some salons close,
 * some run short hours, so the holiday hours themselves are
 * what clients search for (salon holiday guides; Google
 * special-hours guidance). Pedicure demand spikes right before
 * travel windows including Memorial Day weekend, and clients
 * book two to three weeks ahead. Social is full of owner-
 * written flyers — "OPEN ON MEMORIAL DAY", "Last minute
 * openings", "MEMORIAL DAY Special 15% OFF PEDICURE" — the
 * blanket % discount is the reflex. Winning move: open the
 * book early to mid-May with a design-vote post (first bright
 * summer set and sandal-ready pedicure, plus a clean neutral
 * lane for clients who skip the theme), give regulars first
 * pick of long-weekend times with the owner's own holiday
 * hours stated plainly, and lock the June/summer routine
 * refresh in the same reply so the holiday set becomes a
 * standing summer chair. Skip the blanket discount: a % cut
 * comes straight out of the owner's share when techs are paid
 * on the original ticket; add value instead (accent nail,
 * longer massage). Honest by construction: designs, price,
 * holiday timing, holiday hours, times, perk and contact are
 * only ever the owner's own words — blank fields fall back to
 * neutral wording, templates never invent a price, date, time,
 * open/closed claim, discount or scarcity, and never suggest
 * a deposit, a prepaid plan or a gift card (paid at the salon
 * on the day). Memorial Day is a remembrance holiday: keep
 * copy light and respectful, family-welcome, never framed as
 * a party or celebration, never "happy Memorial Day" sales
 * hype, never mention alcohol. No medical claims.
 * Pure templates: no AI cost, no signup.
 */

export const MEMORIAL_DAY_MOMENTS = [
  { value: "design-vote", label: "Social post — first summer set vs clean neutral, vote" },
  { value: "regular-text", label: "Text regulars — first pick + holiday hours" },
  { value: "routine-pair", label: "Memorial Day set + summer routine, locked" },
] as const;

export type MemorialDayMoment = (typeof MEMORIAL_DAY_MOMENTS)[number]["value"];

export function isMemorialDayMoment(value: string): value is MemorialDayMoment {
  return MEMORIAL_DAY_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface MemorialDayInput {
  salon: string;
  /** Regular's first name, only for the personal texts. */
  clientName?: string;
  /** Designs in the owner's words, e.g. "bright coral, sandal-ready pedicure, clean neutral". */
  service?: string;
  /** Price in the owner's words, e.g. "summer art from $55". */
  price?: string;
  /** Holiday timing in the owner's words, e.g. "before the long weekend". */
  partyTiming?: string;
  /** Holiday hours in the owner's words, e.g. "open Memorial Day, 10am-5pm" or "closed Memorial Day". */
  holidayHours?: string;
  /** Two real open times, e.g. "Fri 5pm or Sat 11am". */
  times?: string;
  /** Small perk in the owner's words, e.g. "a free accent nail". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: MemorialDayMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the Memorial Day moment. */
export function buildMemorialDayTexts(input: MemorialDayInput): string[] {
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
  const serviceLine = service || "the first bright summer set, a sandal-ready pedicure, or a clean neutral";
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
    ? `I can hold ${times} for your Memorial Day set, and we pick your June refresh time together when you are here.`
    : "Reply with a day that suits you and we will line up both visits.";

  const banks: Record<MemorialDayMoment, string[]> = {
    "design-vote": [
      `Memorial Day weekend booking is open at ${salon}: ${serviceLine}${priceLine}.${perkLine} First bright summer set or clean neutral — vote in the comments, then book your lane${timingLine}.${hoursLine} ${postStep} — ${salon}`,
      `Long weekend coming up? ${salon} is booking ${serviceLine}${priceLine}${timingLine}.${perkLine} A quiet refresh before summer plans, weddings and trips fill the calendar.${hoursLine} Tell us your pick below. ${postStep} — ${salon}`,
      `The Memorial Day book is open at ${salon}: ${serviceLine}${priceLine}. Bright if summer has you, clean and simple if you prefer the quiet lane.${perkLine}${hoursLine} Comment your favorite look. ${postStep} — ${salon}`,
    ],
    "regular-text": [
      `${hi}long-weekend chairs go first, so regulars book first at ${salon}: ${serviceLine}${priceLine}.${perkLine}${hoursLine} ${bookStep} Send me an inspo photo and we will match your set. Paid at the salon on the day. — ${salon}`,
      `${hi}Memorial Day weekend booking just opened and you get first pick at ${salon}: ${serviceLine}${priceLine}${timingLine}.${perkLine}${hoursLine} ${bookStep} Sandals coming out? We can make the pedicure part of it. — ${salon}`,
      `${hi}your long-weekend refresh, your way, at ${salon}: ${serviceLine}${priceLine}.${perkLine}${hoursLine} ${bookStep} — ${salon}`,
    ],
    "routine-pair": [
      `${hi}two-visit plan from ${salon}: your set${timingLine}, then your June refresh locked so summer stays on rhythm — ${serviceLine}${priceLine}.${perkLine}${hoursLine} ${pairStep} Both visits paid at the salon on the day. — ${salon}`,
      `${hi}fresh for the long weekend and set for summer after: a Memorial Day set now, then your standing summer time at ${salon}: ${serviceLine}${priceLine}.${perkLine}${hoursLine} ${pairStep} — ${salon}`,
      `${hi}Memorial Day nails plus the summer chair, from ${salon}: ${serviceLine}${priceLine}.${perkLine}${hoursLine} ${pairStep} No need to pay anything ahead — each visit is paid at the salon. — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
