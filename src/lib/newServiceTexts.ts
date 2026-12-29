/**
 * Free "new nail service launch" generator (public funnel).
 * Research 29/12/2026: owners add a higher-ticket service
 * (Gel-X, builder/structured gel, deluxe pedicure, nail art),
 * announce it once on Instagram and get a trickle — social
 * reaches a fraction of followers and a window sign only
 * reaches people already in the shop (ThatBusy, updated
 * ~11/2026). Launch guides (MenuHoster) agree on two to four
 * weeks of anticipation, updating the menu first, existing
 * clients as the warmest audience, a direct text/email to
 * the client list, and one follow-up. January is the slowest
 * stretch (KIM/PBA: Jan 2026 revenue -11.9% vs Dec for
 * commission salons), so a new higher-ticket service sold to
 * regulars raises the ticket without discounting — an intro
 * % discount comes entirely out of the owner's share while
 * techs are paid on the original service total (splits 5/5,
 * 6/4, 62/38), so a low-cost perk wins instead. Distinct
 * from the add-on chairside script (an upsell during a
 * visit) and new tech welcome (a person): a new menu item
 * that must fill its first weeks from the existing client
 * base. Honest by construction: the service, problem it
 * matches, launch timing and perk are only the owner's own
 * choices — blanks stay neutral, templates never invent a
 * benefit, price, day, time, credential or health claim,
 * and never suggest a deposit, prepayment, membership or
 * gift card. Pure templates: no AI cost, no signup.
 */

export const NEW_SERVICE_MOMENTS = [
  { value: "regulars-first", label: "Regulars first — before the public post" },
  { value: "problem-match", label: "Problem match — the client it fits" },
  { value: "openings-left", label: "Openings left — one gentle reminder" },
] as const;

export type NewServiceMoment = (typeof NEW_SERVICE_MOMENTS)[number]["value"];

export function isNewServiceMoment(value: string): value is NewServiceMoment {
  return NEW_SERVICE_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface NewServiceInput {
  salon: string;
  clientName?: string;
  /** Owner-chosen new service. Blank = "our newest service". */
  servicePlan?: string;
  /** Owner-chosen problem/benefit phrase. Blank = none claimed. */
  problemPlan?: string;
  /** Owner-chosen launch timing phrase. Blank = no date claimed. */
  launchPlan?: string;
  /** Owner-chosen low-cost launch perk. Blank = none. */
  perkPlan?: string;
  /** Two real openings for the new service. Blank = neutral. */
  times?: string;
  contact?: string;
  moment: NewServiceMoment;
  seed?: number;
}

/** Three copy-ready new-service launch texts matched to the moment. */
export function buildNewServiceTexts(input: NewServiceInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const servicePlan = clean(input.servicePlan ?? "", 100);
  const problemPlan = clean(input.problemPlan ?? "", 160);
  const launchPlan = clean(input.launchPlan ?? "", 140);
  const perkPlan = clean(input.perkPlan ?? "", 140);
  const times = clean(input.times ?? "", 80);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const svc = servicePlan || "our newest service";
  const pair = times.split(/\s+or\s+/i).map((t) => t.trim()).filter(Boolean);
  const sentence = (plan: string) =>
    plan ? ` ${plan.charAt(0).toUpperCase()}${plan.slice(1)}.` : "";
  const problemLine = sentence(problemPlan);
  const launchLine = sentence(launchPlan);
  const perkLine = perkPlan ? ` Your first ${svc} includes ${perkPlan}.` : "";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const choice =
    pair.length >= 2
      ? `Reply 1 for ${pair[0]}, or 2 for ${pair[1]}, and your ${svc} chair is held.`
      : `Reply with a day that suits you and we will hold your ${svc} chair.`;

  const banks: Record<NewServiceMoment, string[]> = {
    "regulars-first": [
      `${hi}it's ${salon} with news our regulars hear first: ${svc} is joining our menu, and we wanted you to know before we post it anywhere.${problemLine}${launchLine}${perkLine} ${choice} — ${salon}${reachLine}`,
      `${hi}${salon} here — something new is on the menu: ${svc}. Regulars get first pick of the first chairs, before the public announcement.${problemLine}${launchLine}${perkLine} ${choice}${reachLine}`,
      `${hi}quick note from ${salon}: we have added ${svc}, and our favorite regulars are hearing it first.${problemLine}${launchLine}${perkLine} ${choice} Thank you for being a regular.${reachLine}`,
    ],
    "problem-match": [
      `${hi}it's ${salon} — you came to mind the moment we added ${svc} to the menu.${problemLine}${launchLine}${perkLine} ${choice} — ${salon}${reachLine}`,
      `${hi}${salon} here. We thought of you first for this one: ${svc} is new on our menu, and regulars hear it before anyone else.${problemLine}${launchLine}${perkLine} ${choice}${reachLine}`,
      `${hi}small hello from ${salon}: ${svc} just joined the menu and the first chairs are open to regulars.${problemLine}${launchLine}${perkLine} ${choice} We would love the first weeks to be full of our favorite regulars.${reachLine}`,
    ],
    "openings-left": [
      `${hi}it's ${salon} with a gentle update: a few ${svc} chairs are still open, and regulars get them first.${problemLine}${launchLine}${perkLine} ${choice} — ${salon}${reachLine}`,
      `${hi}${salon} here — the first ${svc} chairs are filling and a few openings are left.${problemLine}${launchLine}${perkLine} ${choice}${reachLine}`,
      `${hi}quick note from ${salon}: if you have been meaning to try ${svc}, there is still room for you.${problemLine}${launchLine}${perkLine} ${choice} See you soon.${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
