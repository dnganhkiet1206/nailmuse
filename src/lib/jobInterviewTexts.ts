/**
 * Free "job interview / new job" text generator (public funnel).
 * Research 30/12/2026: January is peak job-search season (new
 * budgets, new-year resolutions), exactly when salon chairs sit
 * quiet after the holidays. Web guides and social are full of
 * interview-nail advice: short-to-medium, sheer nude or soft
 * pink, booked two to four days before so the set looks fresh
 * but settled, gel so it lasts through several rounds. The
 * money is the arc, not one set: interview week fills a weekday
 * chair at full price, a final round brings a refresh, and the
 * first week at the new job is the moment a one-off becomes a
 * standing rhythm on her usual cycle. Distinct from
 * standing_appointment (an existing regular's rhythm) and
 * january_prebook (December clients): here the trigger is a
 * career moment she told the salon about. Consent and privacy
 * first by construction: only message a client who shared her
 * news or asked to hear from the salon — job hunting is
 * private, never scrape job boards or profiles, never name an
 * employer, never assume why she is looking. Honest by
 * construction: occasion, look, service, perk and times are
 * only the owner's own choices — blanks stay neutral, templates
 * never invent a date, price, slot or scarcity, never promise
 * an interview outcome, never offer a blanket or % discount
 * (every discount dollar comes out of the owner share while
 * techs are paid on the original service total), and never
 * suggest a deposit, prepaid plan, membership or gift card;
 * she pays at the salon on the day. Pure templates: no AI
 * cost, no signup.
 */

export const JOB_INTERVIEW_MOMENTS = [
  { value: "interview-week", label: "Interview this week — book 2 days before" },
  { value: "final-round", label: "Final round — a refresh that lasts" },
  { value: "first-week", label: "Got the job — first week, then her rhythm" },
] as const;

export type JobInterviewMoment =
  (typeof JOB_INTERVIEW_MOMENTS)[number]["value"];

export function isJobInterviewMoment(
  value: string,
): value is JobInterviewMoment {
  return JOB_INTERVIEW_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface JobInterviewInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen occasion, e.g. "your interview this week". Blank = neutral. */
  occasionPlan?: string;
  /** Owner-chosen look, e.g. "sheer nude, short and polished". Blank = neutral. */
  lookPlan?: string;
  /** Owner-chosen service/menu. Blank = neutral. */
  servicePlan?: string;
  /** Owner-chosen low-cost perk. Blank = none offered. */
  perkPlan?: string;
  /** Owner-chosen two real openings. Blank = reply with a day. */
  timesPlan?: string;
  contact?: string;
  moment: JobInterviewMoment;
  seed?: number;
}

/** Three copy-ready job-interview texts matched to the moment. */
export function buildJobInterviewTexts(
  input: JobInterviewInput,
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
  const occasion = occasionPlan || "your interview";
  const look = lookPlan || "short, neat and polished";
  const service = servicePlan || "a clean, polished manicure";
  const perkLine = perkPlan ? ` A little encouragement from us: ${perkPlan}.` : "";
  const timesLine = timesPlan
    ? ` We have ${timesPlan} open — reply 1 or 2 and the chair is yours.`
    : " Reply with a day that works and we will hold a chair for you.";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<JobInterviewMoment, string[]> = {
    "interview-week": [
      `${hi}getting ready for ${occasion}? ${salon} does ${service} — ${look}, the kind of set that looks intentional in a handshake and on camera. Book it a day or two before so it looks fresh but settled.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}one less thing to think about before ${occasion}: a ${look} set at ${salon}. We keep it clean and professional, shape tidy, cuticles cared for, so your hands match the outfit you picked.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Planning ${occasion}? ${salon} can do ${service} timed a day or two ahead — ${look}, chip-free through the day, nothing that steals focus from what you have to say.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "final-round": [
      `${hi}another round coming up? A quick refresh at ${salon} keeps your set ${look} through ${occasion} — same clean look, fresh shine, no starting over.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}you have come this far — let ${salon} freshen your set before ${occasion}. ${service} in a ${look} finish lasts through back-to-back meetings, so you can focus on the conversation.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `Still in the running for ${occasion}? ${salon} will tidy the shape and refresh the color so your hands look as ready as you are — ${look}, done in one calm visit.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
    "first-week": [
      `${hi}congratulations on the new job! Before ${occasion}, ${salon} can do ${service} — ${look} for the first impressions, then we can keep your usual rhythm so it is one less thing to plan.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}new job, fresh start — celebrate with a set at ${salon}. A ${look} finish for ${occasion}, and if you like, the same chair on your usual cycle so work-ready nails just happen.${perkLine}${timesLine} — ${salon}${reachLine}`,
      `${hi}starting ${occasion}? ${salon} would love to be part of the routine: ${service}, ${look}, timed before day one — then a standing rhythm with easy move-or-skip by reply.${perkLine}${timesLine} — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
