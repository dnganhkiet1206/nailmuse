/**
 * Free "Father's Day nails" text generator (public funnel).
 * Research 26/12/2026: Father's Day (third Sunday in June) is
 * bought mainly by wives and daughters — people who are already
 * salon regulars. NAILS Magazine reports salons that ran
 * Father's Day men's services saw male clientele increase and
 * keep trickling in year-round: dad's first pedicure is a new
 * regular segment, not a one-off. Social in June is full of
 * owner-written flyers — "Father's Day Special 10% OFF", a free
 * manicure with a pedicure, dad reels — and the industry reflex
 * is gift cards plus a blanket % discount. Winning move: book
 * TWO chairs side by side (dad plus daughter, wife or son) paid
 * at the salon on the day, with a dad-solo lane for his first
 * pedicure or manicure; open the book in early June with a post
 * aimed at regulars buying for dad, give regulars first pick of
 * Father's Day weekend times, and lock dad's next visit or
 * summer routine in the same reply. Dad's lane is a sports /
 * working-hands pedicure, clean buffed nails and a longer
 * massage — no polish assumption, no medical claims. Skip the
 * blanket discount: a % cut comes straight out of the owner's
 * share when techs are paid on the original ticket; add value
 * instead (longer massage for dad). Honest by construction:
 * service, price, timing, times, perk and contact are only
 * ever the owner's own words — blank fields fall back to
 * neutral wording, templates never invent a price, date, time,
 * discount or scarcity, and never suggest a deposit, a prepaid
 * plan or a gift card (both chairs paid at the salon on the
 * day). Family-welcome and respectful, honoring father
 * figures, stepdads and grandpas too; never mention alcohol.
 * Pain, redness or swelling means see a doctor, not a
 * pedicure offer.
 * Pure templates: no AI cost, no signup.
 */

export const FATHERS_DAY_MOMENTS = [
  { value: "dad-and-me", label: "Social post — dad-and-me two chairs vs dad solo" },
  { value: "regular-text", label: "Text regulars — first pick of Father's Day weekend" },
  { value: "routine-pair", label: "Father's Day chairs + dad's next visit, locked" },
] as const;

export type FathersDayMoment = (typeof FATHERS_DAY_MOMENTS)[number]["value"];

export function isFathersDayMoment(value: string): value is FathersDayMoment {
  return FATHERS_DAY_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface FathersDayInput {
  salon: string;
  /** Regular's first name, only for the personal texts. */
  clientName?: string;
  /** Dad's service in the owner's words, e.g. "dad-and-me pedicures, clean buffed manicure for dad". */
  service?: string;
  /** Price in the owner's words, e.g. "dad-and-me pedicures $70 for two". */
  price?: string;
  /** Father's Day timing in the owner's words, e.g. "Father's Day weekend". */
  partyTiming?: string;
  /** Two real open times, e.g. "Sat 11am or Sun 10am". */
  times?: string;
  /** Small perk in the owner's words, e.g. "a free longer massage for dad". */
  perk?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: FathersDayMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the Father's Day moment. */
export function buildFathersDayTexts(input: FathersDayInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const price = clean(input.price ?? "", 100);
  const partyTiming = clean(input.partyTiming ?? "", 100);
  const times = clean(input.times ?? "", 100);
  const perk = clean(input.perk ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const serviceLine =
    service || "dad-and-me pedicures side by side, or a clean manicure just for dad";
  const priceLine = price ? ` (${price})` : "";
  const perkLine = perk ? ` And ${perk}.` : "";
  const timingLine = partyTiming ? ` ${partyTiming}` : " for Father's Day weekend";
  const bookStep = times
    ? `I have ${times} open — which one is yours?`
    : contact
      ? `Message us here or at ${contact} and we will find your time.`
      : "Reply here and we will find your time.";
  const postStep = contact
    ? `Book at ${contact} — both chairs paid at the salon on the day.`
    : "Message us to book — both chairs paid at the salon on the day.";
  const pairStep = times
    ? `I can hold ${times} for your Father's Day chairs, and we pick dad's next visit time together when you are here.`
    : "Reply with a day that suits you and we will line up both visits.";

  const banks: Record<FathersDayMoment, string[]> = {
    "dad-and-me": [
      `Father's Day booking is open at ${salon}: ${serviceLine}${priceLine}.${perkLine} Two chairs side by side — you and dad — or send dad in solo for his first pedicure. Book your chairs${timingLine}. Dads, stepdads and grandpas all welcome. ${postStep} — ${salon}`,
      `Skip the tie this year. ${salon} is booking ${serviceLine}${priceLine}${timingLine}.${perkLine} Clean, buffed nails and a longer massage — no polish unless he asks. Tag the dad who needs this. ${postStep} — ${salon}`,
      `The Father's Day book is open at ${salon}: ${serviceLine}${priceLine}.${perkLine} Bring dad, stepdad or grandpa and take the chairs next to each other${timingLine}. ${postStep} — ${salon}`,
    ],
    "regular-text": [
      `${hi}Father's Day chairs go first, so regulars book first at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${bookStep} Two chairs side by side, or dad solo — your call. Paid at the salon on the day. — ${salon}`,
      `${hi}Father's Day booking just opened and you get first pick at ${salon}: ${serviceLine}${priceLine}${timingLine}.${perkLine} ${bookStep} His first pedicure? We keep it simple — clean nails, a longer massage, no polish unless he wants it. — ${salon}`,
      `${hi}your dad, your chair next to his, at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${bookStep} — ${salon}`,
    ],
    "routine-pair": [
      `${hi}two-visit plan from ${salon}: Father's Day chairs for you and dad, then dad's next visit locked so the summer routine sticks — ${serviceLine}${priceLine}.${perkLine} ${pairStep} Both visits paid at the salon on the day. — ${salon}`,
      `${hi}dad's first pedicure does not have to be a one-off: Father's Day side by side, then his standing summer time at ${salon}: ${serviceLine}${priceLine}.${perkLine} ${pairStep} — ${salon}`,
      `${hi}Father's Day plus dad's summer chair, from ${salon}: ${serviceLine}${priceLine}.${perkLine} ${pairStep} No need to pay anything ahead — each visit is paid at the salon. — ${salon}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
