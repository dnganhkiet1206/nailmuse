import { canMessageClient } from "./consent.ts";

/**
 * One-tap segment presets for the Rebook list (Klaviyo/Attentive-style
 * preset segments, shrunk to what a nail salon owner actually acts on).
 *
 * Rules that never bend:
 * - Every marketing segment is ANDed with confirmed consent on the
 *   selected channel (SMS consent never implies email consent).
 * - Anyone reminded in the last 7 days is excluded from marketing
 *   segments, so a preset tap can never nag the same client twice.
 * - The "no consent yet" segment is the inverse on purpose: it exists to
 *   invite people through the join QR/link, never to message them.
 *   Clients who opted out are excluded even there — a no stays a no.
 */

export type RebookChannel = "sms" | "email";
export type RebookSegment =
  | "all"
  | "new-consent"
  | "due-soon"
  | "win-back"
  | "no-consent";

export const REBOOK_SEGMENTS: RebookSegment[] = [
  "all",
  "new-consent",
  "due-soon",
  "win-back",
  "no-consent",
];

/** Days after consent during which a client counts as "newly consented". */
export const NEW_CONSENT_WINDOW_DAYS = 14;
/** Due within this many days (or up to a week overdue) = "due soon". */
export const DUE_SOON_AHEAD_DAYS = 3;
export const DUE_SOON_OVERDUE_DAYS = 7;
/** No marketing segment includes anyone contacted inside this window. */
export const RECENT_CONTACT_DAYS = 7;

export interface SegmentClient {
  lastVisit: string;
  cycleDays: number;
  lastContactedAt: string;
  consentStatus?: string;
  consentSms?: string;
  consentEmail?: string;
  consentAt?: string;
  consentSmsAt?: string;
  consentEmailAt?: string;
  /** When the one gentle follow-up for this visit cycle was sent. */
  followUpSentAt?: string;
}

const DAY_MS = 86400000;

function parseTime(value: string | undefined): number {
  if (!value) return NaN;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : NaN;
}

/** Whole days until the client is due; negative = overdue. NaN if no date. */
export function dueDaysFor(client: SegmentClient, now: Date): number {
  const visit = parseTime(`${client.lastVisit}T12:00:00`);
  if (!Number.isFinite(visit) || !Number.isFinite(client.cycleDays)) return NaN;
  const due = visit + client.cycleDays * DAY_MS;
  return Math.round((due - now.getTime()) / DAY_MS);
}

export function channelConsent(
  client: SegmentClient,
  channel: RebookChannel,
): string {
  const value = channel === "sms" ? client.consentSms : client.consentEmail;
  return value ?? "unknown";
}

export function hasChannelConsent(
  client: SegmentClient,
  channel: RebookChannel,
): boolean {
  return canMessageClient(channelConsent(client, channel));
}

function consentGrantedAt(
  client: SegmentClient,
  channel: RebookChannel,
): number {
  const channelAt =
    channel === "sms" ? client.consentSmsAt : client.consentEmailAt;
  const time = parseTime(channelAt);
  return Number.isFinite(time) ? time : parseTime(client.consentAt);
}

/** True once the single follow-up for the current visit cycle is sent:
 *  after that, marketing segments stop — no third nudge this cycle. */
export function followUpSentThisCycle(client: SegmentClient): boolean {
  const sent = parseTime(client.followUpSentAt);
  const visit = parseTime(`${client.lastVisit}T12:00:00`);
  return Number.isFinite(sent) && Number.isFinite(visit) && sent > visit;
}

export function isRecentlyContacted(
  client: SegmentClient,
  now: Date,
): boolean {
  const contacted = parseTime(client.lastContactedAt);
  if (!Number.isFinite(contacted)) return false;
  const age = now.getTime() - contacted;
  return age >= 0 && age < RECENT_CONTACT_DAYS * DAY_MS;
}

export function inSegment(
  client: SegmentClient,
  segment: RebookSegment,
  channel: RebookChannel,
  now: Date,
): boolean {
  if (segment === "all") return true;
  if (segment === "no-consent") {
    const status = channelConsent(client, channel);
    // Invite list only: unknown/pending may be asked via QR or counter
    // card; opted_out is a final no and confirmed already consented.
    return status === "unknown" || status === "pending";
  }
  // Marketing segments: channel consent AND not reminded recently.
  if (!hasChannelConsent(client, channel)) return false;
  if (isRecentlyContacted(client, now)) return false;
  if (followUpSentThisCycle(client)) return false;
  if (segment === "new-consent") {
    const granted = consentGrantedAt(client, channel);
    if (!Number.isFinite(granted)) return false;
    const age = now.getTime() - granted;
    return age >= 0 && age <= NEW_CONSENT_WINDOW_DAYS * DAY_MS;
  }
  const dueDays = dueDaysFor(client, now);
  if (!Number.isFinite(dueDays)) return false;
  if (segment === "due-soon") {
    return dueDays <= DUE_SOON_AHEAD_DAYS && dueDays >= -DUE_SOON_OVERDUE_DAYS;
  }
  // win-back: more than a week past the due date — drifting, not just late.
  return dueDays < -DUE_SOON_OVERDUE_DAYS;
}

export function segmentClients<T extends SegmentClient>(
  clients: T[],
  segment: RebookSegment,
  channel: RebookChannel,
  now: Date = new Date(),
): T[] {
  return clients.filter((client) => inSegment(client, segment, channel, now));
}

export function segmentCounts(
  clients: SegmentClient[],
  channel: RebookChannel,
  now: Date = new Date(),
): Record<RebookSegment, number> {
  const counts = {} as Record<RebookSegment, number>;
  for (const segment of REBOOK_SEGMENTS) {
    counts[segment] = segmentClients(clients, segment, channel, now).length;
  }
  return counts;
}
