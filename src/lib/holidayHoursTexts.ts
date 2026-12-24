/**
 * Free "holiday hours / closure" text generator (public funnel tool).
 * Research 23/12/2026: January is the slow month owners fear (PBA/KIM:
 * January 2026 revenue fell ~12% from December for commission salons,
 * on fewer visits, not lower prices; social is full of "POV: nail tech
 * in January"). The visits are won or lost in December: regulars pulled
 * forward for the holidays who leave without a next appointment drift,
 * and a closure nobody announced sends callers to the next salon on
 * Google. Vietnamese-owned salons also close for Lunar New Year (Tet)
 * while clients want fresh red sets before it — a deadline generic
 * booking software never writes for. What wins is one clear message
 * before the closure (exact closed dates + special hours + the last
 * real openings, so the deadline does the selling), a warm auto-reply
 * while closed that still captures the booking for reopening week, and
 * a reopening text the moment the doors open — the first salon back
 * collects everyone's overdue fills. No blanket discount: the deadline
 * is real, so the price does not need to move.
 * Honest by construction: occasion, closed dates, special hours, last
 * openings, reopening time and contact are only ever the owner's own
 * words — blank fields fall back to neutral wording and templates
 * never invent a date, an hour or a scarcity claim, and never suggest
 * a deposit, package, gift card or prepayment (Polisha never takes
 * salon-client money up front).
 * Pure templates: no AI cost, no signup.
 */

export const HOLIDAY_HOURS_MOMENTS = [
  { value: "announce", label: "Announce hours + last spots" },
  { value: "closed-reply", label: "Reply while closed" },
  { value: "reopen", label: "We are back open" },
] as const;

export type HolidayHoursMoment = (typeof HOLIDAY_HOURS_MOMENTS)[number]["value"];

export function isHolidayHoursMoment(value: string): value is HolidayHoursMoment {
  return HOLIDAY_HOURS_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface HolidayHoursInput {
  salon: string;
  /** Occasion in the owner's words, e.g. "Christmas", "Lunar New Year (Tet)". */
  occasion?: string;
  /** Closed dates in the owner's words, e.g. "closed Dec 25-26". */
  closedDates?: string;
  /** Special hours in the owner's words, e.g. "Dec 24 open 9am-4pm". */
  specialHours?: string;
  /** Last openings before closing, e.g. "2 chairs left Thu morning". */
  lastOpenings?: string;
  /** Reopening in the owner's words, e.g. "back Sat Dec 27 at 10am". */
  reopening?: string;
  /** How to book, e.g. a booking link or phone number. */
  contact?: string;
  moment: HolidayHoursMoment;
  seed?: number;
}

/** Three copy-ready texts matched to the moment. */
export function buildHolidayHoursTexts(input: HolidayHoursInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const occasionGiven = clean(input.occasion ?? "", 50);
  const occasion = occasionGiven || "the holidays";
  const hoursPhrase = occasionGiven ? `our ${occasionGiven} hours` : "our holiday hours";
  const almostHere = occasionGiven
    ? `${occasionGiven} is almost here`
    : "The holidays are almost here";
  const greeting = occasionGiven ? `happy ${occasionGiven}` : "happy holidays";
  const greetingCap = greeting.charAt(0).toUpperCase() + greeting.slice(1);
  const closedDates = clean(input.closedDates ?? "", 90);
  const specialHours = clean(input.specialHours ?? "", 90);
  const lastOpenings = clean(input.lastOpenings ?? "", 90);
  const reopening = clean(input.reopening ?? "", 90);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const closedLine = closedDates
    ? `We will be ${closedDates} so our team can be with family. `
    : "Our hours change for the holiday — please check before you come in. ";
  const specialLine = specialHours ? `Special hours: ${specialHours}. ` : "";
  const lastLine = lastOpenings
    ? `Before we close we still have ${lastOpenings} — once they are gone, the next openings are after the holiday. `
    : "Appointments before the holiday fill first, so booking ahead is the surest way to keep your usual time. ";
  const reopenLine = reopening
    ? `We are ${reopening}, and reopening-week chairs go to whoever books first. `
    : "We will post our reopening hours here as soon as they are set. ";
  const bookStep = contact
    ? `Book here: ${contact}`
    : "Reply here with the day and service you want and we will confirm your chair.";

  const banks: Record<HolidayHoursMoment, string[]> = {
    announce: [
      `Hi, this is ${salon} with ${hoursPhrase}. ${closedLine}${specialLine}${lastLine}${reopenLine}${bookStep}`,
      `${almostHere}, and ${salon} wants you set before it. ${closedLine}${specialLine}${lastLine}${bookStep}`,
      `A quick heads-up from ${salon}: ${closedLine}${specialLine}Want fresh nails for ${occasion}? ${lastLine}${bookStep}`,
    ],
    "closed-reply": [
      `Hi, thank you for messaging ${salon}! We are closed for ${occasion} right now. ${closedLine}${reopenLine}Leave your name, service and preferred day here and we will confirm as soon as we are back — messages are answered in the order they arrive.`,
      `Hello from ${salon} — we are taking a short break for ${occasion}. ${closedLine}${reopenLine}${bookStep} Thank you for thinking of us, and ${greeting}!`,
      `Thank you for reaching out to ${salon}. Our team is off for ${occasion}. ${closedLine}${reopenLine}Send the service and day you want and your chair is first in line when we reopen.`,
    ],
    reopen: [
      `We are back! ${salon} has reopened after ${occasion}. ${reopenLine}${lastOpenings ? `Right now we have ${lastOpenings}. ` : "Overdue fills and fresh sets are booking now. "}${bookStep}`,
      `Hi, ${salon} here — doors are open again after ${occasion}. ${reopenLine}If your set waited through the holiday, this is your week. ${bookStep}`,
      `${greetingCap} from ${salon} — we are open and ready. ${reopenLine}${lastOpenings ? `First openings: ${lastOpenings}. ` : ""}Reply with your service and we will find your chair. ${contact ? bookStep : ""}`.trim(),
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
