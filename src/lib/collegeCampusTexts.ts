/**
 * Free "college campus" text generator (public funnel).
 * Research 31/12/2026: January is the salon slow season (guides
 * updated this month: fill specific weekday chairs, no blanket
 * discount), and social this week is full of January sorority
 * primary recruitment (e.g. Jan 28–31) as students return to
 * campus for the spring semester. Money: one returning student is
 * not one set — a fresh set before classes or recruitment week,
 * roommates and friends seated side by side in one row, then a
 * between-classes weekday rhythm that repeats all semester at
 * full price, plus formals and photo days. Distinct from
 * back_to_school (K-12 August), competition_team (cheer/dance
 * season) and prom (one school night): here the trigger is the
 * semester itself. Honest by construction: occasion, look,
 * service, perk and times are only the owner's own choices —
 * blanks stay neutral, templates never invent a date, price,
 * slot or scarcity, never offer a blanket or % discount (every
 * discount dollar comes out of the owner share while techs are
 * paid on the original service total), and never suggest a
 * deposit, prepaid semester plan, membership or gift card; she
 * pays at the salon on the day. Respect first: never promise a
 * recruitment, grade or social outcome, never mention alcohol,
 * never assume her age, budget or who pays, never promise to
 * treat a nail or skin condition. Consent first: only message a
 * client who shared her plans or asked to hear from the salon,
 * or invite through a regular who asked to bring her friends —
 * never scrape dorm, sorority, class or campus lists. Pure
 * templates: no AI cost, no signup.
 */

export const COLLEGE_CAMPUS_MOMENTS = [
  { value: "back-to-campus", label: "Back to campus — fresh set before classes" },
  { value: "roommates-row", label: "Roommates & friends — one row side by side" },
  { value: "semester-rhythm", label: "Semester rhythm — a weekday chair between classes" },
] as const;

export type CollegeCampusMoment = (typeof COLLEGE_CAMPUS_MOMENTS)[number]["value"];

export function isCollegeCampusMoment(value: string): value is CollegeCampusMoment {
  return COLLEGE_CAMPUS_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface CollegeCampusInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen occasion, e.g. "recruitment week". Blank = neutral. */
  occasionPlan?: string;
  /** Owner-chosen look, e.g. "clean almond, soft pink". Blank = neutral. */
  lookPlan?: string;
  /** Owner-chosen service/menu. Blank = neutral. */
  servicePlan?: string;
  /** Owner-chosen low-cost perk. Blank = none offered. */
  perkPlan?: string;
  /** Owner-chosen two real openings. Blank = reply with a day. */
  timesPlan?: string;
  contact?: string;
  moment: CollegeCampusMoment;
  seed?: number;
}

/** Three copy-ready college campus texts matched to the moment. */
export function buildCollegeCampusTexts(input: CollegeCampusInput): string[] {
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
  const occasion = occasionPlan || "the new semester";
  const look = lookPlan || "clean, polished and easy to keep";
  const service = servicePlan || "a fresh gel manicure";
  const perkLine = perkPlan ? ` A little welcome-back from us: ${perkPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and the chair is yours.`
    : " Reply with a day that works and we will hold a chair for you.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<CollegeCampusMoment, string[]> = {
    "back-to-campus": [
      `${hi}welcome back to campus. Start ${occasion} with ${service} at ${salon} — ${look}, fresh for the first week back.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}back in town for ${occasion}? Sit with us at ${salon} for ${service}, ${look}. One calm hour before the semester gets busy.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `New semester, fresh set: ${service} at ${salon}, ${look}. Book before classes fill your week and start the term feeling put together.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "roommates-row": [
      `${hi}bring your roommates and sit side by side at ${salon} for ${service}, ${look} — one row, everyone fresh for ${occasion}.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}for ${occasion}, ${salon} can seat you and your friends side by side for ${service}, ${look}. Pick a day together and we will hold the row.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `A whole row of fresh sets: you and your favorite people at ${salon} for ${service}, ${look}. The easiest plan you will make all semester.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "semester-rhythm": [
      `${hi}make it a rhythm this semester: ${service} at ${salon}, ${look}, in a weekday chair between classes — and we will set the next chair before you leave.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}for ${occasion}, let ${salon} keep your nails simple: ${service}, ${look}, every few weeks at a regular time that fits your class schedule.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Same chair, easy rhythm all semester: ${service} at ${salon}, ${look}. Tell us what your weeks look like and we will find a weekday time that works.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
