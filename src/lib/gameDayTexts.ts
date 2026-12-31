/**
 * Free "game day" text generator (public funnel).
 * Research 31/12/2026: Super Bowl LXI is Sunday, February 14,
 * 2027 — the same day as Valentine's Day (NFL schedule via
 * game-day nail guides updated this month), so one weekend holds
 * two deadlines: watch parties and date night. Social is full of
 * salons posting "game day ready" sets and last-minute "2 spots
 * open tomorrow" chairs in game week, while January guides agree
 * the slow month is won by filling specific chairs at full price,
 * never a blanket discount. Money: the chairs that matter are
 * Thursday to Saturday before the game — team-color or
 * heart-and-team-color sets that work for the party and the date,
 * the host and her friends seated side by side in one row, then
 * a neutral reset after the game that turns a party guest into a
 * regular rhythm. Distinct from valentine_prebook (the date
 * itself), tet_valentine (the Vietnamese double peak) and
 * group_party (any celebration): here the trigger is game
 * weekend landing on Valentine's Day. Honest by construction:
 * occasion, look, service, perk and times are only the owner's
 * own choices — blanks stay neutral, templates never invent a
 * date, price, slot or scarcity, never offer a blanket or %
 * discount (every discount dollar comes out of the owner share
 * while techs are paid on the original service total), and never
 * suggest a deposit, prepaid plan, membership or gift card; she
 * pays at the salon on the day. Respect first: team colors only,
 * never a team logo or trademarked mark, never promise a win,
 * never mention alcohol or betting, never assume she is a fan or
 * which team she follows, never promise to treat a nail or skin
 * condition. Consent first: only message a client who shared her
 * plans or asked to hear from the salon, or invite through a
 * regular who asked to bring her friends — never scrape fan,
 * party or neighborhood lists. Pure templates: no AI cost, no
 * signup.
 */

export const GAME_DAY_MOMENTS = [
  { value: "party-ready", label: "Party-ready — team colors before the big game" },
  { value: "watch-party-row", label: "Watch party — host & friends side by side" },
  { value: "after-game-refresh", label: "After the game — neutral reset & rhythm" },
] as const;

export type GameDayMoment = (typeof GAME_DAY_MOMENTS)[number]["value"];

export function isGameDayMoment(value: string): value is GameDayMoment {
  return GAME_DAY_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface GameDayInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen occasion, e.g. "the big game Sunday". Blank = neutral. */
  occasionPlan?: string;
  /** Owner-chosen look, e.g. "team colors, one accent nail". Blank = neutral. */
  lookPlan?: string;
  /** Owner-chosen service/menu. Blank = neutral. */
  servicePlan?: string;
  /** Owner-chosen low-cost perk. Blank = none offered. */
  perkPlan?: string;
  /** Owner-chosen two real openings. Blank = reply with a day. */
  timesPlan?: string;
  contact?: string;
  moment: GameDayMoment;
  seed?: number;
}

/** Three copy-ready game day texts matched to the moment. */
export function buildGameDayTexts(input: GameDayInput): string[] {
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
  const occasion = occasionPlan || "the big game";
  const look = lookPlan || "polished and party-ready";
  const service = servicePlan || "a fresh gel manicure";
  const perkLine = perkPlan ? ` A little game-week extra from us: ${perkPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and the chair is yours.`
    : " Reply with a day that works and we will hold a chair for you.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<GameDayMoment, string[]> = {
    "party-ready": [
      `${hi}getting ready for ${occasion}? Sit with us at ${salon} for ${service} — ${look}, fresh before the weekend fills up.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}game week is the fun week to book: ${service} at ${salon}, ${look}. One set that works for the watch party and whatever the weekend brings.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Party-ready nails, no stress: ${service} at ${salon}, ${look}. Book before ${occasion} and walk in feeling put together.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "watch-party-row": [
      `${hi}hosting or heading to a watch party for ${occasion}? Bring your favorite people and sit side by side at ${salon} for ${service}, ${look} — one row, everyone ready together.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}for ${occasion}, ${salon} can seat you and your friends side by side for ${service}, ${look}. Pick a day together and we will hold the row.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `A whole row of party-ready sets: you and your crew at ${salon} for ${service}, ${look}. The easiest plan you will make all game week.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "after-game-refresh": [
      `${hi}after ${occasion}, come back to ${salon} for a calm reset: ${service}, ${look} — and we will set the next chair before you leave so the rhythm keeps going.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}when the party colors have had their moment, ${salon} will take you back to ${look} with ${service}, at a regular time that fits your weeks.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Same chair, easy rhythm after game week: ${service} at ${salon}, ${look}. Tell us what your weeks look like and we will find a time that works.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
