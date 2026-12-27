/**
 * Free "late-arrival rescue" generator (public funnel).
 * Research 27/12/2026: a late client forces a bad choice —
 * shorten her service, push every later chair back, or turn her
 * away — and the cascade is where the money leaks (one arrival
 * 10 minutes late stacks into 30–40 minutes by the fourth or
 * fifth appointment; scheduling disruptions are the top wait
 * complaint). Published salon policies converge on the same
 * shape: a 10–15 minute grace period (Booksy calls 10 minutes
 * the busy-nail-salon standard, Square templates use 15), then
 * a shorter/simpler service or a new time, and the policy only
 * works if clients see it BEFORE they are late — in the
 * confirmation and the reminder, phrased warmly, with an easy
 * "text us if you're running behind" (Lumidara late-policy
 * guide; Tapenda grace-period guide; Element Nail Bar / The
 * Paint Nail / WKY published policies, Dec 2026). In the moment:
 * greet warmly first, state the plan not the problem, never
 * lecture. Honest by construction: grace period, service,
 * simpler version and any new time are only the owner's own
 * choices — blanks stay neutral, templates never invent a
 * number, time or price, and never suggest a late fee, deposit,
 * prepayment, membership or gift card.
 * Pure templates: no AI cost, no signup.
 */

export const LATE_ARRIVAL_MOMENTS = [
  { value: "policy-line", label: "Policy line for confirmation & reminder" },
  { value: "running-late", label: "She's running late — two choices" },
  { value: "chair-plan", label: "At the chair — warm plan, no lecture" },
] as const;

export type LateArrivalMoment = (typeof LATE_ARRIVAL_MOMENTS)[number]["value"];

export function isLateArrivalMoment(value: string): value is LateArrivalMoment {
  return LATE_ARRIVAL_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface LateArrivalInput {
  salon: string;
  clientName?: string;
  service?: string;
  /** Grace period the owner chose, e.g. "10 minutes". Blank = no number. */
  grace?: string;
  /** Her booked time, e.g. "today 2pm". Blank = neutral. */
  appointment?: string;
  /** Simpler version that fits, e.g. "a clean one-color set". Blank = neutral. */
  simpler?: string;
  /** A real new time if today can't fit, e.g. "Thu 2pm". Blank = neutral. */
  newTime?: string;
  contact?: string;
  moment: LateArrivalMoment;
  seed?: number;
}

/** Three copy-ready late-arrival texts matched to the moment. */
export function buildLateArrivalTexts(input: LateArrivalInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const grace = clean(input.grace ?? "", 40);
  const appointment = clean(input.appointment ?? "", 60);
  const simpler = clean(input.simpler ?? "", 100);
  const newTime = clean(input.newTime ?? "", 60);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const svc = service || "appointment";
  const apptLine = appointment
    ? `your ${service ? `${service} ` : ""}appointment ${appointment}`
    : `your ${service ? `${service} ` : ""}appointment`;
  const graceLine = grace
    ? `We hold your chair for ${grace} past your time`
    : "We hold your chair a little past your time";
  const lateLine = grace
    ? `more than ${grace} late`
    : "running well behind";
  const simplerLine = simpler || "a simpler version of your set";
  const opt1 = `1) come on in and we'll do ${simplerLine} today`;
  const opt2 = newTime
    ? `2) move to ${newTime} for the full ${svc}`
    : `2) pick a new time for the full ${svc}`;
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<LateArrivalMoment, string[]> = {
    "policy-line": [
      `${hi}this is ${salon} — your chair is held just for you. ${graceLine}, so if you're ${lateLine} we may need to shorten your service or find you a new time, so the next client isn't kept waiting. Running behind? Just text us here and we'll make a plan together. — ${salon}${reachLine}`,
      `${hi}${salon} here, with one kind heads-up before your visit: please arrive a few minutes early to pick your color. ${graceLine}; after that we may simplify your service or rebook you, because your tech's next client is counting on her time too. If you're running late, a quick text helps more than rushing — drive safe.${reachLine}`,
      `${hi}it's ${salon}. We can't wait to see you for ${apptLine}. A small note so there are no surprises: ${graceLine.toLowerCase()}, and arrivals ${lateLine} may get a shorter service or a new time. Text us if you're running behind and we'll do our best to keep your chair.${reachLine}`,
    ],
    "running-late": [
      `${hi}this is ${salon} — no stress, just checking on ${apptLine}. Drive safe, please don't rush. Two easy options, your pick: ${opt1}, or ${opt2}. Reply 1 or 2 and we'll set it up so your tech's next client stays on time too. — ${salon}${reachLine}`,
      `${hi}${salon} here. We know traffic happens — thank you for letting us know. For ${apptLine}, would you like ${opt1}, or ${opt2}? Reply 1 or 2, whichever suits you best. Either way you're taken care of, no lecture from us — drive safe.${reachLine}`,
      `${hi}it's ${salon}, saving your chair as long as we can. If you're ${lateLine}, we can't fit the full ${svc} without keeping the next client waiting — so your choice: ${opt1}, or ${opt2}. Just reply 1 or 2 and drive safe.${reachLine}`,
    ],
    "chair-plan": [
      `${hi}welcome in — we're so glad you made it to ${salon}. Here's our plan so you still leave happy: today we'll do ${simplerLine}, and we'll book your next visit before you leave so you get the full ${svc} with time to enjoy it. Sound good?${reachLine}`,
      `${hi}come on in and take a breath — no lecture, just a plan. With the time we have today, ${simplerLine} will look beautiful and keep the next client on schedule. Want me to hold ${newTime || "a new time"} instead for the full ${svc}? Your call, either way we're happy you're here. — ${salon}${reachLine}`,
      `${hi}we're glad you're here at ${salon}. Today let's keep it simple and gorgeous with ${simplerLine}; next time we'll start right on time and do the full ${svc} exactly as you pictured it. I'll book that chair for you before you head out.${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
