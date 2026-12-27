/**
 * Free "nail aftercare" generator (public funnel).
 * Research 27/12/2026: what a client does in the first week decides
 * how long her set lasts — and who pays when it does not. Every
 * aftercare guide converges on the same five lines: cuticle oil
 * every day, gloves for wet work and cleaning, never pick or peel,
 * nails are not tools, and a named free-fix window with a photo
 * first (Glossfolio aftercare cards; Nelsy aftercare guide — clients
 * who follow written aftercare have better retention and fewer
 * repair requests, and the written card is the paper trail that
 * makes the fix conversation easy instead of an argument). Social
 * is full of aftercare carousels and printed cards techs design
 * themselves; nobody hands the owner the text to send tonight.
 * The money: an unpaid 15-minute fix eats a chair that could hold
 * a paying set, a lift blamed on the salon becomes a 1-star review,
 * and the return date named in the aftercare text is the rebook
 * anchor. Winning move: send it in writing the same day, name the
 * fix window and the return rhythm in the owner's own choices, ask
 * for a photo before any fix decision, and check in once a few
 * days later while a small lift is still a small fix. Honest by
 * construction: service, fix window, return timing, oil and contact
 * are only ever the owner's own choices — blank fields fall back to
 * neutral wording, templates never invent a window, a date, a
 * price or a guarantee, make no medical claims (pain, redness or
 * swelling means see a doctor), and never suggest a deposit,
 * prepayment, membership or gift card.
 * Pure templates: no AI cost, no signup.
 */

export const AFTERCARE_MOMENTS = [
  { value: "text-today", label: "Text to send today" },
  { value: "card", label: "Card / post text" },
  { value: "check-in", label: "Gentle check-in a few days later" },
] as const;

export type AftercareMoment = (typeof AFTERCARE_MOMENTS)[number]["value"];

export function isAftercareMoment(value: string): value is AftercareMoment {
  return AFTERCARE_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface AftercareInput {
  salon: string;
  /** Client's first name, only for the texts. */
  clientName?: string;
  /** Service in the owner's words, e.g. "Gel-X set". */
  service?: string;
  /** Owner's free-fix window, e.g. "7 days". Blank = no window stated. */
  fixWindow?: string;
  /** Owner's return rhythm, e.g. "in about 3 weeks". Blank = no date. */
  returnIn?: string;
  /** Owner's oil, e.g. "cuticle oil pen". Blank = generic cuticle oil. */
  oil?: string;
  /** How to reach the salon, e.g. a phone number or booking link. */
  contact?: string;
  moment: AftercareMoment;
  seed?: number;
}

/** Three copy-ready aftercare texts matched to the moment. */
export function buildAftercareTexts(input: AftercareInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const fixWindow = clean(input.fixWindow ?? "", 40);
  const returnIn = clean(input.returnIn ?? "", 60);
  const oil = clean(input.oil ?? "", 80) || "cuticle oil";
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const setLine = service ? `your ${service}` : "your new set";
  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const fixLine = fixWindow
    ? `If anything chips or lifts within ${fixWindow}, message us a photo first and we will fix it free`
    : "If anything chips or lifts, message us a photo right away and we will take care of it";
  const returnLine = returnIn
    ? `book your next visit ${returnIn} so the set stays balanced`
    : "book your next visit before this set grows out";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";
  const doctorLine =
    "Pain, redness or swelling is different — please see a doctor, then let us know.";

  const banks: Record<AftercareMoment, string[]> = {
    "text-today": [
      `${hi}thank you for coming to ${salon} today — here is how to keep ${setLine} looking fresh: ${oil} every day, gloves for dishes and cleaning, and please do not pick or peel (peeling takes your own nail with it). ${fixLine}. When you are ready, ${returnLine}. — ${salon}${reachLine}`,
      `${hi}loved doing ${setLine} at ${salon} today. Three habits make it last: ${oil} daily, gloves for wet work, never peel, and nails are not tools for cans or stickers. ${fixLine} — a photo helps us see exactly what happened. And ${returnLine}. — ${salon}${reachLine}`,
      `${hi}your aftercare for ${setLine} from ${salon}, in writing so you never have to guess: skip long soaks tonight, ${oil} every day, gloves for cleaning, never peel a lift. ${fixLine}. ${doctorLine} To keep the rhythm, ${returnLine}. — ${salon}${reachLine}`,
    ],
    card: [
      `Aftercare at ${salon} — keep ${setLine} beautiful: ${oil} every day · gloves for dishes and cleaning · do not pick, peel or use nails as tools. ${fixLine}. ${returnLine.charAt(0).toUpperCase()}${returnLine.slice(1)}. ${doctorLine}${reachLine}`,
      `${setLine.charAt(0).toUpperCase()}${setLine.slice(1)} lasts as long as your aftercare — ${salon}: oil daily (${oil}), gloves for wet work, file a snag gently instead of peeling. ${fixLine}. ${returnLine.charAt(0).toUpperCase()}${returnLine.slice(1)} and it never becomes a rescue. ${doctorLine}${reachLine}`,
      `From ${salon}, with love and a little homework for ${setLine}: ${oil} every day, gloves on for cleaning, no peeling — peeling weakens your own nail. ${fixLine}. ${returnLine.charAt(0).toUpperCase()}${returnLine.slice(1)}. ${doctorLine}${reachLine}`,
    ],
    "check-in": [
      `${hi}checking in from ${salon} — how is ${setLine} holding up? Keep the ${oil} going every day, gloves on for cleaning, and no peeling. ${fixLine}, so a small lift stays a small fix. Ready when you are: ${returnLine}. — ${salon}${reachLine}`,
      `${hi}how are the nails feeling a few days in? A little ${oil} daily, gloves for wet work and no peeling keeps ${setLine} sealed. ${fixLine}. If all is well, ${returnLine} and we will keep the rhythm. — ${salon}${reachLine}`,
      `${hi}quick hello from ${salon}: any snag, chip or lift on ${setLine}? Do not peel it — ${fixLine}. Gloves for wet work and ${oil} every day do the rest. And ${returnLine}. — ${salon}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
