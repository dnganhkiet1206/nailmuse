/**
 * Free "Mardi Gras / Carnival" text generator (public funnel).
 * Research 31/12/2026: Carnival season opens January 6 and Fat
 * Tuesday lands Tuesday, February 9, 2027 — three days after
 * Lunar New Year (February 6) and five days before Valentine's
 * Day (nail guides updated this month already plan purple, green
 * and gold sets: skittles, purple French with a gold line,
 * emerald cat-eye, gold glitter fades). Parade weekends and king
 * cake parties fill the weeks in between, and the smart money is
 * two visits in one week: a full-price parade set, then a
 * Valentine refresh that swaps the colors before the weekend —
 * with the next chair set so she stays a regular after. Friends
 * sit side by side before the parade, one shared accent, every
 * guest a future regular. Distinct from tet_valentine (the
 * Lunar New Year peak), valentine_prebook (the date itself),
 * galentine_party (the friend-group day) and group_party (any
 * celebration): here the trigger is the Carnival season and the
 * parade calendar. Honest by construction: occasion, look,
 * service, perk and times are only the owner's own choices —
 * blanks stay neutral, templates never invent a date, price,
 * group size, slot or scarcity, never offer a blanket or %
 * discount (every discount dollar comes out of the owner share
 * while techs are paid on the original service total), and never
 * suggest a deposit, prepaid plan, membership or gift card;
 * everyone pays at the salon on the day. Respect first: colors
 * only, never a krewe name, logo or trademarked mark, never
 * mention alcohol, never assume she attends parades or observes
 * Lent any particular way, never promise to heal a nail or skin
 * condition. Consent first: only message a client who shared
 * her plans or asked to hear from the salon, or invite through
 * a regular who asked to bring her friends — never scrape
 * krewe, parade or neighborhood lists. Pure templates: no AI
 * cost, no signup.
 */

export const MARDI_GRAS_MOMENTS = [
  { value: "carnival-season", label: "Carnival season opens — first purple, green & gold set" },
  { value: "parade-row", label: "Parade weekend — friends side by side" },
  { value: "valentine-refresh", label: "After Fat Tuesday — Valentine refresh & rhythm" },
] as const;

export type MardiGrasMoment = (typeof MARDI_GRAS_MOMENTS)[number]["value"];

export function isMardiGrasMoment(value: string): value is MardiGrasMoment {
  return MARDI_GRAS_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface MardiGrasInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen occasion, e.g. "parade weekend". Blank = neutral. */
  occasionPlan?: string;
  /** Owner-chosen look, e.g. "purple French with a gold line". Blank = neutral. */
  lookPlan?: string;
  /** Owner-chosen service/menu. Blank = neutral. */
  servicePlan?: string;
  /** Owner-chosen low-cost perk. Blank = none offered. */
  perkPlan?: string;
  /** Owner-chosen two real openings. Blank = reply with a day. */
  timesPlan?: string;
  contact?: string;
  moment: MardiGrasMoment;
  seed?: number;
}

/** Three copy-ready Mardi Gras texts matched to the moment. */
export function buildMardiGrasTexts(input: MardiGrasInput): string[] {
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
  const occasion = occasionPlan || "Mardi Gras";
  const look = lookPlan || "purple, green and gold, polished your way";
  const service = servicePlan || "a fresh gel manicure";
  const perkLine = perkPlan ? ` A little Carnival extra from us: ${perkPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and we will hold your chair.`
    : " Reply with a day that works and we will hold your chair.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<MardiGrasMoment, string[]> = {
    "carnival-season": [
      `${hi}Carnival season is open and ${salon} is ready for ${occasion}: ${service}, ${look}. Book early while the good chairs are still open.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}the colors of the season are purple, green and gold — wear them your way at ${salon} with ${service}, ${look}. One set carries you from the first party to parade weekend.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Season's first set, sorted: ${service} at ${salon} for ${occasion}, ${look}. Come in before the parade weekends fill the book.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "parade-row": [
      `${hi}parade weekend plans for ${occasion}? Sit side by side at ${salon} for ${service} — ${look}, everyone ready together before you head out.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}one row, whole crew: at ${salon} your friends can share ${look} while each set stays her own. Book ${service} side by side for ${occasion}.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Before the parade, the chair: ${service} at ${salon} for ${occasion}, ${look}. Bring your favorite people and we will seat you together.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "valentine-refresh": [
      `${hi}after ${occasion}, swap the colors at ${salon}: ${service}, ${look} — a fresh set for Valentine's week, and we will set the next chair before you leave so the rhythm keeps going.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}when the Carnival set has had its moment, ${salon} will take you to ${look} with ${service}, at a regular time that fits your weeks.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Same chair, easy rhythm after Mardi Gras: ${service} at ${salon}, ${look}. Tell us what your weeks look like and we will find a time that works.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
