/**
 * Free "nurse-friendly / healthcare nails" text generator (public funnel).
 * Research 30/12/2026: web guides updated this month are full of
 * nurse-nail advice because the rules are real and confusing —
 * national guidance says short natural nails not past the
 * fingertip, many clinical areas ban polish and enhancements
 * entirely for infection control, and each facility's policy has
 * the final say. Salons near hospitals already publish
 * nurse-friendly menus and Sunday/shift-friendly hours. The
 * money is the segment, not one set: healthcare workers run on
 * shifts, so their days off land on quiet weekday chairs; short
 * natural maintenance repeats every two to three weeks; color
 * often lives on toes when hands are restricted; and PTO color
 * needs a back-to-work reset before the next stretch. Distinct
 * from job_interview (a career moment) and standing_appointment
 * (an existing regular): here the trigger is a work rule plus a
 * shift schedule. Policy first by construction: never claim a
 * set is compliant, never pitch extensions or enhancements for
 * direct patient care, always invite her to bring her unit's
 * wording, and bare, well-kept nails are presented as a real
 * option. Consent first: only message a client who shared her
 * work or asked to hear from the salon — never scrape hospital
 * staff lists or profiles, never name her employer or unit.
 * Honest by construction: occasion, look, service, perk and
 * times are only the owner's own choices — blanks stay neutral,
 * templates never invent a date, price, slot or scarcity, never
 * offer a blanket or % discount (every discount dollar comes
 * out of the owner share while techs are paid on the original
 * service total), and never suggest a deposit, prepaid plan,
 * membership or gift card; she pays at the salon on the day.
 * Pure templates: no AI cost, no signup.
 */

export const HEALTHCARE_MOMENTS = [
  { value: "policy-first", label: "Nurse-friendly menu — short, neat, policy-first" },
  { value: "shift-rhythm", label: "Shift rhythm — a weekday chair between stretches" },
  { value: "pto-reset", label: "PTO color, then a back-to-work reset" },
] as const;

export type HealthcareMoment =
  (typeof HEALTHCARE_MOMENTS)[number]["value"];

export function isHealthcareMoment(
  value: string,
): value is HealthcareMoment {
  return HEALTHCARE_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface HealthcareInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen occasion, e.g. "your next stretch of shifts". Blank = neutral. */
  occasionPlan?: string;
  /** Owner-chosen look, e.g. "sheer pink, short and tidy". Blank = neutral. */
  lookPlan?: string;
  /** Owner-chosen service/menu. Blank = neutral. */
  servicePlan?: string;
  /** Owner-chosen low-cost perk. Blank = none offered. */
  perkPlan?: string;
  /** Owner-chosen two real openings. Blank = reply with a day. */
  timesPlan?: string;
  contact?: string;
  moment: HealthcareMoment;
  seed?: number;
}

/** Three copy-ready healthcare-nail texts matched to the moment. */
export function buildHealthcareTexts(
  input: HealthcareInput,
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
  const occasion = occasionPlan || "your next stretch of shifts";
  const look = lookPlan || "short, neat and natural";
  const service = servicePlan || "a natural-nail manicure";
  const perkLine = perkPlan ? ` A little thank-you from us: ${perkPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and the chair is yours.`
    : " Reply with a day that works and we will hold a chair for you.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<HealthcareMoment, string[]> = {
    "policy-first": [
      `${hi}work in healthcare? ${salon} keeps a nurse-friendly chair: ${service}, ${look}, nothing raised to catch on gloves. Your workplace policy always comes first — bring the wording and we will build the set around it, bare and well-kept included.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}before ${occasion}, let ${salon} tidy your hands the policy-first way: short shape, clean cuticles, ${look} finish only if your unit allows polish. No guessing — tell us your rules and we follow them.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Healthcare hands work hard. ${salon} offers ${service} made for long shifts — ${look}, smooth edges, gentle on skin dried out by washing and sanitizer. Check your facility policy first; we are happy to match it exactly.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "shift-rhythm": [
      `${hi}days off landing midweek? That is exactly when ${salon} has quiet chairs. Book ${service} between stretches — ${look}, in and out calmly, then the same rhythm on your usual cycle so it is one less thing to plan.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}after ${occasion}, you have earned an hour where someone takes care of your hands. ${salon} does ${service}, ${look} and glove-friendly, timed on a weekday that fits your schedule — move or skip by reply, no pressure.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Shift schedule, salon rhythm: ${salon} can keep your set ${look} on a standing weekday chair that follows your rotation. Short, neat, policy-first — and if color is restricted on hands, toes can still have their moment.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "pto-reset": [
      `${hi}PTO coming up? Enjoy the color while you are off — then book the back-to-work reset at ${salon} before ${occasion}: gentle removal, short tidy shape, ${look} finish that matches your policy. Two chairs, one plan.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}off-duty nails, on-duty reset. ${salon} can do ${service} for your days off, then a calm soak-off and tidy before you are back — no peeling it off at home, no last-minute scramble.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Planning time off before ${occasion}? ${salon} will help you enjoy it and land softly: color for the break, then a policy-first reset — ${look}, smooth edges, ready for gloves again.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
