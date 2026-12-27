/**
 * Free "no-show rescue" generator (public funnel).
 * Research 27/12/2026: most salons quietly accept a 10–15%
 * no-show rate (Stylera salon playbook, Jul 2026; SimplyBook
 * benchmarks put salons at 15–25% unmanaged), and at a $65
 * average ticket three no-shows a week is roughly $10,000 a
 * year from one chair (Fiyr nail-salon guide, Oct 2026). The
 * recovery lever most owners skip: follow up the same day —
 * about 30–40% of one-time no-shows rebook when the salon
 * reaches out warmly instead of silently writing them off
 * (Stylera). The text that works checks she is okay first,
 * never guilts or lectures, and makes rebooking one reply with
 * two real times. A repeat no-show gets a kind boundary, not a
 * penalty: the next chair is confirmed by reply the day
 * before, or released to the waitlist. Honest by construction:
 * service and both times are only the owner's own choices —
 * blanks stay neutral, templates never invent a time or price,
 * and never suggest a no-show fee, deposit, prepayment,
 * membership or gift card.
 * Pure templates: no AI cost, no signup.
 */

export const NO_SHOW_MOMENTS = [
  { value: "same-day", label: "She missed today — check in, two choices" },
  { value: "next-morning", label: "No reply — one gentle follow-up" },
  { value: "second-time", label: "Second no-show — kind boundary" },
] as const;

export type NoShowMoment = (typeof NO_SHOW_MOMENTS)[number]["value"];

export function isNoShowMoment(value: string): value is NoShowMoment {
  return NO_SHOW_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface NoShowInput {
  salon: string;
  clientName?: string;
  service?: string;
  /** The appointment she missed, e.g. "today 2pm". Blank = neutral. */
  appointment?: string;
  /** First real rebook time, e.g. "Thu 2pm". Blank = neutral. */
  timeA?: string;
  /** Second real rebook time, e.g. "Fri 10am". Blank = neutral. */
  timeB?: string;
  contact?: string;
  moment: NoShowMoment;
  seed?: number;
}

/** Three copy-ready no-show rescue texts matched to the moment. */
export function buildNoShowTexts(input: NoShowInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const appointment = clean(input.appointment ?? "", 60);
  const timeA = clean(input.timeA ?? "", 60);
  const timeB = clean(input.timeB ?? "", 60);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const svc = service || "appointment";
  const missedLine = appointment
    ? `your ${service ? `${service} ` : ""}appointment ${appointment}`
    : `your ${service ? `${service} ` : ""}appointment`;
  const opt1 = timeA ? `1) ${timeA}` : "1) a weekday time that suits you";
  const opt2 = timeB ? `2) ${timeB}` : "2) a weekend time that suits you";
  const choices =
    timeA || timeB
      ? `Two easy options for your ${svc}: ${opt1}, or ${opt2}. Reply 1 or 2 and the chair is yours.`
      : `Reply with a day that suits you and we will hold a chair for your ${svc}.`;
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<NoShowMoment, string[]> = {
    "same-day": [
      `${hi}this is ${salon} — we missed you for ${missedLine} and just wanted to check you are okay. Life happens, no stress at all from us. ${choices} We would love to see you. — ${salon}${reachLine}`,
      `${hi}${salon} here. We held your chair for ${missedLine} and hope everything is alright on your end. Whenever you are ready, we can simply move it: ${choices} No apology needed, truly.${reachLine}`,
      `${hi}it's ${salon}, checking in after ${missedLine}. Hope you are doing okay — these things happen. Your ${svc} is still easy to rebook: ${choices} Just reply and we will set it up.${reachLine}`,
    ],
    "next-morning": [
      `${hi}this is ${salon} with one last gentle note after ${missedLine}. If a new time would help, ${choices.charAt(0).toLowerCase()}${choices.slice(1)} And if now is not the right season, no hard feelings — we are here when you are ready. — ${salon}${reachLine}`,
      `${hi}${salon} here, closing the loop kindly. We would still love to do your ${svc}: ${choices} One reply is all it takes, and we will not keep messaging after this.${reachLine}`,
      `${hi}it's ${salon}. No reply needed if life is busy — but if you still want your ${svc}, ${choices.charAt(0).toLowerCase()}${choices.slice(1)} Either way, take care, and our door stays open.${reachLine}`,
    ],
    "second-time": [
      `${hi}this is ${salon} — we missed you again for ${missedLine}, and we hope you are okay. We would still love to see you, so here is how we can make it work for both of us: ${choices} For that visit, we will text the day before and hold the chair once you reply to confirm. — ${salon}${reachLine}`,
      `${hi}${salon} here. Because your tech's chair sits empty when a visit is missed, your next booking will be confirmed by reply the day before — no reply, and we will offer the chair to our waitlist so nobody loses out. Ready when you are: ${choices}${reachLine}`,
      `${hi}it's ${salon}, with warmth and one small change. We have missed you twice now, so next time we will check in the day before and keep your chair once you confirm by reply. ${choices} We would genuinely love to have you back.${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
