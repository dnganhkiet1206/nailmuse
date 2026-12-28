/**
 * Free "tech departure rescue" generator (public funnel).
 * Research 28/12/2026: when a tech quits for good, her regulars
 * often follow her — she was the only one who remembered their
 * color, shape and rhythm (Benadep, the direct competitor,
 * published exactly this playbook 26/12/2026: reach her clients
 * in the first 48 hours before they go looking for her, booked
 * clients first, introduce one other tech by name, offer the
 * same usual set; salon departure guides 12/2026: brief, warm
 * and honest, never criticise or hide it, a named colleague
 * with her notes, never share why she left or where she went).
 * Clients say they would follow a favorite tech, yet only a
 * share actually move — the ones the salon reaches first, with
 * their notes already in hand, are the ones who stay. Distinct
 * from tech vacation (she comes back) and tech call-out (out
 * today): she has moved on, and the book must stay. Honest by
 * construction: the new tech, her fit and the saved-notes claim
 * are only the owner's own choices — blanks stay neutral,
 * templates never invent a name, a reason, a destination or a
 * price, and never suggest a deposit, prepayment, membership
 * or gift card. Pure templates: no AI cost, no signup.
 */

export const TECH_DEPARTURE_MOMENTS = [
  { value: "booked-soon", label: "Booked soon — keep her chair" },
  { value: "regulars", label: "Her regulars — first 48 hours" },
  { value: "went-quiet", label: "Went quiet — door still open" },
] as const;

export type TechDepartureMoment =
  (typeof TECH_DEPARTURE_MOMENTS)[number]["value"];

export function isTechDepartureMoment(
  value: string,
): value is TechDepartureMoment {
  return TECH_DEPARTURE_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface TechDepartureInput {
  salon: string;
  clientName?: string;
  /** The tech who moved on. Blank = neutral "your tech". */
  techName?: string;
  /** The tech taking over her regulars. Blank = no name invented. */
  newTechName?: string;
  service?: string;
  /** Two real times, e.g. "Thu 2pm or Sat 11am". Blank = neutral. */
  times?: string;
  /** Owner-chosen saved-notes phrase. Blank = no notes claimed. */
  notesPlan?: string;
  /** Owner-chosen fit phrase for the new tech. Blank = none claimed. */
  fitPlan?: string;
  contact?: string;
  moment: TechDepartureMoment;
  seed?: number;
}

/** Three copy-ready tech-departure texts matched to the moment. */
export function buildTechDepartureTexts(input: TechDepartureInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const techName = clean(input.techName ?? "", 40);
  const newTechName = clean(input.newTechName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const times = clean(input.times ?? "", 80);
  const notesPlan = clean(input.notesPlan ?? "", 140);
  const fitPlan = clean(input.fitPlan ?? "", 140);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const tech = techName || "your tech";
  const Tech = tech.charAt(0).toUpperCase() + tech.slice(1);
  const svc = service || "appointment";
  const pair = times.split(/\s+or\s+/i).map((t) => t.trim()).filter(Boolean);
  const notesLine = notesPlan
    ? ` ${notesPlan.charAt(0).toUpperCase()}${notesPlan.slice(1)}.`
    : "";
  const fitLine = fitPlan
    ? ` ${fitPlan.charAt(0).toUpperCase()}${fitPlan.slice(1)}.`
    : "";
  const newTech = newTechName || "one of our team";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const choiceKeep =
    pair.length >= 2
      ? `Reply 1 to keep ${pair[0]} with ${newTech}, or 2 for ${pair[1]} instead — your chair is safe either way.`
      : `Reply 1 to keep your time with ${newTech}, or 2 and we will find a time that suits you better.`;
  const choiceMeet =
    pair.length >= 2
      ? `Reply 1 for ${pair[0]}, or 2 for ${pair[1]}, and ${newTech} will take care of your ${svc}.`
      : `Reply with a day that suits you and ${newTech} will take care of your ${svc}.`;
  const choiceQuiet =
    pair.length >= 2
      ? `Reply 1 for ${pair[0]}, or 2 for ${pair[1]}, and we will hold your chair.`
      : `Reply with a day that suits you and we will hold your chair.`;

  const banks: Record<TechDepartureMoment, string[]> = {
    "booked-soon": [
      `${hi}it's ${salon} with an honest heads-up: ${tech} has moved on, and we did not want you to hear it at the door. Your ${svc} is still yours — ${newTech} will look after you.${notesLine}${fitLine} ${choiceKeep} — ${salon}${reachLine}`,
      `${hi}${salon} here. ${Tech} is no longer with us, and we wish her well. Nothing about your visit needs to change: ${newTech} has your chair.${notesLine}${fitLine} ${choiceKeep}${reachLine}`,
      `${hi}quick note from ${salon}: ${tech} has moved on, so ${newTech} will be taking care of your ${svc}.${notesLine}${fitLine} ${choiceKeep} Thank you for trusting us with your nails.${reachLine}`,
    ],
    regulars: [
      `${hi}it's ${salon}. We wanted you to hear it from us first: ${tech} has moved on, and we wish her well. We would love to keep looking after you — meet ${newTech}.${notesLine}${fitLine} ${choiceMeet} — ${salon}${reachLine}`,
      `${hi}${salon} here, with news we would rather tell you ourselves: ${tech} is no longer with us. Her regulars matter to us, so ${newTech} is ready to look after you.${notesLine}${fitLine} ${choiceMeet}${reachLine}`,
      `${hi}from ${salon}: ${tech} has moved on, and before you wonder what happens to your ${svc} — nothing has to change. ${newTech.charAt(0).toUpperCase()}${newTech.slice(1)} will look after you.${notesLine}${fitLine} ${choiceMeet} No pressure, just a warm chair waiting.${reachLine}`,
    ],
    "went-quiet": [
      `${hi}it's ${salon}, thinking of you. Since ${tech} moved on we have missed seeing you, and your chair is still here whenever you are ready, and ${newTech} would love to look after you.${notesLine} ${choiceQuiet} And if you found your person elsewhere, we wish you well — the door stays open. — ${salon}${reachLine}`,
      `${hi}${salon} here. Since ${tech} moved on, no guilt and no sales pitch: we just wanted you to know ${newTech} would love to look after your ${svc}.${notesLine}${fitLine} ${choiceQuiet}${reachLine}`,
      `${hi}quick hello from ${salon}. Since ${tech} moved on, your usual ${svc} rhythm is easy to pick back up — ${newTech} has your chair.${notesLine} ${choiceQuiet} Come as you are; we will take it from there.${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
