/**
 * Free "Galentine's" text generator (public funnel).
 * Research 31/12/2026: Galentine's Day is February 13 and in 2027
 * it falls on a Saturday — a full day out with friends, the day
 * before Valentine's Day (salon guides updated this month). The
 * plans are made in January, in the same week as Valentine's
 * bookings, and groups take longer to agree on a date, so the
 * organizer needs a clear plan early. Social already shows salons
 * posting Galentine's events and friend-group pedi parties in the
 * last days of December. Money: one organizer fills a whole row —
 * two to four friends side by side at full price with one shared
 * accent (same color, different shapes; one tiny heart; a shared
 * palette), a March refresh rebooked before they leave, and every
 * guest a future regular. Distinct from valentine_prebook (the
 * date itself, where Galentine's is only one moment),
 * game_day (the watch party) and group_party (any celebration):
 * here the trigger is the friend-group day and the organizer who
 * books the row. Honest by construction: occasion, look, service,
 * perk and times are only the owner's own choices — blanks stay
 * neutral, templates never invent a date, price, group size, slot
 * or scarcity, never offer a blanket or % discount (every
 * discount dollar comes out of the owner share while techs are
 * paid on the original service total), and never suggest a
 * deposit, prepaid plan, membership or gift card; everyone pays
 * at the salon on the day. Respect first: never assume she is
 * single, dating or celebrating any particular way, never mention
 * alcohol, never promise to treat a nail or skin condition.
 * Consent first: only message a client who shared her plans or
 * asked to hear from the salon, or invite through a regular who
 * asked to bring her friends — never scrape friend, group or
 * neighborhood lists. Pure templates: no AI cost, no signup.
 */

export const GALENTINE_MOMENTS = [
  { value: "plan-the-row", label: "Plan it in January — organizer books the row" },
  { value: "matching-accent", label: "Matching accent — same heart, her own set" },
  { value: "march-refresh", label: "After Galentine's — March refresh & rhythm" },
] as const;

export type GalentineMoment = (typeof GALENTINE_MOMENTS)[number]["value"];

export function isGalentineMoment(value: string): value is GalentineMoment {
  return GALENTINE_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface GalentineInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen occasion, e.g. "Galentine's Saturday". Blank = neutral. */
  occasionPlan?: string;
  /** Owner-chosen look, e.g. "one tiny heart accent". Blank = neutral. */
  lookPlan?: string;
  /** Owner-chosen service/menu. Blank = neutral. */
  servicePlan?: string;
  /** Owner-chosen low-cost perk. Blank = none offered. */
  perkPlan?: string;
  /** Owner-chosen two real openings. Blank = reply with a day. */
  timesPlan?: string;
  contact?: string;
  moment: GalentineMoment;
  seed?: number;
}

/** Three copy-ready Galentine's texts matched to the moment. */
export function buildGalentineTexts(input: GalentineInput): string[] {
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
  const occasion = occasionPlan || "Galentine's";
  const look = lookPlan || "fresh and polished";
  const service = servicePlan || "a fresh gel manicure";
  const perkLine = perkPlan ? ` A little Galentine's extra from us: ${perkPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and we will hold the row.`
    : " Reply with a day that works for your group and we will hold the row.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<GalentineMoment, string[]> = {
    "plan-the-row": [
      `${hi}planning something with your favorite people for ${occasion}? Sit side by side at ${salon} for ${service} — ${look}, everyone ready together.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}Galentine's plans are best made early, while the row is still open: you and your friends at ${salon} for ${service}, ${look}. One plan, zero group-chat chaos.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `The easiest plan you will make all winter: a row of chairs at ${salon} for ${occasion}, ${service}, ${look}. Bring your favorite people and we will take care of the rest.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "matching-accent": [
      `${hi}for ${occasion} at ${salon}: everyone picks her own set, one shared detail ties the row together — ${look}. ${service}, side by side, photos included in the fun.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}matching without copying: at ${salon} your group can share ${look} while each set stays her own. Book ${service} side by side for ${occasion}.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `One accent, whole row: ${look} at ${salon} for ${occasion}, with ${service} for everyone. Same plan, each set her own style.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "march-refresh": [
      `${hi}after ${occasion}, come back to ${salon} for a calm refresh: ${service}, ${look} — and we will set the next chair before you leave so the rhythm keeps going.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}when the Galentine's set has had its moment, ${salon} will take you to ${look} with ${service}, at a regular time that fits your weeks. Bring a friend from the row if you like.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Same chair, easy rhythm after Galentine's: ${service} at ${salon}, ${look}. Tell us what your weeks look like and we will find a time that works.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
