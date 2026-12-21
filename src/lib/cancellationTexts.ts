/**
 * Free cancellation / waitlist text generator (public funnel tool).
 * A cancelled chair is money evaporating by the hour. The salons that fill
 * it don't blast their whole list — they keep a short waitlist and text a
 * few regulars first with one specific opening and a reply deadline, so
 * they never get more yeses than chairs. Three moments matter: the slot
 * just opened, the waitlist heads-up before a busy week, and the gentle
 * last-call when the chair is still empty. Pure templates: no AI cost.
 */

export const CANCELLATION_MOMENTS = [
  { value: "just-opened", label: "A slot just opened" },
  { value: "waitlist-heads-up", label: "Waitlist heads-up" },
  { value: "last-call", label: "Last call, still empty" },
] as const;

export type CancellationMoment = (typeof CANCELLATION_MOMENTS)[number]["value"];

export function isCancellationMoment(
  value: string,
): value is CancellationMoment {
  return CANCELLATION_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface CancellationTextInput {
  salon: string;
  service: string;
  /** The one opening, e.g. "today 3pm" — specificity fills chairs. */
  slot: string;
  /** Optional first name — waitlist texts go to people, not lists. */
  clientName?: string;
  bookingLink?: string;
  moment: CancellationMoment;
  seed?: number;
}

/** Three copy-ready texts to fill one cancelled chair from the waitlist. */
export function buildCancellationTexts(
  input: CancellationTextInput,
): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const service = clean(input.service, 60) || "gel manicure";
  const slot = clean(input.slot, 40) || "today";
  const name = clean(input.clientName ?? "", 30);
  const link = clean(input.bookingLink ?? "", 200);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = name ? `Hi ${name}!` : "Hi!";
  const book = link ? ` Book here: ${link}` : " Reply YES and it's yours.";

  const banks: Record<CancellationMoment, string[]> = {
    "just-opened": [
      `${hi} ${salon} here 💅 Good news — a ${service} chair just opened ${slot}, and you're first on our waitlist. Want it?${book}`,
      `${hi} Quick one from ${salon}: a cancellation just freed up ${slot} for a ${service}. First reply gets it, and I thought of you first.`,
      `${hi} ${salon} here. Someone had to cancel, so ${slot} is open for a ${service}. If that timing works, reply and I'll hold it under your name.${book}`,
    ],
    "waitlist-heads-up": [
      `${hi} ${salon} here 💅 You're on our waitlist, so you'll hear first when a ${service} chair opens — cancellations usually land ${slot}. Keep your phone close!`,
      `${hi} Hello from ${salon}! Just confirming you're on the waitlist for a ${service}. When a slot opens (often ${slot}), we text this list before posting anywhere.`,
      `${hi} ${salon} here. Waitlist update: you're near the top for a ${service}. If a chair opens ${slot}, you'll get the first text — a quick YES holds it.${book}`,
    ],
    "last-call": [
      `${hi} ${salon} here — last call 💅 The ${service} chair ${slot} is still open. If you can make it, it's yours; just reply and come as you are.${book}`,
      `${hi} Still thinking of you from ${salon}: that ${slot} ${service} opening hasn't been claimed yet. No rush to decide perfectly — a reply holds it.`,
      `${hi} ${salon} here. Before we release the ${slot} chair, one last note to our waitlist: a ${service} spot is open and we'd love to fill it with a familiar face.${book}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map(
    (i) => `${bank[(seed + i) % bank.length]} Reply STOP to opt out.`,
  );
}
