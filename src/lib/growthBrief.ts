// Daily Growth Brief: ONE opportunity per day, derived only from data the
// salon actually has in Polisha (clients + consent, ready content, review
// link, season calendar, owner-set average ticket).
//
// Honesty rules, enforced here and covered by tests:
// - Never claims chair availability: Polisha has no booking calendar, so the
//   "fill chair" brief asks the owner to confirm open slots first.
// - Money figures are labelled estimates built from the owner's own average
//   ticket and an explicit "if N of them book" scenario — never a forecast,
//   never an invented conversion rate. No average ticket => no dollar figure.
// - Client segments count confirmed-consent reachability separately; clients
//   without confirmed consent are never presented as messageable.
// - The brief only recommends; nothing is sent or posted from here. Every
//   action lands on an existing screen where the owner reviews first.

export type GrowthBriefKind =
  | "due_soon"
  | "lapsed"
  | "ready_post"
  | "season"
  | "review_request"
  | "fill_chair_check"
  | "first_week";

export interface BriefClient {
  lastVisit: string; // YYYY-MM-DD
  cycleDays: number;
  consentSms: string;
  consentEmail: string;
}

export interface GrowthBriefInput {
  todayIso: string; // YYYY-MM-DD
  clients: BriefClient[];
  readyPosts: number;
  totalContent: number;
  hasReviewLink: boolean;
  /** Confirmed-consent clients overall (join page), for the fill-chair check. */
  confirmedConsentClients: number;
  season: { name: string; daysAway: number } | null;
  avgTicketCents: number;
}

export interface GrowthEstimate {
  bookingsLow: number;
  bookingsHigh: number;
  lowCents: number;
  highCents: number;
  avgTicketCents: number;
}

export interface GrowthBrief {
  kind: GrowthBriefKind;
  /** Existing screen where the owner reviews and acts — one tap away. */
  href: string;
  /** Campaign type the brief suggests, when one applies. */
  campaignType: string | null;
  segmentCount: number;
  contactableCount: number;
  readyPosts: number;
  seasonName: string;
  seasonDaysAway: number;
  estimate: GrowthEstimate | null;
  /** Why there is no dollar estimate, when estimate is null. */
  estimateMissing: "no_avg_ticket" | "no_consent" | null;
}

const DAY_MS = 86_400_000;
/** Due within this many days (or recently overdue) counts as due soon. */
export const DUE_SOON_WINDOW_DAYS = 3;
/** Overdue at least this many days past the expected return = lapsed. */
export const LAPSED_AFTER_DAYS = 14;
export const SEASON_WINDOW_DAYS = 21;

function parseDay(iso: string): number {
  const t = Date.parse(`${iso}T00:00:00Z`);
  return Number.isNaN(t) ? Number.NaN : t;
}

export function isContactable(client: BriefClient): boolean {
  return client.consentSms === "confirmed" || client.consentEmail === "confirmed";
}

/** Days from today until the client is due; negative = overdue. */
export function daysUntilDue(client: BriefClient, todayIso: string): number {
  const last = parseDay(client.lastVisit);
  const today = parseDay(todayIso);
  if (Number.isNaN(last) || Number.isNaN(today)) return Number.POSITIVE_INFINITY;
  const cycle = Number.isFinite(client.cycleDays) && client.cycleDays > 0 ? client.cycleDays : 21;
  return Math.round((last + cycle * DAY_MS - today) / DAY_MS);
}

function estimateFor(
  segmentContactable: number,
  avgTicketCents: number,
  maxBookings: number,
): { estimate: GrowthEstimate | null; missing: GrowthBrief["estimateMissing"] } {
  if (avgTicketCents <= 0) return { estimate: null, missing: "no_avg_ticket" };
  if (segmentContactable <= 0) return { estimate: null, missing: "no_consent" };
  const high = Math.max(1, Math.min(maxBookings, segmentContactable));
  return {
    estimate: {
      bookingsLow: 1,
      bookingsHigh: high,
      lowCents: avgTicketCents,
      highCents: avgTicketCents * high,
      avgTicketCents,
    },
    missing: null,
  };
}

export function buildGrowthBrief(input: GrowthBriefInput): GrowthBrief {
  const dueSoon = input.clients.filter((c) => {
    const d = daysUntilDue(c, input.todayIso);
    return d <= DUE_SOON_WINDOW_DAYS && d > -LAPSED_AFTER_DAYS;
  });
  const lapsed = input.clients.filter(
    (c) => daysUntilDue(c, input.todayIso) <= -LAPSED_AFTER_DAYS,
  );
  const base = {
    readyPosts: Math.max(0, input.readyPosts),
    seasonName: input.season?.name ?? "",
    seasonDaysAway: input.season?.daysAway ?? -1,
  };

  // Client opportunities first: they are the closest money. Due-soon clients
  // are weighted double because they are about to book somewhere.
  const dueScore = dueSoon.length * 2;
  if (dueSoon.length > 0 && dueScore >= lapsed.length) {
    const contactable = dueSoon.filter(isContactable).length;
    const { estimate, missing } = estimateFor(contactable, input.avgTicketCents, 3);
    return {
      ...base,
      kind: "due_soon",
      href: "/app/rebook",
      campaignType: "rebook",
      segmentCount: dueSoon.length,
      contactableCount: contactable,
      estimate,
      estimateMissing: missing,
    };
  }
  if (lapsed.length > 0) {
    const contactable = lapsed.filter(isContactable).length;
    const { estimate, missing } = estimateFor(contactable, input.avgTicketCents, 3);
    return {
      ...base,
      kind: "lapsed",
      href: "/app/campaigns?type=win_back",
      campaignType: "win_back",
      segmentCount: lapsed.length,
      contactableCount: contactable,
      estimate,
      estimateMissing: missing,
    };
  }
  if (input.readyPosts > 0) {
    const { estimate, missing } = estimateFor(1, input.avgTicketCents, 1);
    return {
      ...base,
      kind: "ready_post",
      href: "#ready-to-post",
      campaignType: null,
      segmentCount: input.readyPosts,
      contactableCount: 0,
      estimate,
      estimateMissing: missing === "no_consent" ? null : missing,
    };
  }
  if (input.totalContent <= 0) {
    return {
      ...base,
      kind: "first_week",
      href: "/app/welcome",
      campaignType: null,
      segmentCount: 0,
      contactableCount: 0,
      estimate: null,
      estimateMissing: input.avgTicketCents > 0 ? null : "no_avg_ticket",
    };
  }
  if (input.season && input.season.daysAway >= 0 && input.season.daysAway <= SEASON_WINDOW_DAYS) {
    const { estimate, missing } = estimateFor(1, input.avgTicketCents, 1);
    return {
      ...base,
      kind: "season",
      href: "/app/create?mode=seasonal",
      campaignType: "holiday",
      segmentCount: 0,
      contactableCount: 0,
      estimate,
      estimateMissing: missing === "no_consent" ? null : missing,
    };
  }
  if (input.hasReviewLink && input.totalContent > 0) {
    const { estimate, missing } = estimateFor(1, input.avgTicketCents, 1);
    return {
      ...base,
      kind: "review_request",
      href: "/app/reviews?mode=kit",
      campaignType: "review_request",
      segmentCount: 0,
      contactableCount: 0,
      estimate,
      estimateMissing: missing === "no_consent" ? null : missing,
    };
  }
  if (input.totalContent > 0) {
    // No data-backed opportunity today. The honest move is to ask the owner
    // whether chairs are open — Polisha cannot know availability.
    const contactable = Math.max(0, input.confirmedConsentClients);
    const { estimate, missing } = estimateFor(contactable, input.avgTicketCents, 2);
    return {
      ...base,
      kind: "fill_chair_check",
      href: "/app/campaigns",
      campaignType: "slow_day",
      segmentCount: contactable,
      contactableCount: contactable,
      estimate,
      estimateMissing: missing,
    };
  }
  // totalContent > 0 here (first_week handled above); unreachable fallback.
  return {
    ...base,
    kind: "fill_chair_check",
    href: "/app/campaigns",
    campaignType: "slow_day",
    segmentCount: 0,
    contactableCount: 0,
    estimate: null,
    estimateMissing: "no_consent",
  };
}
