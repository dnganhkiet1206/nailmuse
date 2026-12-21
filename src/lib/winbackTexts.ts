/**
 * Free win-back text generator (public funnel tool).
 * The quietest money leak in a nail salon is the client who drifts past her
 * usual 2–3 week cycle and never hears from you again. The fix is timing,
 * not discounts: a light reminder just past her cycle, a warm check-in when
 * she has drifted, and a no-pressure re-introduction when she has been gone
 * for months — always with two real times, never a blanket offer, and only
 * to clients who opted in. Pure templates: no AI cost, no signup.
 */

export const WINBACK_SEGMENTS = [
  { value: "just-past-cycle", label: "Just past her cycle (3–4 weeks)" },
  { value: "drifted", label: "Drifted away (6–8 weeks)" },
  { value: "long-gone", label: "Gone for months (3+ months)" },
] as const;

export type WinbackSegment = (typeof WINBACK_SEGMENTS)[number]["value"];

export function isWinbackSegment(value: string): value is WinbackSegment {
  return WINBACK_SEGMENTS.some((segment) => segment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface WinbackTextInput {
  salon: string;
  service: string;
  /** Optional first name — a named text reads like a person, not a blast. */
  clientName?: string;
  /** Two real openings, e.g. "Tue 10am" — specificity is the point. */
  timeA: string;
  timeB: string;
  bookingLink?: string;
  segment: WinbackSegment;
  seed?: number;
}

/** Three copy-ready win-back texts matched to how long she has been away. */
export function buildWinbackTexts(input: WinbackTextInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const service = clean(input.service, 60) || "gel manicure";
  const name = clean(input.clientName ?? "", 30);
  const timeA = clean(input.timeA, 40);
  const timeB = clean(input.timeB, 40);
  const link = clean(input.bookingLink ?? "", 200);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = name ? `Hi ${name}!` : "Hi!";
  const times =
    timeA && timeB
      ? `${timeA} or ${timeB}`
      : timeA || timeB || "a quiet weekday morning";
  const book = link ? ` Book here: ${link}` : " Reply and I'll hold it for you.";

  const banks: Record<WinbackSegment, string[]> = {
    "just-past-cycle": [
      `${hi} ${salon} here 💅 You're due for your next ${service} soon — I have ${times} open this week. Want me to hold one?${book}`,
      `${hi} Quick hello from ${salon}: your ${service} cycle is coming up, and ${times} are still open. Pick whichever suits your week and it's yours.`,
      `${hi} ${salon} here. Before the weekend rush takes the good spots: ${times} are open for your next ${service}. Just reply with the one you like.${book}`,
    ],
    drifted: [
      `${hi} It's ${salon} — we've been thinking of you and hope you're doing well. If a fresh ${service} sounds good, I have ${times} open. No pressure at all.${book}`,
      `${hi} Hello from ${salon}! It's been a little while since your last ${service}. Whenever you're ready, ${times} are open and we'd love to see you.`,
      `${hi} ${salon} here 💅 Life gets busy — just leaving this here in case a ${service} would brighten your week. I can hold ${times} for you.${book}`,
    ],
    "long-gone": [
      `${hi} It's ${salon} — it's been a while, and we wanted to say hello properly. If you're ever in the mood for a ${service}, ${times} are open and you'd be so welcome.${book}`,
      `${hi} Hello from ${salon}! No agenda, just missing a familiar face. If a ${service} ever sounds good again, I have ${times} open — come as you are.`,
      `${hi} ${salon} here. A lot can change in a few months, so consider this a fresh hello: we'd love to do your next ${service}. ${times} are open if you'd like one.${book}`,
    ],
  };

  const bank = banks[input.segment];
  return [0, 1, 2].map(
    (i) => `${bank[(seed + i) % bank.length]} Reply STOP to opt out.`,
  );
}
