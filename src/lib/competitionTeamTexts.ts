/**
 * Free "competition team" text generator (public funnel).
 * Research 30/12/2026: cheer/dance competition season peaks
 * January–March (nationals and regionals stack from mid-January),
 * exactly when salon chairs sit quiet after the holidays. Social
 * is full of cheer-mom and team-color sets — moms wear the team
 * colors in the stands while dancers/cheerleaders need short,
 * stage-ready nails that survive routines and photos. One team
 * mom or coach books a whole row (team + moms side by side) at
 * full price, and the calendar repeats every few weeks all
 * season. Distinct from prom (one school night), group_party
 * (friends celebrating) and team_appreciation (coworkers): here
 * the organizer is a parent, the look must respect coach rules,
 * and the same row rebooks for the next competition. Consent
 * first by construction: only message a team mom/coach who asked
 * or a regular who offered the intro — never scrape team rosters
 * or message a whole parent list. Honest by construction:
 * occasion, group, service, perk and times are only the owner's
 * own choices — blanks stay neutral, templates never invent a
 * date, price, slot or scarcity, never offer a blanket or %
 * discount (every discount dollar comes out of the owner share
 * while techs are paid on the original service total), and
 * never suggest a deposit, prepaid plan, membership or gift
 * card; everyone pays at the salon on the day. Parent-welcome
 * always: speak to the parent organizing, never mention
 * alcohol, and always check the coach's nail rules first —
 * many teams require short or neutral nails on stage. Pure
 * templates: no AI cost, no signup.
 */

export const COMPETITION_TEAM_MOMENTS = [
  { value: "pitch-team-mom", label: "Pitch the team mom — win the row early" },
  { value: "group-booking", label: "Book the team + moms side by side" },
  { value: "comp-week-repeat", label: "Comp week + thank-you that books the next one" },
] as const;

export type CompetitionTeamMoment =
  (typeof COMPETITION_TEAM_MOMENTS)[number]["value"];

export function isCompetitionTeamMoment(
  value: string,
): value is CompetitionTeamMoment {
  return COMPETITION_TEAM_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface CompetitionTeamInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen occasion, e.g. "the January regional". Blank = neutral. */
  occasionPlan?: string;
  /** Owner-chosen group phrasing, e.g. "the whole squad and their moms". Blank = neutral. */
  groupPlan?: string;
  /** Owner-chosen service/menu. Blank = neutral. */
  servicePlan?: string;
  /** Owner-chosen low-cost organizer perk. Blank = none offered. */
  perkPlan?: string;
  /** Owner-chosen two real openings. Blank = reply with a day. */
  timesPlan?: string;
  contact?: string;
  moment: CompetitionTeamMoment;
  seed?: number;
}

/** Three copy-ready competition-team texts matched to the moment. */
export function buildCompetitionTeamTexts(
  input: CompetitionTeamInput,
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
  const occasion = occasionPlan || "competition season";
  const group = groupPlan || "the team and their moms side by side";
  const service = servicePlan || "short stage-ready manicures in team colors";
  const perkLine = perkPlan ? ` A little thank-you from us: ${perkPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and the row is yours.`
    : " Reply with a day that works before the comp and we will hold the row.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<CompetitionTeamMoment, string[]> = {
    "pitch-team-mom": [
      `${hi}getting ready for ${occasion}? ${salon} seats ${group} for ${service} — one booking, one row, everyone photo-ready together. Just check the coach's nail rules first and we will match the look to them.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}one less thing on your comp-week list: book ${occasion} nails at ${salon}. We line up ${group}, keep sets short and stage-ready in team colors, and moms get their stand-ready set in the same visit.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Planning ${occasion} for the team? ${salon} holds a whole row for ${group} — ${service}, done together a day or two before so sets are fresh for the stage and the photos.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "group-booking": [
      `${hi}ready to book ${occasion}? ${salon} can seat ${group} for ${service}. Send the headcount and the coach's nail rules ahead of the day, and every chair will be ready together — one contact person, no group-chat chaos.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}one row, whole team done: book ${group} together at ${salon} for ${occasion} so everyone finishes at the same time. Short, sturdy sets that survive warm-ups, routines and a full day of photos.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}let ${salon} take ${occasion} nails off your list. Tell us how many are coming and what the coach allows on stage, and we will hold the row for ${group} — everyone pays at the salon on the day.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "comp-week-repeat": [
      `${hi}comp week is here — time to confirm the chairs for ${occasion}. ${salon} has ${group} together for ${service}. A final headcount and the coach's nail rules help us seat everyone side by side, fresh for the stage.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}thank you for bringing the team to ${salon} for ${occasion} — we loved having ${group} in the chairs. When the next competition lands, we can hold the same row before the calendar fills, same team colors, same easy plan.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}good luck at ${occasion}! ${salon} will confirm every chair for ${group}, keep sets short and stage-ready, and send the whole team out together, photo-ready. See you at the next comp.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
