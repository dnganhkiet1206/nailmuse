/**
 * Free "snowbird / winter resident" text generator (public funnel).
 * Research 31/12/2026: winter residents arrive Nov-Jan in warm
 * states and stay for months, not days — salon guides updated this
 * season say book the first appointment in arrival week, expect a
 * set done weeks ago a thousand miles away (removal plus a fresh
 * set, not a fill over unknown product), then book the whole
 * season: same chair, same time, every few weeks, mid-morning to
 * early afternoon on weekdays while locals want evenings and
 * Saturdays. January is peak for these salons precisely because
 * one winter resident is a season of recurring full-price chairs,
 * plus visiting friends and family who sit side by side, and she
 * returns next year to whoever held her rhythm. Distinct from
 * senior_weekday (a local life stage filling quiet midday) and
 * new_neighbor_welcome (a permanent mover): here the trigger is
 * a seasonal arrival whose first chair decides a whole season.
 * Honest by construction: occasion, look, service, perk and times
 * are only the owner's own choices — blanks stay neutral, templates
 * never invent a date, price, slot or scarcity, never offer a
 * blanket or % discount (every discount dollar comes out of the
 * owner share while techs are paid on the original service total),
 * and never suggest a deposit, prepaid plan, membership or gift
 * card; she pays at the salon on the day, chair by chair.
 * Respect first: never assume age, health or budget, never
 * badmouth her home salon or the tech who did the arriving set,
 * never promise to treat a condition — ask what is on her nails
 * and let the owner confirm the plan in the chair. Consent first:
 * only message a returning seasonal client who asked to hear from
 * the salon, a winter resident who asked, or invite through a
 * regular who asked to bring her — never scrape condo, HOA, RV
 * park or club lists, never buy contact lists. Pure templates:
 * no AI cost, no signup.
 */

export const SNOWBIRD_MOMENTS = [
  { value: "arrival-week", label: "Arrival week — first chair of the season" },
  { value: "season-rhythm", label: "Season rhythm — same chair all season" },
  { value: "visiting-guests", label: "Visiting guests — friends & family side by side" },
] as const;

export type SnowbirdMoment = (typeof SNOWBIRD_MOMENTS)[number]["value"];

export function isSnowbirdMoment(value: string): value is SnowbirdMoment {
  return SNOWBIRD_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface SnowbirdInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen occasion, e.g. "your first week in town". Blank = neutral. */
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
  moment: SnowbirdMoment;
  seed?: number;
}

/** Three copy-ready snowbird texts matched to the moment. */
export function buildSnowbirdTexts(input: SnowbirdInput): string[] {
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
  const occasion = occasionPlan || "your time in town";
  const look = lookPlan || "fresh, neat and easy to wear";
  const service = servicePlan || "a fresh manicure";
  const perkLine = perkPlan ? ` A little welcome from us: ${perkPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and the chair is yours.`
    : " Reply with a day that works and we will hold a chair for you.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<SnowbirdMoment, string[]> = {
    "arrival-week": [
      `${hi}welcome back to town! Start the season right at ${salon}: ${service}, ${look}. Tell us what is on your nails now and we will plan the first chair together, no surprises.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}just arrived for the season? ${salon} would love to be your nail home while you are here: ${service} in a calm weekday chair, ${look}. Book the first chair this week and the season rhythm follows.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `New season, fresh start: ${salon} welcomes winter residents with ${service}, ${look}, at a comfortable weekday pace. Bring a photo of what you love and we will make it yours.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "season-rhythm": [
      `${hi}the secret to a great season is booking it, not chasing it: same chair at ${salon}, same time, every few weeks for ${service}. Pick your weekday rhythm once and never think about it again.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}while you are in town, let ${salon} hold your rhythm: ${service}, ${look}, in a quiet mid-morning chair that is yours all season. Rebook the next chair before you leave and it takes care of itself.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `One chair, all season: ${salon} keeps a standing weekday time for winter residents — ${service}, ${look}, same friendly faces every visit. Set the rhythm now and enjoy the season.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "visiting-guests": [
      `${hi}friends or family coming to visit during ${occasion}? Bring them to ${salon} and sit side by side for ${service}, ${look}. A little outing they will talk about all the way home.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}hosting guests this season? ${salon} makes it easy: side-by-side chairs for you and your visitors, ${service} at a relaxed weekday pace. Pick a day together and we will hold the chairs.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Visitors in town for ${occasion} deserve a little pampering: ${salon} welcomes you and your guests side by side for ${service}, ${look}. Book the chairs, then keep your own season rhythm going after they head home.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
