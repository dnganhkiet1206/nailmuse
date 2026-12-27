/**
 * Free "tech call-out rescue" generator (public funnel).
 * Research 27/12/2026: every owner knows the morning — a tech
 * calls out before opening and a full book (often 6–10 clients)
 * has her name on it. The day is saved or lost in the first
 * message: never contact a client until you can offer a real
 * alternative in the same text, give exactly two real choices
 * (another tech today, or her usual tech's next opening),
 * reply 1 or 2, apologize once, never share why the tech is
 * out, and never move anyone without their reply — a surprise
 * tech at the chair loses the client twice (Curivanta stylist
 * call-out guide; Pronto/AI Setup For reschedule guides,
 * Dec 2026). No-reply clients get one call before their time;
 * cancelled ones get one next-morning text with first pick,
 * then stop. Honest by construction: service, original time,
 * both options and any perk are only the owner's own choices —
 * blanks stay neutral, templates never invent a time, tech,
 * reason or price, and never suggest a deposit, prepayment,
 * membership or gift card.
 * Pure templates: no AI cost, no signup.
 */

export const TECH_CALLOUT_MOMENTS = [
  { value: "today-choice", label: "Tech out today — two real choices" },
  { value: "same-time-cover", label: "Another tech, same time" },
  { value: "no-reply", label: "No reply — one gentle follow-up" },
] as const;

export type TechCallOutMoment = (typeof TECH_CALLOUT_MOMENTS)[number]["value"];

export function isTechCallOutMoment(value: string): value is TechCallOutMoment {
  return TECH_CALLOUT_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface TechCallOutInput {
  salon: string;
  clientName?: string;
  /** Her usual tech's first name. Blank = "your tech". */
  usualTech?: string;
  /** Cover tech's first name. Blank = "another tech". */
  coverTech?: string;
  service?: string;
  /** Original appointment, e.g. "today 2pm". Blank = neutral. */
  appointment?: string;
  /** Option 1: cover tech today, e.g. "today 3pm". */
  timeA?: string;
  /** Option 2: usual tech's next opening, e.g. "Thu 2pm". */
  timeB?: string;
  /** Owner-chosen thank-you perk. Blank = no perk. */
  perk?: string;
  contact?: string;
  moment: TechCallOutMoment;
  seed?: number;
}

/** Three copy-ready call-out rescue texts matched to the moment. */
export function buildTechCallOutTexts(input: TechCallOutInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const usualTech = clean(input.usualTech ?? "", 40);
  const coverTech = clean(input.coverTech ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const appointment = clean(input.appointment ?? "", 60);
  const timeA = clean(input.timeA ?? "", 60);
  const timeB = clean(input.timeB ?? "", 60);
  const perk = clean(input.perk ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const usual = usualTech || "your tech";
  const cover = coverTech || "another tech on our team";
  const apptLine = appointment
    ? `your ${service ? `${service} ` : ""}appointment ${appointment}`
    : `your ${service ? `${service} ` : ""}appointment`;
  const opt1 = timeA
    ? `1) ${cover} today at ${timeA.replace(/^today\s+/i, "")}`
    : `1) ${cover} later today`;
  const opt2 = timeB
    ? `2) ${usual} at ${timeB}`
    : `2) ${usual}'s next opening`;
  const perkLine = perk ? ` And thank you for rolling with us — ${perk}.` : "";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<TechCallOutMoment, string[]> = {
    "today-choice": [
      `${hi}this is ${salon}. I'm sorry for the short notice — ${usual} can't be in today, so ${apptLine} needs to move. Two real options, your pick: ${opt1}, or ${opt2}. Reply 1 or 2 and it's booked — we won't move anything until you choose.${perkLine} — ${salon}${reachLine}`,
      `${hi}${salon} here, with an apology and a plan: ${usual} is unexpectedly out today, so we can't keep ${apptLine} as booked. I can offer ${opt1}, or ${opt2}. Just reply 1 or 2 — whichever suits you best keeps your chair with us.${perkLine}${reachLine}`,
      `${hi}it's ${salon}. ${usual} can't make it in today and I didn't want you finding out at the door. For ${apptLine}, would you like ${opt1}, or ${opt2}? Reply 1 or 2 and I'll confirm right away.${perkLine}${reachLine}`,
    ],
    "same-time-cover": [
      `${hi}this is ${salon}. ${usual} can't be in today, but good news: ${cover} can take ${apptLine} at the same time, same ${service || "service"}, so your day doesn't change at all. Want me to keep it with ${cover}, or would you rather wait for ${usual}${timeB ? ` at ${timeB}` : "'s next opening"}? Reply COVER or WAIT and I'll set it up.${perkLine} — ${salon}${reachLine}`,
      `${hi}${salon} here. A change on our side: ${usual} is out today. ${cover} does beautiful ${service || "work"} and is free for ${apptLine} — same time, no reshuffling your day. Reply COVER to keep your time, or WAIT and I'll book you with ${usual}${timeB ? ` at ${timeB}` : " next"} instead. Your call, nothing moves without your reply.${perkLine}${reachLine}`,
      `${hi}it's ${salon} — quick heads-up before you head over. ${usual} can't be in today, so ${cover} can step in for ${apptLine} at exactly the same time you booked. Keep it simple with COVER, or reply WAIT for ${usual}${timeB ? ` at ${timeB}` : "'s next opening"}. Either way you're taken care of.${perkLine}${reachLine}`,
    ],
    "no-reply": [
      `${hi}this is ${salon}, following up once on ${apptLine} — ${usual} couldn't be in, and I don't want you to lose your spot in the shuffle. You get first pick: ${opt1}, or ${opt2}. Reply 1 or 2, or tell me a time that suits you and I'll make it work.${perkLine} — ${salon}${reachLine}`,
      `${hi}${salon} here — just making sure my earlier text reached you about ${apptLine}. No pressure at all: ${opt1}, or ${opt2}. One reply and you're rebooked, and then I'll leave your inbox in peace.${perkLine}${reachLine}`,
      `${hi}it's ${salon}. Sorry again that ${apptLine} had to move on our side. You get first pick before those chairs go to anyone else: ${opt1}, or ${opt2}. Reply 1 or 2 whenever you're ready.${perkLine}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
