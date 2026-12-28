/**
 * Free "weather closure rescue" generator (public funnel).
 * Research 28/12/2026: one winter storm can put a full day's
 * book at risk, and the damage cascades — displaced fills slip
 * past their 2–3 week window, land in already-full weeks, and
 * quietly never rebook (snow-day playbooks for salon owners,
 * 12/2026). What saves the book is not the closure decision,
 * it is the message: heads-up the evening before when the
 * forecast turns, one clear call early in the morning (never
 * a stream of maybes), safety first in plain words — please
 * do not travel on unsafe roads — and two real makeup times
 * in the same text, reply 1 or 2, with storm clients getting
 * first pick in their original order. A vague "let me know
 * what works" loses the day; two specific openings she can
 * claim in one tap keep it. When the salon reopens, one warm
 * text that gives displaced clients first pick closes the
 * loop before a competitor down the road does. Honest by
 * construction: the weather, both times and any perk are only
 * the owner's own choices — blanks stay neutral, templates
 * never invent a forecast, a time or a price, and never
 * suggest a deposit, prepayment, membership or gift card.
 * Pure templates: no AI cost, no signup.
 */

export const WEATHER_CLOSURE_MOMENTS = [
  { value: "heads-up", label: "Storm coming — heads-up tonight" },
  { value: "closed-today", label: "Closed today — two makeup times" },
  { value: "reopening", label: "Back open — storm clients first pick" },
] as const;

export type WeatherClosureMoment =
  (typeof WEATHER_CLOSURE_MOMENTS)[number]["value"];

export function isWeatherClosureMoment(
  value: string,
): value is WeatherClosureMoment {
  return WEATHER_CLOSURE_MOMENTS.some((moment) => moment.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface WeatherClosureInput {
  salon: string;
  clientName?: string;
  service?: string;
  /** Her booked time, e.g. "tomorrow 10am". Blank = neutral. */
  appointment?: string;
  /** Owner-chosen weather, e.g. "the snow storm". Blank = "the weather". */
  condition?: string;
  /** Two real makeup times, e.g. "Thu 2pm or Sat 11am". Blank = neutral. */
  times?: string;
  /** Small thank-you the owner chose, e.g. "a free paraffin dip on us". Blank = none. */
  perk?: string;
  contact?: string;
  moment: WeatherClosureMoment;
  seed?: number;
}

/** Three copy-ready weather-closure rescue texts matched to the moment. */
export function buildWeatherClosureTexts(
  input: WeatherClosureInput,
): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const clientName = clean(input.clientName ?? "", 40);
  const service = clean(input.service ?? "", 100);
  const appointment = clean(input.appointment ?? "", 60);
  const condition = clean(input.condition ?? "", 60) || "the weather";
  const times = clean(input.times ?? "", 80);
  const perk = clean(input.perk ?? "", 100);
  const contact = clean(input.contact ?? "", 100);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const hi = clientName ? `Hi ${clientName}, ` : "Hi there, ";
  const svc = service || "appointment";
  const bookedLine = appointment
    ? `your ${service ? `${service} ` : ""}appointment ${appointment}`
    : `your ${service ? `${service} ` : ""}appointment`;
  const pair = times.split(/\s+or\s+/i).map((t) => t.trim()).filter(Boolean);
  const choiceLine =
    pair.length >= 2
      ? `Reply 1 for ${pair[0]}, or 2 for ${pair[1]} — whichever suits your week better, and we will confirm it right back.`
      : "Reply with a day that suits you and we will hold your chair before anyone else books it.";
  const perkLine = perk ? ` And ${perk}, with our thanks for your patience.` : "";
  const reachLine = contact ? ` Reach us here: ${contact}.` : "";

  const banks: Record<WeatherClosureMoment, string[]> = {
    "heads-up": [
      `${hi}this is ${salon} with an early heads-up: ${condition} may affect ${bookedLine}, and your safety comes first. We will confirm first thing in the morning whether we are open — no need to guess tonight. If you would rather move now and skip the worry, ${choiceLine.charAt(0).toLowerCase()}${choiceLine.slice(1)} — ${salon}${reachLine}`,
      `${hi}${salon} here, watching ${condition} for you. ${bookedLine.charAt(0).toUpperCase()}${bookedLine.slice(1)} is still on for now, and we will text you early with a clear yes or no — never a last-minute surprise. Prefer to reschedule ahead of it? ${choiceLine} Either way, please do not travel if your route feels unsafe.${reachLine}`,
      `${hi}it's ${salon}. Before ${condition} decides for us: ${bookedLine} is booked, and we will confirm first thing whether roads are safe. Want certainty tonight instead? ${choiceLine} Your chair stays yours either way.${reachLine}`,
    ],
    "closed-today": [
      `${hi}this is ${salon}, and we are sorry: because of ${condition} we are closed today, so ${bookedLine} needs a new time. Please stay home and stay safe — no appointment is worth an unsafe drive. You get first pick of our makeup times: ${choiceLine.charAt(0).toLowerCase()}${choiceLine.slice(1)} — ${salon}${reachLine}`,
      `${hi}${salon} here with the clear call: ${condition} means we are closed today, and ${bookedLine} is moved, not lost. Clients moved today choose first, in the order you were booked. ${choiceLine} Thank you for understanding — stay warm and safe.${perkLine}${reachLine}`,
      `${hi}it's ${salon}. We hoped to stay open, but ${condition} made the decision: we are closed today and ${bookedLine} needs a new chair. Your safety matters more than our schedule. ${choiceLine} We will take great care of you at the new time.${reachLine}`,
    ],
    reopening: [
      `${hi}this is ${salon} — good news, we are back open, and clients moved by ${condition} get first pick before the book fills again. Want us to hold your ${svc}? ${choiceLine}${perkLine} — ${salon}${reachLine}`,
      `${hi}${salon} here, closing the loop: we are back open — thank you for your patience while ${condition} had us closed. Your chair is first in line and easy to lock back in — ${choiceLine.charAt(0).toLowerCase()}${choiceLine.slice(1)} We have missed you.${reachLine}`,
      `${hi}it's ${salon}. Roads are clear after ${condition}, we are open, and your ${svc} is first in line. ${choiceLine} Reply once and it is held for you.${perkLine}${reachLine}`,
    ],
  };

  const bank = banks[input.moment];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
