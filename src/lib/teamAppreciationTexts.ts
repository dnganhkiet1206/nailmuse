/**
 * Free "team appreciation" text generator (public funnel).
 * Research 30/12/2026: salon group-booking guides updated in
 * recent weeks put corporate/team events on the thinnest
 * weekday book (Monday/Tuesday mornings, weekday afternoons) —
 * off-peak placement is the product, one organizer, a fixed
 * start, a set menu of two or three services so the group
 * moves together, planned about three weeks out for a small
 * team. January guides name offices planning wellness days as
 * the pitch while chairs sit quiet. Social is full of team
 * outings and employee-appreciation salon days, so the format
 * is proven, not invented. Distinct from group_party (friends
 * celebrating), bridal/baby shower (one guest of honor) and
 * slow_day (one client in a quiet slot): here one organizer
 * books a whole row of weekday chairs at full price, and a
 * good day repeats quarterly. Consent first by construction:
 * only message an organizer who asked, or a regular who
 * offered the intro — never scrape or buy employee contacts,
 * never message a whole staff list. Honest by construction:
 * occasion, group, service, perk and times are only the
 * owner's own choices — blanks stay neutral, templates never
 * invent a date, price, slot or scarcity, never offer a
 * blanket or % discount (every discount dollar comes out of
 * the owner share while techs are paid on the original
 * service total), never mention alcohol at a work event, and
 * never suggest a deposit, prepaid plan, membership or gift
 * card; payment is settled at the salon on the day. Pure
 * templates: no AI cost, no signup.
 */

export const TEAM_APPRECIATION_MOMENTS = [
  { value: "pitch-organizer", label: "Pitch the organizer — win the team day early" },
  { value: "group-booking", label: "Book the team side by side" },
  { value: "week-of-repeat", label: "Event week + thank-you that books the next one" },
] as const;

export type TeamAppreciationMoment =
  (typeof TEAM_APPRECIATION_MOMENTS)[number]["value"];

export function isTeamAppreciationMoment(
  value: string,
): value is TeamAppreciationMoment {
  return TEAM_APPRECIATION_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface TeamAppreciationInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen occasion, e.g. "a quarterly team thank-you". Blank = neutral. */
  occasionPlan?: string;
  /** Owner-chosen group phrasing, e.g. "your whole team side by side". Blank = neutral. */
  groupPlan?: string;
  /** Owner-chosen service/menu. Blank = neutral. */
  servicePlan?: string;
  /** Owner-chosen low-cost organizer perk. Blank = none offered. */
  perkPlan?: string;
  /** Owner-chosen two real openings. Blank = reply with a day. */
  timesPlan?: string;
  contact?: string;
  moment: TeamAppreciationMoment;
  seed?: number;
}

/** Three copy-ready team-appreciation texts matched to the moment. */
export function buildTeamAppreciationTexts(
  input: TeamAppreciationInput,
): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const occasionPlan = clean(input.occasionPlan ?? "", 70);
  const groupPlan = clean(input.groupPlan ?? "", 60);
  const servicePlan = clean(input.servicePlan ?? "", 60);
  const perkPlan = clean(input.perkPlan ?? "", 80);
  const timesPlan = clean(input.timesPlan ?? "", 60);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const occasion = occasionPlan || "a team appreciation day";
  const group = groupPlan || "your team side by side";
  const service = servicePlan || "manicures and pedicures from a short set menu";
  const perkLine = perkPlan ? ` A little thank-you from us: ${perkPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and the row is yours.`
    : " Reply with a weekday that suits your team and we will hold the row.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<TeamAppreciationMoment, string[]> = {
    "pitch-organizer": [
      `${hi}planning ${occasion}? ${salon} seats ${group} for ${service} — coworkers chat side by side instead of across a table, and one organizer is all it takes. Weekday chairs are calm and easy to plan around work.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}a thank-you your team will actually feel: book ${occasion} at ${salon}. Everyone picks from a short menu, the group starts together and finishes together, and you get one simple plan instead of a dozen separate bookings.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Looking for ${occasion} that plans itself? ${salon} lines up ${group}, keeps services to a short set menu so nobody waits, and handles the chairs while you take the credit.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "group-booking": [
      `${hi}ready to book ${occasion}? ${salon} can seat ${group} for ${service}. Send us the headcount and any accessibility needs ahead of the day, and every chair will be ready together — one contact person, no group-chat chaos.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}one calm weekday block, whole team done: book ${group} together at ${salon} so everyone finishes at the same time and heads back relaxed. A short menu of two or three services keeps the row moving.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}let ${salon} take ${occasion} off your list. Tell us how many are coming and which services they want from the set menu, and we will hold the row for ${group} — settled simply at the salon on the day.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "week-of-repeat": [
      `${hi}team day is almost here — time to confirm the chairs. ${salon} has ${group} together for ${service}. A final headcount helps us seat everyone side by side, and please tell us about any accessibility needs so the day is easy for the whole team.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}thank you for bringing your team to ${salon} — we loved having ${group} in the chairs. If ${occasion} becomes a quarterly habit, we can hold the same calm weekday row next time before the calendar fills.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}one last detail for ${occasion}: nails. ${salon} will confirm every chair for ${group}, keep the set menu moving so nobody waits, and send your team back together, relaxed and photo-ready.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
