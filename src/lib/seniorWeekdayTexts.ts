/**
 * Free "senior weekday / retired regular" text generator (public funnel).
 * Research 30/12/2026: January guides agree the empty chair is a
 * weekday chair — Tue-Thu late morning to early afternoon, when
 * regulars are at work and kids are at school — and the fix is
 * filling it with people whose schedule already fits, not blanket
 * discounts. Retired and senior clients are exactly that segment:
 * flexible midday hours, loyal once a salon feels calm and
 * unhurried, a steady manicure/pedicure rhythm every few weeks,
 * and the friend or daughter who joins her turns one quiet chair
 * into two at full price. Distinct from slow_day (one quiet-hour
 * perk for anyone) and standing_appointment (a rhythm an existing
 * regular already has): here the trigger is a life stage whose
 * free hours match the salon's emptiest hours. Respect by
 * construction: never age-shame, never assume mobility, health,
 * hearing, eyesight or budget limits, never talk down — calm,
 * comfortable and unhurried is the offer, not "special handling".
 * No medical claims: never promise to treat diabetes, circulation,
 * arthritis, ingrown nails, fungus or pain, and never diagnose —
 * comfort and grooming only; accessibility details (step-free
 * entry, easy parking) appear only when the owner chooses them.
 * Consent first: only message a client who asked to hear from the
 * salon, or invite through a regular or family member who asked to
 * bring her — never scrape senior-living, church or club lists,
 * never buy contact lists. Honest by construction: occasion, look,
 * service, perk and times are only the owner's own choices —
 * blanks stay neutral, templates never invent a date, price, slot
 * or scarcity, never offer a blanket or % discount (every discount
 * dollar comes out of the owner share while techs are paid on the
 * original service total), and never suggest a deposit, prepaid
 * plan, membership or gift card; she pays at the salon on the day.
 * Pure templates: no AI cost, no signup.
 */

export const SENIOR_WEEKDAY_MOMENTS = [
  { value: "weekday-calm", label: "Weekday calm — quiet midday chair, unhurried" },
  { value: "bring-a-friend", label: "Bring a friend — two chairs side by side" },
  { value: "family-visit", label: "Family visit — fresh set before they arrive" },
] as const;

export type SeniorWeekdayMoment =
  (typeof SENIOR_WEEKDAY_MOMENTS)[number]["value"];

export function isSeniorWeekdayMoment(
  value: string,
): value is SeniorWeekdayMoment {
  return SENIOR_WEEKDAY_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface SeniorWeekdayInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen occasion, e.g. "your family visit next week". Blank = neutral. */
  occasionPlan?: string;
  /** Owner-chosen look, e.g. "soft pink, short and tidy". Blank = neutral. */
  lookPlan?: string;
  /** Owner-chosen service/menu. Blank = neutral. */
  servicePlan?: string;
  /** Owner-chosen low-cost perk. Blank = none offered. */
  perkPlan?: string;
  /** Owner-chosen two real openings. Blank = reply with a day. */
  timesPlan?: string;
  contact?: string;
  moment: SeniorWeekdayMoment;
  seed?: number;
}

/** Three copy-ready senior weekday texts matched to the moment. */
export function buildSeniorWeekdayTexts(
  input: SeniorWeekdayInput,
): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const occasionPlan = clean(input.occasionPlan ?? "", 70);
  const lookPlan = clean(input.lookPlan ?? "", 60);
  const servicePlan = clean(input.servicePlan ?? "", 60);
  const perkPlan = clean(input.perkPlan ?? "", 80);
  const timesPlan = clean(input.timesPlan ?? "", 60);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const occasion = occasionPlan || "your next family visit";
  const look = lookPlan || "short, tidy and comfortable";
  const service = servicePlan || "a gentle manicure";
  const perkLine = perkPlan ? ` A little thank-you from us: ${perkPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and the chair is yours.`
    : " Reply with a day that works and we will hold a chair for you.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<SeniorWeekdayMoment, string[]> = {
    "weekday-calm": [
      `${hi}weekday mornings at ${salon} are calm and unhurried — the perfect time for ${service}, ${look}, with no rush and no crowd. Come in, relax, and leave feeling polished.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}a quiet weekday chair is waiting at ${salon}: ${service} at a comfortable pace, ${look}, and the same friendly faces every visit. Book the next chair before you leave and the rhythm takes care of itself.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Midweek is our favorite time at ${salon} — peaceful, personal, and made for ${service}. ${look} and a little time that is just yours, every few weeks on a rhythm that fits your week.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "bring-a-friend": [
      `${hi}good company makes it better: bring a friend to ${salon} and sit side by side for ${service} on a quiet weekday. ${look}, coffee-chat pace, two chairs and one lovely outing.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}make it a standing date — you and a friend, side by side at ${salon} for ${service} while the salon is calm. A regular weekday rhythm you both look forward to, week after week.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Two chairs, one plan: ${salon} would love to welcome you and a friend for ${service} midweek, ${look} and unhurried. Pick a day together and we will hold both chairs.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "family-visit": [
      `${hi}getting ready for ${occasion}? Book ${service} at ${salon} a day or two before: ${look}, fresh and photo-ready, on a calm weekday chair. Then lock the next chair so the rhythm sticks after the visit.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}${occasion} is exactly when a fresh set feels good. ${salon} does ${service}, ${look} and comfortable, timed so you walk in feeling your best. Bring family along and sit side by side.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `For ${occasion}, the details show in every photo. ${salon} offers ${service}: ${look}, gentle care, and a quiet weekday chair with no rush. Book the chair, then rebook the rhythm.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
