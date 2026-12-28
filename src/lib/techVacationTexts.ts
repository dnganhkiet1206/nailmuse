/**
 * Free "tech vacation capture" generator (public funnel).
 * Research 28/12/2026: when a tech takes a long trip home —
 * weeks away, common around Tet — her regulars hit their
 * 2–3 week fill cycle mid-gap and quietly book the salon down
 * the road; whether they come back depends on the message
 * before she leaves (solo beauty pro time-off playbooks,
 * 12/2026; salon leave guides: start three to six weeks
 * ahead, name the plan, two real options, a named cover tech
 * with her notes, first week back opened to regulars first).
 * Social is full of techs hand-making vacation announcements
 * and pre-book pushes, so the demand is proven and manual.
 * A message that ends with a choice gets answered; one that
 * ends with an announcement gets read and forgotten. Distinct
 * from tech call-out (sudden, same day) and holiday hours
 * (the salon closes): this is one tech away for weeks while
 * the salon stays open. Honest by construction: the away
 * length, both times and the cover plan are only the owner's
 * own choices — blanks stay neutral, templates never invent
 * a date, a cover tech, a price or a reason for the trip, and
 * never suggest a deposit, prepayment, membership or gift
 * card. Pure templates: no AI cost, no signup.
 */

export const TECH_VACATION_MOMENTS = [
  { value: "heads-up", label: "Heads-up — before she leaves" },
  { value: "last-openings", label: "Last openings before the trip" },
  { value: "shes-back", label: "She's back — regulars first" },
] as const;

export type TechVacationMoment =
  (typeof TECH_VACATION_MOMENTS)[number]["value"];

export function isTechVacationMoment(
  value: string,
): value is TechVacationMoment {
  return TECH_VACATION_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface TechVacationInput {
  salon: string;
  clientName?: string;
  /** The tech going away. Blank = neutral "your tech". */
  techName?: string;
  service?: string;
  /** Owner-chosen away length, e.g. "for about a month". Blank = neutral. */
  awayLength?: string;
  /** Two real times, e.g. "Thu 2pm or Sat 11am". Blank = neutral. */
  times?: string;
  /** Owner-chosen cover plan phrase. Blank = no cover claimed. */
  coverPlan?: string;
  /** Named cover tech. Blank = no name invented. */
  coverName?: string;
  contact?: string;
  moment: TechVacationMoment;
  seed?: number;
}

/** Three copy-ready tech-vacation texts matched to the moment. */
export function buildTechVacationTexts(input: TechVacationInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const techName = clean(input.techName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const awayLength = clean(input.awayLength ?? "", 60);
  const times = clean(input.times ?? "", 80);
  const coverPlan = clean(input.coverPlan ?? "", 140);
  const coverName = clean(input.coverName ?? "", 40);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const tech = techName || "your tech";
  const svc = service || "appointment";
  const awayLine = awayLength
    ? `will be away ${awayLength}`
    : "will be away for a little while";
  const pair = times.split(/\s+or\s+/i).map((t) => t.trim()).filter(Boolean);
  const coverLine = coverName
    ? ` While ${tech} is away, ${coverName} — who ${tech} trusts — will look after you and will have the notes on your ${svc}.`
    : coverPlan
      ? ` ${coverPlan.charAt(0).toUpperCase()}${coverPlan.slice(1)}.`
      : "";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const choiceBeforeAfter =
    pair.length >= 2
      ? `Reply 1 for ${pair[0]} before she goes, or 2 for ${pair[1]} in her first week back — whichever suits your nails better.`
      : `Reply with a day that suits you, before she goes or in her first week back, and we will hold your ${svc}.`;
  const choiceLast =
    pair.length >= 2
      ? `Reply 1 for ${pair[0]}, or 2 for ${pair[1]}, and the chair is yours.`
      : `Reply with a day this week and we will fit your ${svc} in before she goes.`;
  const choiceBack =
    pair.length >= 2
      ? `Reply 1 for ${pair[0]}, or 2 for ${pair[1]} — her regulars get first pick this week.`
      : `Reply with a day that suits you and we will hold your ${svc} with her.`;

  const banks: Record<TechVacationMoment, string[]> = {
    "heads-up": [
      `${hi}it's ${salon} with a heads-up from ${tech}: she ${awayLine} soon, and she wanted her regulars to hear it from her first. Two easy options so your ${svc} never skips a beat: ${choiceBeforeAfter.charAt(0).toLowerCase()}${choiceBeforeAfter.slice(1)}${coverLine} — ${salon}${reachLine}`,
      `${hi}${salon} here. ${tech.charAt(0).toUpperCase()}${tech.slice(1)} ${awayLine} soon, so she is opening her book around the trip for her regulars first. ${choiceBeforeAfter}${coverLine} Either way, your rhythm stays right on track.${reachLine}`,
      `${hi}quick note from ${tech} at ${salon}: she ${awayLine} soon. Rather than leave you guessing when your ${svc} comes due, she held two ways to keep your rhythm: ${choiceBeforeAfter.charAt(0).toLowerCase()}${choiceBeforeAfter.slice(1)}${coverLine} Thank you for being one of her regulars.${reachLine}`,
    ],
    "last-openings": [
      `${hi}it's ${salon} — ${tech} leaves soon and these are her last openings before the trip. ${choiceLast} If neither fits, reply anyway and we will hold her first week back for you.${coverLine} — ${salon}${reachLine}`,
      `${hi}${salon} here, last call before ${tech} goes away: a couple of chairs are still open for your ${svc}. ${choiceLast} Miss these and her first week back fills with regulars first — reply and you are on that list.${coverLine}${reachLine}`,
      `${hi}from ${tech} at ${salon}: before she heads out, she wanted her regulars to get the last chairs, not strangers. ${choiceLast} And if this week is impossible, her first week back is yours to claim in the same reply.${coverLine}${reachLine}`,
    ],
    "shes-back": [
      `${hi}good news from ${salon}: ${tech} is back, and her regulars get first pick of her book this week. ${choiceBack} We missed you — come tell her everything.${reachLine}`,
      `${hi}${salon} here — ${tech} is back in her chair. If you waited for her, thank you; if you saw someone else while she was away, no hard feelings at all. ${choiceBack} Your ${svc} is right where you left it.${reachLine}`,
      `${hi}it's ${salon}: ${tech} is back and asking about her regulars. ${choiceBack} Book once and we will set your next visit before you leave, so your rhythm is back on track.${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
