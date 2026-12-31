/**
 * Free "vacation / trip nails" text generator (public funnel).
 * Research 31/12/2026: salon guides updated this month converge
 * on one timing rule — book mani + pedi 1–3 days before departure
 * (gel ~2 days out, acrylic/dip and toes 2–3 days, regular polish
 * the day before), match the finish to trip length (gel/dip for a
 * week or more, regular fine for a long weekend), and do hands and
 * toes in one visit. Social is full of pre-vacation maintenance
 * and cruise-nails content in December, right as January trips,
 * cruises and winter getaways are planned in the quiet weeks.
 * Money: a trip is a full-price mani+pedi combo ticket, travel
 * buddies sit side by side, and the welcome-home reset is where a
 * one-off trip client becomes a rhythm regular. Distinct from
 * spring_break_prebook (one school-calendar week) and
 * snowbird_season (months-long stay): here the trigger is a
 * departure date the client already fixed. Honest by construction:
 * occasion, look, service, perk and times are only the owner's own
 * choices — blanks stay neutral, templates never invent a date,
 * price, slot, destination or scarcity, never offer a blanket or %
 * discount (every discount dollar comes out of the owner share
 * while techs are paid on the original service total), and never
 * suggest a deposit, prepaid plan, membership or gift card; she
 * pays at the salon on the day. Care first: never promise a set
 * will last a specific number of days, never promise to treat a
 * condition, no shaving/waxing advice beyond what the owner chose.
 * Consent first: only message a client who shared her trip plans
 * or asked, or invite through a regular who asked to bring her
 * travel buddy — never scrape travel, cruise or airline lists.
 * Pure templates: no AI cost, no signup.
 */

export const VACATION_MOMENTS = [
  { value: "before-you-go", label: "Before you go — 1–3 days before departure" },
  { value: "travel-buddies", label: "Travel buddies — side by side before the trip" },
  { value: "welcome-home", label: "Welcome home — reset + next rhythm" },
] as const;

export type VacationMoment = (typeof VACATION_MOMENTS)[number]["value"];

export function isVacationMoment(value: string): value is VacationMoment {
  return VACATION_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface VacationInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen occasion, e.g. "your cruise next week". Blank = neutral. */
  occasionPlan?: string;
  /** Owner-chosen look, e.g. "bright coral, sandal-ready". Blank = neutral. */
  lookPlan?: string;
  /** Owner-chosen service/menu. Blank = neutral. */
  servicePlan?: string;
  /** Owner-chosen low-cost perk. Blank = none offered. */
  perkPlan?: string;
  /** Owner-chosen two real openings. Blank = reply with a day. */
  timesPlan?: string;
  contact?: string;
  moment: VacationMoment;
  seed?: number;
}

/** Three copy-ready vacation texts matched to the moment. */
export function buildVacationTexts(input: VacationInput): string[] {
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
  const occasion = occasionPlan || "your trip";
  const look = lookPlan || "fresh, neat and photo-ready";
  const service = servicePlan || "a manicure and pedicure together";
  const perkLine = perkPlan ? ` A little send-off from us: ${perkPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and the chair is yours.`
    : " Reply with a day that works and we will hold a chair for you.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<VacationMoment, string[]> = {
    "before-you-go": [
      `${hi}getting ready for ${occasion}? The sweet spot is 1–3 days before you leave: ${service} at ${salon}, ${look}, fresh for photos with time to fix anything before you pack.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}trip coming up? Book ${service} at ${salon} a day or two before you go — ${look}, done in one visit so packing week stays calm.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Before ${occasion}, pamper yourself with ${service} at ${salon}: ${look}, matched hands and toes in one chair visit. Tell us when you leave and we will time it right.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "travel-buddies": [
      `${hi}heading out for ${occasion} with a friend? Sit side by side at ${salon} for ${service}, ${look} — the trip starts at the salon.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}traveling together? ${salon} can seat you and your travel buddy side by side for ${service} before you go, ${look}. Pick a day together and we will hold the chairs.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Two chairs, one send-off: bring your travel buddy to ${salon} for ${service}, ${look}, a day or two before ${occasion}. Book together, pack happy.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "welcome-home": [
      `${hi}welcome home! After ${occasion}, your nails deserve a reset: ${service} at ${salon}, ${look}. Book the reset and we will set your next rhythm while you are here.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}back from your trip? ${salon} will refresh you with ${service}, ${look} — and if you loved the trip set, let us keep that rhythm going every few weeks.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Home again, fresh again: ${service} at ${salon}, ${look}. Tell us about ${occasion} and leave with your next chair already booked.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
