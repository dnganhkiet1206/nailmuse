"use client";

import { useMemo, useState } from "react";
import ChoiceChips from "@/components/ChoiceChips";
import { localizedChoiceOptions } from "@/lib/choiceOptions";
import CopyButton from "@/components/CopyButton";
import JoinOfferPanel from "@/components/JoinOfferPanel";
import FirstVisitPanel from "@/components/FirstVisitPanel";
import CheckoutRebookPanel from "@/components/CheckoutRebookPanel";
import LeadRescuePanel from "@/components/LeadRescuePanel";
import type { Lead } from "@/lib/leadRescue";
import LoyaltyPanel from "@/components/LoyaltyPanel";
import ReviewLinkInline from "@/components/ReviewLinkInline";
import { useTicketSplit } from "@/components/useTicketSplit";
import { todayIso } from "@/lib/dates";
import type { JoinOfferPayload } from "@/lib/joinOffer";
import { useLocale } from "./LocaleProvider";
import {
  REBOOK_SEGMENTS,
  hasChannelConsent,
  isRecentlyContacted,
  segmentClients,
  segmentCounts,
  type RebookChannel,
  type RebookSegment,
} from "@/lib/rebook-segments";
import { apiErrorText } from "@/lib/messages/common";
import { getJoinDictionary } from "@/lib/messages/join";
import { getRebookDictionary } from "@/lib/messages/rebook";
import {
  RESCUE_BUCKETS,
  buildRescueText,
  perkMarginWarning,
  rescueClients,
  rescueSummary,
  type RescueBucket,
} from "@/lib/januaryRescue";
import { LOW_COST_PERKS, SPLIT_OPTIONS } from "@/lib/marginGuard";
import {
  DEFAULT_SLOW_DAY_PERK,
  REVIEW_ASK_COOLDOWN_DAYS,
  buildReviewAskText,
  buildSecondTouchText,
  buildSlowDayText,
  secondTouchQueue,
  reviewAskEligibility,
  slowDayClients,
  slowDayWindow,
} from "@/lib/rescueFollowUp";
import { CYCLE_DAY_OPTIONS, inferServiceCycle } from "@/lib/serviceCycles";
import {
  buildCancellationOfferText,
  cancellationQueue,
} from "@/lib/cancellationQueue";
import {
  DEFAULT_LOYALTY,
  loyaltyProgress,
  loyaltyReasonLine,
  pointsForVisit,
  type LoyaltySettings,
} from "@/lib/loyalty";

export interface RebookClient {
  id: number;
  name: string;
  phone: string;
  email?: string;
  service: string;
  lastVisit: string;
  cycleDays: number;
  lastContactedAt: string;
  consentStatus?: string;
  consentSms?: string;
  consentEmail?: string;
  consentAt?: string;
  consentSmsAt?: string;
  consentEmailAt?: string;
  discountCode?: string;
  reviewAskedAt?: string;
  followUpSentAt?: string;
  loyaltyPoints?: number;
  loyaltyVisits?: number;
  hasLoyaltyCard?: boolean;
}

const LOYALTY_KEYS = new Map<string, string>();

function dueInfo(client: RebookClient) {
  const due = new Date(`${client.lastVisit}T12:00:00`);
  due.setDate(due.getDate() + client.cycleDays);
  const days = Math.round((due.getTime() - Date.now()) / 86400000);
  // Already reminded recently: not due again for a week, so the owner
  // never nags the same client twice in a row.
  const contacted = client.lastContactedAt
    ? Date.now() - Date.parse(client.lastContactedAt) < 7 * 86400000
    : false;
  return { due, days, contacted };
}

interface ImportPreviewRow {
  line: number;
  status: "valid" | "duplicate" | "error";
  reason?: "missing_name" | "unclosed_quote" | "too_many";
  warnings: (
    | "date_missing" | "date_invalid" | "no_phone" | "email_invalid"
    | "consent_without_contact" | "consent_time_invalid" | "consent_channel_ambiguous" | "consent_confirmed_without_time"
  )[];
  client?: {
    name: string; phone: string; email: string; service: string;
    lastVisit: string; cycleDays: number;
    consentSms: string; consentEmail: string;
    consentSmsAt: string; consentEmailAt: string; consentSource: string;
  };
  consentEffect?: string;
  raw: string;
}
interface ImportPreviewData {
  counts: { valid: number; duplicate: number; error: number; header: number; consentUpdates: number };
  rows: ImportPreviewRow[];
  truncated: boolean;
}

export default function RebookStudio({
  initialClients,
  salonName = "",
  bookingLink = "",
  reviewLink = "",
  avgTicketCents = 0,
  initialRescue = null,
  initialJoinOffer = null,
  initialLoyalty = null,
  initialLeads = [],
  maxOpenLeads = 25,
}: {
  initialClients: RebookClient[];
  salonName?: string;
  bookingLink?: string;
  reviewLink?: string;
  avgTicketCents?: number;
  initialRescue?: RescueBucket | null;
  initialJoinOffer?: JoinOfferPayload | null;
  initialLoyalty?: LoyaltySettings | null;
  initialLeads?: Lead[];
  maxOpenLeads?: number;
}) {
  const { locale } = useLocale();
  const t = getRebookDictionary(locale);
  const [clients, setClients] = useState(initialClients);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState("");
  // Salon-local today (browser), not UTC.
  const [lastVisit, setLastVisit] = useState(() => todayIso());
  const [cycleDays, setCycleDays] = useState(21);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [messages, setMessages] = useState<Record<number, string>>({});
  const [subjects, setSubjects] = useState<Record<number, string>>({});
  const [messageChannels, setMessageChannels] = useState<Record<number, RebookChannel>>({});
  const [msgBusy, setMsgBusy] = useState<number>(0);
  const [importText, setImportText] = useState("");
  const [importBusy, setImportBusy] = useState(false);
  const [importResult, setImportResult] = useState("");
  const [importError, setImportError] = useState("");
  const [importPreview, setImportPreview] = useState<ImportPreviewData | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [segment, setSegment] = useState<RebookSegment>("all");
  const [showAllClients, setShowAllClients] = useState(false);
  const [channel, setChannel] = useState<RebookChannel>("sms");
  const [rescueBucket, setRescueBucket] = useState<RescueBucket | null>(initialRescue);
  const [rescueTimeA, setRescueTimeA] = useState("");
  const [rescueTimeB, setRescueTimeB] = useState("");
  const [rescuePerk, setRescuePerk] = useState(DEFAULT_SLOW_DAY_PERK);
  // One ticket/split source shared with MoneyReport + JoinOfferPanel.
  const { ticket: sharedTicket, setTicket: setSharedTicket, techPercent: rescueSplit, setSplitId } =
    useTicketSplit(avgTicketCents > 0 ? Math.round(avgTicketCents / 100) : 0);
  const rescueTicket = String(sharedTicket);
  const setRescueTicket = (value: string) => setSharedTicket(Math.max(0, Number(value) || 0));
  const setRescueSplit = (techPercent: number) => {
    const match = SPLIT_OPTIONS.find((s) => s.techPercent === techPercent);
    if (match) setSplitId(match.id);
  };
  const [savedReviewLink, setSavedReviewLink] = useState("");
  const effectiveReviewLink = savedReviewLink || reviewLink;
  // One shared "two real times + perk" state for rescue + slow-day:
  // enter once, both sections use it (no duplicate fields to retype).
  const slowPerk = rescuePerk;
  const slowTimeA = rescueTimeA;
  const slowTimeB = rescueTimeB;
  // Cancellation fill queue: one opened chair, offered one client at a
  // time (never a blast). Skipped ids are session-only.
  const [queueSlot, setQueueSlot] = useState("");
  const [queueService, setQueueService] = useState("");
  const [queueSkipped, setQueueSkipped] = useState<ReadonlySet<number>>(new Set());
  const [queueFilled, setQueueFilled] = useState("");
  const [followUpSkipped, setFollowUpSkipped] = useState<ReadonlySet<number>>(new Set());
  const [reviewPrompt, setReviewPrompt] = useState<{ clientId: number; bucket: RescueBucket } | null>(null);
  const [reviewText, setReviewText] = useState("");
  const [reviewLocale, setReviewLocale] = useState<"en" | "vi">(locale === "vi" ? "vi" : "en");
  const joinT = getJoinDictionary(locale).badge;
  const [loyalty, setLoyalty] = useState<LoyaltySettings>(initialLoyalty ?? DEFAULT_LOYALTY);
  const [loyaltyBusy, setLoyaltyBusy] = useState(0);
  const [cardLinks, setCardLinks] = useState<Record<number, string>>({});
  const [loyaltyNotes, setLoyaltyNotes] = useState<Record<number, string>>({});
  // Idempotency keys survive a lost response: retrying the same tap
  // reuses its key, so the server can never double-award/redeem.
  function loyaltyKey(clientId: number, action: string): string {
    const slot = `${clientId}:${action}`;
    if (!LOYALTY_KEYS.has(slot)) {
      LOYALTY_KEYS.set(
        slot,
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `tap-${clientId}-${action}-${LOYALTY_KEYS.size}`,
      );
    }
    return LOYALTY_KEYS.get(slot) as string;
  }

  async function loyaltyAct(client: RebookClient, action: "earn" | "redeem" | "card-link") {
    if (loyaltyBusy) return;
    const vi = locale === "vi";
    setLoyaltyBusy(client.id);
    setActionError("");
    try {
      const nowLocal = new Date();
      const res = await fetch(`/api/clients/${client.id}/loyalty`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          eventKey: loyaltyKey(client.id, action),
          localDate: todayIso(),
          localHour: nowLocal.getHours(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setActionError(apiErrorText(locale, data, t.errors.actionFailed));
        return;
      }
      // Tap landed: next tap is a new intent with a fresh key.
      LOYALTY_KEYS.delete(`${client.id}:${action}`);
      if (action === "card-link" && typeof data?.cardPath === "string") {
        const url = `${window.location.origin}${data.cardPath}`;
        setCardLinks((prev) => ({ ...prev, [client.id]: url }));
        setClients((prev) => prev.map((c) => (c.id === client.id ? { ...c, hasLoyaltyCard: true } : c)));
        setLoyaltyNotes((prev) => ({
          ...prev,
          [client.id]: vi
            ? "Link thẻ mới đã tạo — link cũ (nếu có) hết hiệu lực. Gửi link này cho khách."
            : "Fresh card link created — any old link stopped working. Send this one to your client.",
        }));
        return;
      }
      if (typeof data?.balance === "number") {
        setClients((prev) =>
          prev.map((c) => (c.id === client.id ? { ...c, loyaltyPoints: data.balance } : c)),
        );
      }
      if (data?.settings) setLoyalty(data.settings as LoyaltySettings);
      setLoyaltyNotes((prev) => ({
        ...prev,
        [client.id]:
          action === "earn"
            ? data.capped
              ? vi ? "Khách đã được cộng điểm hôm nay rồi — mỗi ngày một lần ghé." : "Already earned today — one visit per day."
              : vi
                ? `+${data.pointsAwarded} điểm${data.doubled ? " (nhân đôi giờ vắng)" : ""} · tổng ${data.balance} điểm.`
                : `+${data.pointsAwarded} point${data.pointsAwarded === 1 ? "" : "s"}${data.doubled ? " (double quiet-hours)" : ""} · ${data.balance} total.`
            : vi
              ? `Đã đổi perk (−${data.pointsRedeemed} điểm) · còn ${data.balance} điểm.`
              : `Reward redeemed (−${data.pointsRedeemed} points) · ${data.balance} left.`,
      }));
    } catch {
      setActionError(t.errors.network);
    } finally {
      setLoyaltyBusy(0);
    }
  }

  async function previewImport(textOverride?: string) {
    const text = textOverride ?? importText;
    if (importBusy || !text.trim()) return;
    setImportBusy(true);
    setImportResult("");
    setImportError("");
    setImportPreview(null);
    try {
      const res = await fetch("/api/clients/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, cycleDays, mode: "preview", localDate: todayIso() }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.preview) {
        setImportError(apiErrorText(locale, data, t.import.failed));
        return;
      }
      setImportPreview(data.preview as ImportPreviewData);
    } catch {
      setImportError(t.errors.network);
    } finally {
      setImportBusy(false);
    }
  }

  async function confirmImport() {
    if (confirmBusy || !importPreview || (importPreview.counts.valid === 0 && importPreview.counts.consentUpdates === 0)) return;
    setConfirmBusy(true);
    setImportError("");
    try {
      const res = await fetch("/api/clients/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: importText, cycleDays, mode: "confirm", localDate: todayIso() }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !Array.isArray(data?.clients)) {
        setImportError(apiErrorText(locale, data, t.import.failed));
        return;
      }
      setClients(data.clients as RebookClient[]);
      setImportText("");
      setImportPreview(null);
      setImportResult(
        t.import.imported(Number(data.imported) || 0, Number(data.duplicates) || 0),
      );
    } catch {
      setImportError(t.errors.network);
    } finally {
      setConfirmBusy(false);
    }
  }

  const sorted = useMemo(
    () =>
      [...clients].sort(
        (a, b) => dueInfo(a).due.getTime() - dueInfo(b).due.getTime(),
      ),
    [clients],
  );
  const dueCount = sorted.filter((c) => { const info = dueInfo(c); return info.days <= 3 && !info.contacted; }).length;
  const [now] = useState(() => new Date());
  const counts = useMemo(
    () => segmentCounts(sorted, channel, now),
    [sorted, channel, now],
  );
  const segmentVisible = useMemo(
    () => segmentClients(sorted, segment, channel, now),
    [sorted, segment, channel, now],
  );
  const rescue = useMemo(
    () => rescueSummary(sorted, channel, now, avgTicketCents),
    [sorted, channel, now, avgTicketCents],
  );
  const visible = useMemo(
    () =>
      rescueBucket
        ? rescueClients(sorted, rescueBucket, channel, now)
        : segmentVisible,
    [sorted, rescueBucket, channel, now, segmentVisible],
  );
  const slowWindow = useMemo(() => slowDayWindow(now), [now]);
  const slowClients = useMemo(
    () => slowDayClients(sorted, channel, now).filter((c) => channelReady(c, channel)),
    [sorted, channel, now],
  );
  const followUpQueue = useMemo(
    () =>
      secondTouchQueue(sorted, channel, now).filter(
        (row) => channelReady(row.client, channel) && !followUpSkipped.has(row.client.id),
      ),
    [sorted, channel, now, followUpSkipped],
  );
  const fillQueue = useMemo(
    () => cancellationQueue(sorted, channel, queueService, now, queueSkipped),
    [sorted, channel, queueService, now, queueSkipped],
  );
  const segmentLabel: Record<RebookSegment, string> = {
    all: t.segments.all,
    "new-consent": t.segments.newConsent,
    "due-soon": t.segments.dueSoon,
    "win-back": t.segments.winBack,
    "no-consent": t.segments.noConsent,
  };

  async function addClient() {
    if (busy || !name.trim()) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, service, lastVisit, cycleDays, localDate: todayIso() }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.client) {
        setError(apiErrorText(locale, data, t.add.error));
        return;
      }
      setClients((prev) => [...prev, data.client as RebookClient]);
      setName("");
      setPhone("");
      setEmail("");
      setService("");
    } catch {
      setError(t.errors.network);
    } finally {
      setBusy(false);
    }
  }

  function channelReady(client: RebookClient, value: RebookChannel) {
    return hasChannelConsent(client, value) && Boolean(value === "sms" ? client.phone : client.email);
  }

  async function writeMessage(client: RebookClient) {
    if (msgBusy || dueInfo(client).contacted) return;
    const preferred: RebookChannel = channelReady(client, channel)
      ? channel
      : channel === "sms" ? "email" : "sms";
    if (!channelReady(client, preferred)) {
      setActionError(joinT.noConsentNote);
      return;
    }
    setMsgBusy(client.id);
    setActionError("");
    try {
      const res = await fetch(`/api/clients/${client.id}/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel: preferred }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.message) {
        setMessages((prev) => ({ ...prev, [client.id]: String(data.message) }));
        setSubjects((prev) => ({ ...prev, [client.id]: String(data.subject ?? "") }));
        setMessageChannels((prev) => ({ ...prev, [client.id]: preferred }));
      } else {
        setActionError(apiErrorText(locale, data, t.errors.actionFailed));
      }
    } catch {
      setActionError(t.errors.network);
    } finally {
      setMsgBusy(0);
    }
  }

  async function act(
    client: RebookClient,
    action: "contacted" | "booked",
    source?: "cancellation" | "first_visit",
  ) {
    setActionError("");
    try {
      const res = await fetch(`/api/clients/${client.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, localDate: todayIso(), ...(source ? { source } : {}) }),
        keepalive: true,
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.client) {
        setClients((prev) =>
          prev.map((c) =>
            c.id === client.id ? (data.client as RebookClient) : c,
          ),
        );
        if (action === "booked") {
          setMessages((prev) => {
            const next = { ...prev };
            delete next[client.id];
            return next;
          });
          // Đúng lúc xin review: khách vừa đặt lịch quay lại từ danh
          // sách cứu lịch. Chỉ khi lượt đặt được ghi thật (không bấm đúp).
          if (data.recorded && typeof data.bucket === "string") {
            setReviewPrompt({ clientId: client.id, bucket: data.bucket as RescueBucket });
            setReviewText("");
          }
        }
      } else {
        setActionError(apiErrorText(locale, data, t.errors.actionFailed));
      }
    } catch {
      setActionError(t.errors.network);
    }
  }

  async function remove(client: RebookClient) {
    if (!window.confirm(locale === "vi" ? `Xóa ${client.name} khỏi danh sách?` : `Remove ${client.name} from your client list?`)) return;
    setActionError("");
    try {
      const res = await fetch(`/api/clients/${client.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setClients((prev) => prev.filter((c) => c.id !== client.id));
      } else {
        const data = await res.json().catch(() => null);
        setActionError(apiErrorText(locale, data, t.errors.actionFailed));
      }
    } catch {
      setActionError(t.errors.network);
    }
  }

  const [batchBusy, setBatchBusy] = useState(false);
  // Batch reminders are marketing: confirmed consent on the selected
  // channel AND not reminded in the last 7 days, always. With a preset
  // selected the batch is that segment; otherwise everyone due.
  const dueClients = (
    rescueBucket
      ? visible
      : segment === "all"
        ? sorted.filter((c) => { const info = dueInfo(c); return info.days <= 3 && !info.contacted; })
        : visible
  )
    .filter(
      (c) => channelReady(c, channel) && !isRecentlyContacted(c, now),
    )
    .slice(0, 10);
  const prepared = dueClients.filter((c) => messages[c.id]);

  async function markReviewAsked(client: RebookClient) {
    try {
      const res = await fetch(`/api/clients/${client.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "review-asked" }),
        keepalive: true,
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.client) {
        setClients((prev) => prev.map((c) => (c.id === client.id ? (data.client as RebookClient) : c)));
      }
    } catch {
      /* cooldown ghi không được thì lần sau eligibility vẫn chặn theo mốc cũ */
    }
  }

  async function markFollowUpSent(client: RebookClient) {
    setFollowUpSkipped((prev) => new Set(prev).add(client.id));
    try {
      const res = await fetch(`/api/clients/${client.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "follow-up-sent" }),
        keepalive: true,
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.client) {
        setClients((prev) => prev.map((c) => (c.id === client.id ? (data.client as RebookClient) : c)));
      }
    } catch {
      /* mốc ghi không được thì khách vẫn hiện lại lần sau — không mất tin đã soạn */
    }
  }

  function prepareSlowDay() {
    const targets = slowClients.slice(0, 10);
    if (targets.length === 0) return;
    setRescueBucket("due");
    setMessages((prev) => {
      const next = { ...prev };
      for (const client of targets) {
        next[client.id] = buildSlowDayText({
          salon: salonName,
          clientName: client.name,
          service: client.service,
          windowLabel: slowWindow.labelEn,
          timeA: slowTimeA,
          timeB: slowTimeB,
          perk: slowPerk,
          bookingLink,
          channel,
          loyaltyLine: loyaltyReasonLine(client.loyaltyPoints ?? 0, loyalty),
        });
      }
      return next;
    });
    setSubjects((prev) => {
      const next = { ...prev };
      for (const client of targets) {
        next[client.id] = channel === "email"
          ? locale === "vi" ? `Giờ vắng Tue–Thu tại ${salonName || "tiệm của bạn"}` : `Quiet Tue–Thu chairs at ${salonName || "our salon"}`
          : "";
      }
      return next;
    });
    setMessageChannels((prev) => {
      const next = { ...prev };
      for (const client of targets) next[client.id] = channel;
      return next;
    });
  }

  async function prepareBatch() {
    if (batchBusy) return;
    if (rescueBucket) {
      // January Rescue: tin xác định, cá nhân hoá tên/dịch vụ, 2 giờ thật
      // + perk chủ ghi — 1 chạm, không tốn lượt AI, không bịa giảm giá.
      setMessages((prev) => {
        const next = { ...prev };
        for (const client of dueClients) {
          next[client.id] = buildRescueText({
            bucket: rescueBucket,
            salon: salonName,
            clientName: client.name,
            service: client.service,
            timeA: rescueTimeA,
            timeB: rescueTimeB,
            perk: rescuePerk,
            bookingLink,
            channel,
            loyaltyLine: loyaltyReasonLine(client.loyaltyPoints ?? 0, loyalty),
          });
        }
        return next;
      });
      setSubjects((prev) => {
        const next = { ...prev };
        for (const client of dueClients) {
          next[client.id] = channel === "email"
            ? locale === "vi" ? `Đến kỳ làm móng tại ${salonName || "tiệm của bạn"}` : `Time for a fresh set at ${salonName || "our salon"}`
            : "";
        }
        return next;
      });
      setMessageChannels((prev) => {
        const next = { ...prev };
        for (const client of dueClients) next[client.id] = channel;
        return next;
      });
      return;
    }
    setBatchBusy(true);
    setActionError("");
    // Sequential, bounded at 10 — no parallel AI burst, no queue needed.
    for (const client of dueClients) {
      if (messages[client.id]) continue;
      try {
        const res = await fetch(`/api/clients/${client.id}/message`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ channel }),
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data?.message) {
          setMessages((prev) => ({ ...prev, [client.id]: String(data.message) }));
          setSubjects((prev) => ({ ...prev, [client.id]: String(data.subject ?? "") }));
          setMessageChannels((prev) => ({ ...prev, [client.id]: channel }));
        } else {
          setActionError(apiErrorText(locale, data, t.errors.actionFailed));
        }
      } catch {
        /* keep going; owner can retry individually */
      }
    }
    setBatchBusy(false);
  }

  const addImport = (
      <details className="card p-5 sm:p-6" open={clients.length === 0}>
        <summary className="cursor-pointer text-base font-semibold text-ink">
          {locale === "vi" ? "Thêm / nhập khách" : "Add / import clients"}
        </summary>
        <div className="mt-5 space-y-6">
      <section aria-label={t.add.aria}>
        <h2 className="text-lg font-semibold">{t.add.title}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label" htmlFor="client-name">
              {t.add.name}
            </label>
            <input
              id="client-name"
              className="input"
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.add.namePlaceholder}
            />
          </div>
          <div>
            <label className="label" htmlFor="client-phone">
              {locale === "vi" ? "Số điện thoại" : "Phone"}
            </label>
            <input id="client-phone" type="tel" autoComplete="tel" className="input" value={phone} maxLength={30} onChange={(e) => setPhone(e.target.value)} placeholder="(713) 555-0100" />
          </div>
          <div>
            <label className="label" htmlFor="client-email">Email</label>
            <input id="client-email" type="email" autoComplete="email" className="input" value={email} maxLength={200} onChange={(e) => setEmail(e.target.value)} placeholder="client@example.com" />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <ChoiceChips
              label={t.add.service}
              value={service}
              onChange={(value) => {
                setService(value);
                const inferred = inferServiceCycle(value);
                if (inferred) setCycleDays(inferred.days);
              }}
              options={localizedChoiceOptions("service", locale === "vi")}
            />
          </div>
          {inferServiceCycle(service) && (
            <p className="text-xs text-muted sm:col-span-2 lg:col-span-4">
              {locale === "vi"
                ? inferServiceCycle(service)?.rangeVi
                : inferServiceCycle(service)?.rangeEn}
              {locale === "vi" ? " — đã tự chọn chu kỳ, sửa tay được." : " — cycle set for you, change it anytime."}
            </p>
          )}
          <div>
            <label className="label" htmlFor="client-visit">
              {t.add.lastVisit}
            </label>
            <input
              id="client-visit"
              type="date"
              className="input"
              value={lastVisit}
              onChange={(e) => setLastVisit(e.target.value)}
            />
          </div>
          <ChoiceChips
            label={t.add.cycle}
            value={String(cycleDays)}
            onChange={(value) => setCycleDays(Number(value))}
            options={CYCLE_DAY_OPTIONS.map((days) => ({
              value: String(days),
              label: locale === "vi" ? `${days} ngày` : `${days} days`,
            }))}
          />
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => void addClient()}
              disabled={busy || !name.trim()}
              className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? t.add.submitting : t.add.submit}
            </button>
          </div>
        </div>
        {error && (
          <p className="mt-2 text-sm text-rose-dark" role="alert">
            {error}
          </p>
        )}
      </section>

      <section className="card p-5 sm:p-6" aria-label={t.import.aria}>
        <h2 className="text-lg font-semibold">{t.import.title}</h2>
        <p className="mt-1 text-sm text-muted">
          {t.import.lead}{" "}
          <span className="font-medium text-ink">{t.import.example}</span>
          {t.import.rest}
        </p>
        <p className="mt-1 text-sm text-muted">{t.import.consentNote}</p>
        <textarea
          className="input mt-3 min-h-28"
          value={importText}
          maxLength={200000}
          onChange={(e) => { setImportText(e.target.value); setImportPreview(null); }}
          onPaste={(e) => { const text=e.clipboardData.getData("text"); if(text.trim()) setTimeout(()=>void previewImport(text),0); }}
          placeholder={t.import.placeholder}
          aria-label={t.import.textareaAria}
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void previewImport()}
            disabled={importBusy || !importText.trim()}
            className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {importBusy ? t.import.submitting : t.import.submit}
          </button>
          <label className="btn-secondary cursor-pointer">
            {t.import.chooseFile}
            <input
              type="file"
              accept=".csv,.txt,text/csv,text/plain"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void file.text().then((text) => { setImportText(text); setImportPreview(null); void previewImport(text); });
              }}
            />
          </label>
          <a href="/api/clients/export" className="btn-secondary" download>
            {t.import.exportCsv}
          </a>
          <span className="text-xs text-muted">{t.import.exportHint}</span>
          {importResult && (
            <p className="text-sm text-ink" role="status">
              {importResult}
            </p>
          )}
          {importError && (
            <p className="text-sm text-rose-dark" role="alert">
              {importError}
            </p>
          )}
        </div>
        {importPreview && (
          <div className="mt-4 rounded-2xl border border-line p-4" aria-live="polite">
            <p className="font-semibold text-ink">{t.import.previewTitle}</p>
            <p className="mt-1 text-sm text-muted">
              {t.import.previewSummary(
                importPreview.counts.valid,
                importPreview.counts.duplicate,
                importPreview.counts.error,
              )}
              {importPreview.counts.consentUpdates > 0 &&
                ` ${t.import.consentUpdates(importPreview.counts.consentUpdates)}`}
            </p>
            <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
              {importPreview.rows.map((row, index) => (
                <li
                  key={`${row.line}-${index}`}
                  className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm"
                >
                  <span className={row.status === "valid" ? "pill-plum" : "pill-rose"}>
                    {row.status === "valid"
                      ? t.import.statusValid
                      : row.status === "duplicate"
                        ? t.import.statusDuplicate
                        : t.import.statusError}
                  </span>
                  <span className="meta-line">{t.import.line(row.line)}</span>
                  <span className="font-medium text-ink">
                    {row.client
                      ? [row.client.name, row.client.service, row.client.phone, row.client.email, row.client.lastVisit, locale === "vi" ? `nhắc sau ${row.client.cycleDays} ngày` : `remind in ${row.client.cycleDays}d`]
                          .filter(Boolean)
                          .join(" · ")
                      : row.raw}
                  </span>
                  {row.client && (
                    <span className="w-full text-muted">
                      {t.import.consentLine(
                        t.import.consentStatus[row.client.consentSms] ?? row.client.consentSms,
                        t.import.consentStatus[row.client.consentEmail] ?? row.client.consentEmail,
                      )}
                      {row.consentEffect && t.import.consentEffects[row.consentEffect]
                        ? ` — ${t.import.consentEffects[row.consentEffect]}`
                        : ""}
                    </span>
                  )}
                  {row.reason && (
                    <span className="text-rose-dark">{t.import.reasons[row.reason]}</span>
                  )}
                  {row.warnings.length > 0 && (
                    <span className="text-muted">
                      {row.warnings.map((w) => t.import.warnings[w]).join(" · ")}
                    </span>
                  )}
                </li>
              ))}
            </ul>
            {importPreview.truncated && (
              <p className="mt-2 text-xs text-muted">{t.import.truncated}</p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void confirmImport()}
                disabled={confirmBusy || (importPreview.counts.valid === 0 && importPreview.counts.consentUpdates === 0)}
                className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {confirmBusy
                  ? t.import.confirming
                  : t.import.confirm(importPreview.counts.valid)}
              </button>
              <button
                type="button"
                onClick={() => setImportPreview(null)}
                className="btn-secondary"
              >
                {t.import.cancelPreview}
              </button>
            </div>
          </div>
        )}
      </section>

        </div>
      </details>
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="page-title">{locale === "vi" ? "Nhắc khách quay lại" : "Bring clients back"}</h1>
        <p className="meta-line" role="status">
          {clients.length > 0
            ? locale === "vi" ? `${clients.length} khách${dueCount > 0 ? ` · ${dueCount} đến hạn` : ""}` : `${clients.length} clients${dueCount > 0 ? ` · ${dueCount} due` : ""}`
            : locale === "vi" ? "Thêm khách đầu tiên ở dưới" : "Add your first client below"}
        </p>
        <span role="group" aria-label={t.segments.channelAria} className="inline-flex overflow-hidden rounded-full border border-line">
          {(["sms", "email"] as RebookChannel[]).map((value) => (
            <button key={value} type="button" aria-pressed={channel === value} onClick={() => setChannel(value)}
              className={`min-h-11 px-4 py-2 text-sm font-semibold transition duration-150 ${channel === value ? "bg-plum text-white" : "bg-white text-ink"}`}>
              {value === "sms" ? t.segments.sms : t.segments.email}
            </button>
          ))}
        </span>
      </header>

      {actionError && (
        <p className="rounded-2xl border border-rose/40 bg-blush/60 px-4 py-3 text-sm text-ink" role="alert">
          {actionError}
        </p>
      )}

      <LeadRescuePanel
        initialLeads={initialLeads}
        salonName={salonName}
        bookingLink={bookingLink}
        maxOpenLeads={maxOpenLeads}
      />

      <FirstVisitPanel
        clients={clients}
        salonName={salonName}
        bookingLink={bookingLink}
        loyalty={loyalty}
        channel={channel}
        timeA={rescueTimeA}
        timeB={rescueTimeB}
        onTimeAChange={setRescueTimeA}
        onTimeBChange={setRescueTimeB}
        onAct={(client, action, source) => void act(client, action, source)}
      />

      <CheckoutRebookPanel />

      {clients.length === 0 && addImport}

      {(() => {
        const vi = locale === "vi";
        const month = now.getMonth();
        const januarySeason = month === 11 || month === 0;
        const labels: Record<RescueBucket, { title: string; hint: string }> = vi
          ? {
              prebook: { title: "Chốt lịch tại ghế", hint: "Khách vừa đến — chốt lịch kế tiếp trước khi họ rời tiệm" },
              due: { title: "Đến kỳ", hint: "Đến kỳ theo chu kỳ dịch vụ — nhắn 2 giờ thật" },
              overdue: { title: "Quá kỳ", hint: "Trễ 1–5 tuần — nhắn ấm, không guilt" },
              lapsed: { title: "Vắng 60–90 ngày", hint: "Cửa sổ kéo lại còn ấm" },
            }
          : {
              prebook: { title: "Pre-book at the chair", hint: "Just visited — hold the next visit before she leaves" },
              due: { title: "Due now", hint: "Due by service cycle — text two real times" },
              overdue: { title: "Overdue", hint: "1–5 weeks late — warm text, no guilt" },
              lapsed: { title: "Gone 60–90 days", hint: "Still warm enough to win back" },
            };
        const warning = perkMarginWarning(rescuePerk, Number(rescueTicket) || 0, rescueSplit);
        const totalActionable = RESCUE_BUCKETS.reduce((n, b) => n + rescue.actionable[b], 0);
        return (
          <section aria-label={vi ? "Cứu lịch tháng 1" : "January Rescue"} className="rounded-3xl border border-gold/40 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-semibold tracking-tight">
                {januarySeason
                  ? vi ? "Cứu lịch tháng 1" : "January Rescue"
                  : vi ? "Lấp ghế tuần này" : "Fill chairs this week"}
              </h2>
              <p className="meta-line">
                {vi
                  ? `${totalActionable} khách hành động được ngay · chỉ nhắn người đã đồng ý, chưa nhắc 7 ngày qua`
                  : `${totalActionable} clients you can act on now · consented only, not reminded in 7 days`}
              </p>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {RESCUE_BUCKETS.map((bucket) => (
                <button key={bucket} type="button" aria-pressed={rescueBucket === bucket}
                  onClick={() => { setRescueBucket(rescueBucket === bucket ? null : bucket); setShowAllClients(false); }}
                  className={`min-h-16 rounded-2xl border p-3 text-left transition active:scale-[0.98] ${rescueBucket === bucket ? "border-gold bg-gold/20" : "border-line bg-white hover:border-gold/60"}`}>
                  <span className="block text-2xl font-bold">{rescue.actionable[bucket]}</span>
                  <span className="block text-sm font-semibold">{labels[bucket].title}</span>
                  {rescue.hasTicket && rescue.actionable[bucket] > 0 && (
                    <span className="mt-1 block text-xs font-semibold text-rose-dark">
                      {vi
                        ? `Nếu đặt lịch: ~$${Math.round(rescue.valueIfBookCents[bucket] / 100)}`
                        : `If they book: ~$${Math.round(rescue.valueIfBookCents[bucket] / 100)}`}
                    </span>
                  )}
                </button>
              ))}
            </div>
            {/* One shared times/perk/margin block for rescue + slow-day:
                3 fields entered once, not 6 duplicated ones. */}
            <div className="mt-4 space-y-3">
              <div className="grid gap-4 lg:grid-cols-2">
                <ChoiceChips
                  label={vi ? "Giờ trống thật 1" : "Real open time 1"}
                  value={rescueTimeA}
                  onChange={setRescueTimeA}
                  options={localizedChoiceOptions("singleTime", vi)}
                />
                <ChoiceChips
                  label={vi ? "Giờ trống thật 2" : "Real open time 2"}
                  value={rescueTimeB}
                  onChange={setRescueTimeB}
                  options={localizedChoiceOptions("singleTime", vi)}
                />
              </div>
              <ChoiceChips
                label={vi ? "Perk nhỏ" : "Small perk"}
                value={rescuePerk}
                onChange={setRescuePerk}
                options={[
                  { value: "", label: vi ? "Không perk" : "No perk" },
                  ...LOW_COST_PERKS.map((perk) => ({
                    value: perk.en,
                    label: vi ? perk.vi : perk.en,
                  })),
                ]}
              />
              {warning && (
                <div className="rounded-2xl border border-rose/40 bg-blush/60 p-3 text-sm" role="alert">
                  <p className="font-semibold">
                    {vi
                      ? `Giảm ${warning.discountPercent}%: chủ chỉ giữ $${warning.ownerKeeps.toFixed(2)} (${warning.ownerKeepsPercent}% giá gốc) vì thợ ăn giá gốc (chia 5/5–6/4–62/38). Perk nhỏ giữ nguyên phần của chủ.`
                      : `${warning.discountPercent}% off: you keep only $${warning.ownerKeeps.toFixed(2)} (${warning.ownerKeepsPercent}% of full price) because your tech is paid on full price (50/50–60/40–62/38 splits). A small perk keeps your share whole.`}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <ChoiceChips
                      label={vi ? "Giá vé" : "Ticket price"}
                      value={rescueTicket ? `$${rescueTicket}` : ""}
                      onChange={(value) => setRescueTicket(value.replace("$", ""))}
                      options={localizedChoiceOptions("price", vi)}
                    />
                    {SPLIT_OPTIONS.map((split) => (
                      <button key={split.id} type="button" aria-pressed={rescueSplit === split.techPercent}
                        onClick={() => setRescueSplit(split.techPercent)}
                        className={`min-h-11 rounded-full border px-3 text-sm font-semibold ${rescueSplit === split.techPercent ? "border-plum bg-plum text-white" : "border-line bg-white"}`}>
                        {split.id}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <details className="mt-4 rounded-2xl border border-line bg-white p-4">
              <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center justify-between gap-2 font-semibold">
                <span>{vi ? `Giờ vắng Tue–Thu · ${slowWindow.labelVi}` : `Slow-day window Tue–Thu · ${slowWindow.labelEn}`}</span>
                <span className="meta-line">{vi ? `${slowClients.length} khách nhắn được` : `${slowClients.length} you can text`}</span>
              </summary>
              <button type="button" onClick={prepareSlowDay} disabled={slowClients.length === 0}
                className="btn-primary mt-3 max-w-full whitespace-normal text-center disabled:cursor-not-allowed disabled:opacity-50">
                {vi
                  ? `Soạn tin giờ vắng cho ${Math.min(slowClients.length, 10)} khách đến kỳ`
                  : `Prepare slow-day texts for ${Math.min(slowClients.length, 10)} due clients`}
              </button>
              <p className="mt-2 text-xs text-muted">
                {slowClients.length === 0
                  ? vi
                    ? "Chưa có khách đến kỳ nào đã đồng ý kênh này và chưa được nhắc 7 ngày qua — không nhắn người chưa đồng ý."
                    : "No due client has consented on this channel without a reminder in the last 7 days — never text without consent."
                  : vi
                    ? "Mỗi khách một tin có tên + dịch vụ + khung Tue–Thu + perk + STOP. Bạn tự gửi — không gửi tự động, không cọc/gift card/gói trả trước."
                    : "One text per client with her name, service, the Tue–Thu window, perk and STOP. You send them yourself — nothing automatic, no deposit/gift card/prepaid package."}
              </p>
            </details>
            <details className="mt-4 rounded-2xl border border-line bg-white p-4">
              <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center justify-between gap-2 font-semibold">
                <span>{vi ? "Đã nhắn mà chưa đặt? Nhắc lại một lần rồi dừng" : "Texted, no booking yet? One gentle follow-up, then stop"}</span>
                <span className="meta-line">{vi ? `${followUpQueue.length} khách chờ nhắc lại` : `${followUpQueue.length} waiting on a follow-up`}</span>
              </summary>
              {followUpQueue.length === 0 ? (
                <p className="mt-3 text-sm text-muted">
                  {vi
                    ? "Chưa có khách nào đã nhắn 7–21 ngày mà chưa đặt lịch. Nhắc lại đúng một lần với 2 giờ thật ở trên, gửi xong app dừng nhắc khách đó tới lần đến tiếp theo — không lần ba."
                    : "Nobody was texted 7–21 days ago without booking yet. One follow-up with your two real times above, then the app stops nudging her until her next visit — no third text."}
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {followUpQueue.map((row, index) => {
                    const client = row.client;
                    const dueLabel = row.dueDays > 0
                      ? vi ? `đến kỳ trong ${row.dueDays} ngày` : `due in ${row.dueDays} day${row.dueDays === 1 ? "" : "s"}`
                      : row.dueDays === 0
                        ? vi ? "đến kỳ hôm nay" : "due today"
                        : vi ? `trễ ${-row.dueDays} ngày` : `${-row.dueDays} day${row.dueDays === -1 ? "" : "s"} overdue`;
                    if (index > 0) {
                      return (
                        <p key={client.id} className="flex flex-wrap items-baseline gap-x-2 text-sm text-muted">
                          <span className="font-semibold text-ink">{index + 1}. {client.name}</span>
                          <span>{client.service} · {dueLabel} · {vi ? `đã nhắn ${row.contactedDaysAgo} ngày trước` : `texted ${row.contactedDaysAgo}d ago`}</span>
                        </p>
                      );
                    }
                    const followText = buildSecondTouchText({
                      salon: salonName,
                      clientName: client.name,
                      service: client.service,
                      timeA: rescueTimeA,
                      timeB: rescueTimeB,
                      bookingLink,
                      channel,
                    });
                    return (
                      <div key={client.id} className="rounded-2xl border border-gold/50 bg-gold/10 p-4">
                        <p className="text-sm">
                          <span className="font-semibold">1. {client.name}</span>
                          <span className="text-muted"> · {client.service} · {dueLabel} · {vi ? `đã nhắn ${row.contactedDaysAgo} ngày trước` : `texted ${row.contactedDaysAgo}d ago`}</span>
                        </p>
                        <p className="mt-2 text-sm leading-relaxed">{followText}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <CopyButton text={followText} label={vi ? "Sao chép tin nhắc lại" : "Copy follow-up text"} className="btn-primary min-h-12" />
                          <button type="button"
                            onClick={() => void markFollowUpSent(client)}
                            className="btn-secondary min-h-12">
                            {vi ? "Đã gửi — người kế" : "Sent — next person"}
                          </button>
                          <button type="button"
                            onClick={() => {
                              setFollowUpSkipped((prev) => new Set(prev).add(client.id));
                              void act(client, "booked");
                            }}
                            className="btn-secondary min-h-12">
                            {vi ? "Khách đã đặt lịch" : "She booked"}
                          </button>
                          <button type="button"
                            onClick={() => setFollowUpSkipped((prev) => new Set(prev).add(client.id))}
                            className="btn-secondary min-h-12">
                            {vi ? "Bỏ qua" : "Skip"}
                          </button>
                        </div>
                        <p className="mt-2 text-xs text-muted">
                          {vi
                            ? "Bạn tự gửi tin đã sao chép. “Đã gửi” ghi mốc để app không nhắc khách này lần ba trong chu kỳ — đúng lời hứa trong tin."
                            : "You send the copied text yourself. “Sent” logs it so the app never nudges her a third time this cycle — exactly what the text promises."}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </details>
            <details className="mt-4 rounded-2xl border border-line bg-white p-4">
              <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center justify-between gap-2 font-semibold">
                <span>{vi ? "Ghế vừa trống? Mời từng người một" : "A chair just opened? Offer it one by one"}</span>
                <span className="meta-line">{vi ? `${fillQueue.length} khách trong hàng đợi` : `${fillQueue.length} in the queue`}</span>
              </summary>
              <div className="mt-3 grid gap-4 lg:grid-cols-2">
                <ChoiceChips
                  label={vi ? "Ghế trống lúc nào?" : "When is the chair open?"}
                  value={queueSlot}
                  onChange={(value) => { setQueueSlot(value); setQueueFilled(""); }}
                  options={localizedChoiceOptions("singleTime", vi)}
                />
                <ChoiceChips
                  label={vi ? "Dịch vụ của ghế" : "Chair's service"}
                  value={queueService}
                  onChange={setQueueService}
                  options={localizedChoiceOptions("service", vi)}
                />
              </div>
              {queueFilled ? (
                <div className="mt-3 rounded-2xl border border-gold/50 bg-gold/10 p-4" role="status">
                  <p className="text-sm font-semibold">
                    {vi
                      ? `Đã lấp ghế: ${queueFilled} nhận ghế${queueSlot.trim() ? ` ${queueSlot.trim()}` : ""}. Kết quả đã ghi vào báo cáo tiền.`
                      : `Chair filled: ${queueFilled} took the chair${queueSlot.trim() ? ` ${queueSlot.trim()}` : ""}. Logged in your money report.`}
                  </p>
                  <button type="button"
                    onClick={() => { setQueueFilled(""); setQueueSlot(""); setQueueSkipped(new Set()); }}
                    className="btn-secondary mt-3 min-h-12">
                    {vi ? "Ghế khác vừa trống" : "Another chair opened"}
                  </button>
                </div>
              ) : fillQueue.length === 0 ? (
                <p className="mt-3 text-sm text-muted">
                  {vi
                    ? "Chưa có khách nào đủ điều kiện mời: cần đã đồng ý kênh này, có thông tin liên hệ, đến kỳ/quá kỳ và chưa được nhắc 7 ngày qua. Không nhắn người chưa đồng ý — mời họ qua mã QR ở dưới."
                    : "No client is eligible to offer yet: she needs consent on this channel, contact info, to be due or overdue, and no reminder in the last 7 days. Never text without consent — invite her via the QR below."}
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {fillQueue.map((queued, index) => {
                    const client = queued.client;
                    const offerText = buildCancellationOfferText({
                      salon: salonName,
                      clientName: client.name,
                      slot: queueSlot,
                      slotService: queueService || client.service,
                      bookingLink,
                      channel,
                    });
                    const dueLabel = queued.dueDays > 0
                      ? vi ? `đến kỳ trong ${queued.dueDays} ngày` : `due in ${queued.dueDays} day${queued.dueDays === 1 ? "" : "s"}`
                      : queued.dueDays === 0
                        ? vi ? "đến kỳ hôm nay" : "due today"
                        : vi ? `trễ ${-queued.dueDays} ngày` : `${-queued.dueDays} day${queued.dueDays === -1 ? "" : "s"} overdue`;
                    if (index > 0) {
                      return (
                        <p key={client.id} className="flex flex-wrap items-baseline gap-x-2 text-sm text-muted">
                          <span className="font-semibold text-ink">{index + 1}. {client.name}</span>
                          <span>{client.service} · {dueLabel}{queued.serviceMatch ? (vi ? " · khớp dịch vụ" : " · service match") : ""}</span>
                        </p>
                      );
                    }
                    return (
                      <div key={client.id} className="rounded-2xl border border-gold/50 bg-gold/10 p-4">
                        <p className="text-sm">
                          <span className="font-semibold">1. {client.name}</span>
                          <span className="text-muted"> · {client.service} · {dueLabel}{queued.serviceMatch ? (vi ? " · khớp dịch vụ" : " · service match") : ""}</span>
                        </p>
                        <p className="mt-2 text-sm leading-relaxed">{offerText}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <CopyButton text={offerText} label={vi ? "Sao chép tin mời" : "Copy offer text"} className="btn-primary min-h-12" />
                          <button type="button"
                            onClick={() => {
                              setQueueSkipped((prev) => new Set(prev).add(client.id));
                              void act(client, "contacted");
                            }}
                            className="btn-secondary min-h-12">
                            {vi ? "Đã gửi — người kế" : "Sent — next person"}
                          </button>
                          <button type="button"
                            onClick={() => {
                              setQueueFilled(client.name);
                              void act(client, "booked", "cancellation");
                            }}
                            className="btn-secondary min-h-12">
                            {vi ? "Khách nhận ghế" : "She took the chair"}
                          </button>
                          <button type="button"
                            onClick={() => setQueueSkipped((prev) => new Set(prev).add(client.id))}
                            className="btn-secondary min-h-12">
                            {vi ? "Bỏ qua" : "Skip"}
                          </button>
                        </div>
                        <p className="mt-2 text-xs text-muted">
                          {vi
                            ? "Bạn tự gửi tin đã sao chép. “Đã gửi” ghi mốc liên hệ để không nhắc lại trong 7 ngày và chuyển người kế; khách nhận ghế thì kết quả vào báo cáo tiền."
                            : "You send the copied text yourself. “Sent” logs the contact so she isn't reminded again for 7 days and moves to the next person; if she takes the chair, the result lands in your money report."}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </details>
            {rescueBucket && (
              <p className="mt-3 text-xs text-muted">
                {vi
                  ? "Bấm “Chuẩn bị tất cả tin nhắn” ở dưới: mỗi khách một tin có tên + dịch vụ + 2 giờ thật + STOP. Bạn tự gửi, tự đánh dấu đã nhắc/đã đặt — không gửi tự động."
                  : "Tap “Prepare reminders” below: one text per client with her name, service, your two real times and STOP. You send and mark contacted/booked yourself — nothing sends automatically."}
              </p>
            )}
          </section>
        );
      })()}

      {reviewPrompt && (() => {
        const vi = locale === "vi";
        const client = clients.find((c) => c.id === reviewPrompt.clientId);
        if (!client) return null;
        const other: RebookChannel = channel === "sms" ? "email" : "sms";
        const askChannel: RebookChannel = channelReady(client, channel) ? channel : other;
        const eligibility = reviewAskEligibility(client, askChannel, now);
        const canAsk = eligibility.ok && channelReady(client, askChannel);
        return (
          <section aria-label={vi ? "Xin review đúng lúc" : "Review ask, right on time"} className="rounded-3xl border border-gold/40 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-semibold tracking-tight">
                {vi ? `${client.name} vừa đặt lịch quay lại` : `${client.name} just booked again`}
              </h2>
              <button type="button" onClick={() => { setReviewPrompt(null); setReviewText(""); }} className="btn-ghost btn-sm">
                {vi ? "Bỏ qua" : "Dismiss"}
              </button>
            </div>
            <p className="mt-1 text-sm text-muted">
              {vi
                ? `Xin review trung thực, cùng lời xin cho mọi khách. Chỉ kênh đã đồng ý, tối đa một lần/${REVIEW_ASK_COOLDOWN_DAYS} ngày.`
                : `Ask for an honest review, same ask for everyone. Consented channel only, once per ${REVIEW_ASK_COOLDOWN_DAYS} days.`}
            </p>
            {!effectiveReviewLink && (
              <>
                <p className="mt-2 text-sm text-rose-dark">
                  {vi ? "Chưa có link Google review — dán tại đây, không mất ngữ cảnh khách vừa đặt lịch." : "No Google review link yet — paste it here without losing this just-booked moment."}
                </p>
                <ReviewLinkInline onSaved={setSavedReviewLink} />
              </>
            )}
            {!canAsk ? (
              <p className="mt-3 text-sm text-muted" role="status">
                {eligibility.reason === "cooldown"
                  ? vi
                    ? `Đã xin review khách này gần đây — cooldown đến ${eligibility.eligibleAgainAt}. Không xin lại trước ngày đó.`
                    : `You already asked this client recently — cooldown until ${eligibility.eligibleAgainAt}. No second ask before then.`
                  : vi
                    ? "Khách chưa đồng ý nhận tin trên kênh nào — không nhắn xin review. Hỏi trực tiếp tại tiệm hoặc mời qua mã QR tham gia."
                    : "This client has not consented on either channel — do not text a review ask. Ask in person at the salon or invite her through your join QR."}
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button"
                    onClick={() => setReviewText(buildReviewAskText({ salon: salonName, clientName: client.name, reviewLink: effectiveReviewLink, channel: askChannel, locale: reviewLocale }))}
                    className="btn-primary">
                    {vi ? "Soạn tin xin review" : "Prepare review ask"}
                  </button>
                  <span role="group" aria-label={vi ? "Ngôn ngữ tin nhắn" : "Message language"} className="inline-flex overflow-hidden rounded-full border border-line">
                    {(["en", "vi"] as const).map((value) => (
                      <button key={value} type="button" aria-pressed={reviewLocale === value}
                        onClick={() => { setReviewLocale(value); if (reviewText) setReviewText(buildReviewAskText({ salon: salonName, clientName: client.name, reviewLink: effectiveReviewLink, channel: askChannel, locale: value })); }}
                        className={`min-h-11 px-4 py-2 text-sm font-semibold ${reviewLocale === value ? "bg-plum text-white" : "bg-white text-ink"}`}>
                        {value.toUpperCase()}
                      </button>
                    ))}
                  </span>
                  <span className="meta-line">{askChannel === "sms" ? "SMS" : "Email"}</span>
                </div>
                {reviewText && (
                  <>
                    <p className="rounded-2xl border border-line bg-white p-3 text-sm" aria-live="polite">
                      <span className="whitespace-pre-wrap">{reviewText}</span>
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <CopyButton text={reviewText} label={t.list.copyText} className="btn-secondary btn-sm" />
                      {askChannel === "sms" && client.phone && (
                        <a href={`sms:${client.phone.replace(/[^+\d]/g, "")}&body=${encodeURIComponent(reviewText)}`}
                          onClick={() => void markReviewAsked(client)} className="btn-secondary btn-sm">
                          {vi ? "Nhắn SMS ngay" : "Text now"}
                        </a>
                      )}
                      {askChannel === "email" && client.email && (
                        <a href={`mailto:${client.email}?subject=${encodeURIComponent(vi ? "Cảm ơn bạn đã quay lại" : "Thank you for coming back")}&body=${encodeURIComponent(reviewText)}`}
                          onClick={() => void markReviewAsked(client)} className="btn-secondary btn-sm">
                          {vi ? "Gửi email ngay" : "Email now"}
                        </a>
                      )}
                      <button type="button" onClick={() => void markReviewAsked(client)} className="btn-ghost btn-sm">
                        {vi ? `Đã gửi — bắt đầu cooldown ${REVIEW_ASK_COOLDOWN_DAYS} ngày` : `Sent — start ${REVIEW_ASK_COOLDOWN_DAYS}-day cooldown`}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </section>
        );
      })()}

      {dueClients.length > 0 && (
        <section className="flex flex-col gap-3 rounded-2xl bg-plum p-5 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight">
              {locale === "vi"
                ? `${dueClients.length} khách cần nhắc`
                : `${dueClients.length} client${dueClients.length === 1 ? " needs" : "s need"} attention`}
            </h2>
            <p className="mt-1 text-sm text-blush/90">
              {locale === "vi"
                ? "Một chạm soạn hết. Bạn tự gửi."
                : "One tap writes them all. You send."}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button type="button" onClick={() => void prepareBatch()} disabled={batchBusy}
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-gold px-5 py-2.5 text-sm font-semibold text-plum transition duration-150 hover:bg-white active:scale-[0.98] disabled:opacity-50">
              {batchBusy
                ? locale === "vi" ? "Đang chuẩn bị…" : "Preparing…"
                : locale === "vi" ? "Chuẩn bị tất cả tin nhắn" : "Prepare reminders"}
            </button>
            {prepared.length > 1 && (
              <CopyButton
                text={prepared.map((c) => `${c.name}: ${messages[c.id]}`).join("\n\n")}
                label={locale === "vi" ? "Copy tất cả" : "Copy all"}
                className="btn-secondary"
              />
            )}
          </div>
        </section>
      )}

      <details className="card p-5 sm:p-6">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-semibold">
          <span>{locale === "vi" ? "QR tham gia & thẻ điểm" : "Join QR & points card"}</span>
          <span className="meta-line">{loyalty.enabled ? (locale === "vi" ? "Thẻ điểm đang bật" : "Points on") : (locale === "vi" ? "Thiết lập một lần" : "Set up once")}</span>
        </summary>
        <div className="mt-5 space-y-6">
          <LoyaltyPanel initialSettings={loyalty} onChange={setLoyalty} />
          <JoinOfferPanel initialOffer={initialJoinOffer} />
        </div>
      </details>

      {sorted.length > 0 && (
        <section aria-label={t.segments.aria} className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {REBOOK_SEGMENTS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={segment === value}
                onClick={() => { setSegment(value); setRescueBucket(null); setShowAllClients(false); }}
                className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-semibold transition duration-150 active:scale-[0.98] ${
                  segment === value
                    ? "border-gold bg-gold text-plum"
                    : "border-line bg-white text-ink hover:border-gold/60"
                }`}
              >
                {segmentLabel[value]} · {counts[value]}
              </button>
            ))}
          </div>
        </section>
      )}

      {clients.length > 0 && addImport}

      {sorted.length === 0 ? (
        <p className="card p-6 text-sm text-muted">{t.list.empty}</p>
      ) : visible.length === 0 ? (
        <p className="card p-6 text-sm text-muted">{t.segments.empty}</p>
      ) : (
        <div>
        <ul className="space-y-3">
          {visible.map((client, clientIndex) => {
            const { due, days, contacted } = dueInfo(client);
            const dueNow = days <= 3 && !contacted;
            const smsReady = channelReady(client, "sms");
            const emailReady = channelReady(client, "email");
            const preparedChannel = messageChannels[client.id];
            return (
              <li
                key={client.id}
                className={`card p-4 sm:p-5 ${dueNow ? "border-gold/50" : ""} ${!showAllClients && clientIndex >= 10 ? "hidden" : ""}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{client.name}</p>
                  <span className={dueNow ? "pill-rose" : "meta-line"}>
                    {contacted
                      ? t.list.reminded
                      : days < 0
                        ? t.list.overdue(Math.abs(days))
                        : days === 0
                          ? t.list.dueToday
                          : t.list.dueIn(days)}
                  </span>
                  <p className="meta-line">
                    {[
                      client.service,
                      t.list.lastVisit(client.lastVisit),
                      t.list.due(
                        due.toLocaleDateString(locale === "vi" ? "vi-VN" : "en-US", {
                          month: "short",
                          day: "numeric",
                        }),
                      ),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <span className="meta-line">
                    {joinT[
                      (client.consentStatus as keyof typeof joinT) in joinT
                        ? (client.consentStatus as keyof typeof joinT)
                        : "unknown"
                    ]}
                    {client.discountCode ? ` · ${client.discountCode}` : ""}
                  </span>
                  {(loyalty.enabled || (client.loyaltyPoints ?? 0) > 0) && (() => {
                    const progress = loyaltyProgress(client.loyaltyPoints ?? 0, loyalty.rewardThreshold);
                    return (
                      <span className={progress.canRedeem ? "pill-rose" : "pill-plum"}>
                        {locale === "vi"
                          ? progress.canRedeem
                            ? `★ ${progress.balance} điểm — đủ đổi perk`
                            : `★ ${progress.balance}/${progress.threshold} điểm · còn ${progress.remaining}`
                          : progress.canRedeem
                            ? `★ ${progress.balance} pts — reward ready`
                            : `★ ${progress.balance}/${progress.threshold} pts · ${progress.remaining} to go`}
                      </span>
                    );
                  })()}
                </div>
                {messages[client.id] && (
                  <p
                    className="mt-3 rounded-2xl border border-line bg-white p-3 text-sm"
                    aria-live="polite"
                  >
                    {subjects[client.id] && <span className="mb-1 block font-semibold">{subjects[client.id]}</span>}
                    <span className="whitespace-pre-wrap">{messages[client.id]}</span>
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-1">
                  {(smsReady || emailReady) && (
                    <button
                      type="button"
                      onClick={() => void writeMessage(client)}
                      disabled={msgBusy === client.id || contacted}
                      className="btn-primary btn-sm disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {msgBusy === client.id ? t.list.writing : t.list.writeReminder}
                    </button>
                  )}
                  {messages[client.id] && (
                    <CopyButton
                      text={subjects[client.id] ? `${subjects[client.id]}\n\n${messages[client.id]}` : messages[client.id]}
                      label={t.list.copyText}
                      className="btn-secondary btn-sm"
                    />
                  )}
                  {messages[client.id] && preparedChannel === "sms" && smsReady && (
                    <a
                      href={`sms:${client.phone.replace(/[^+\d]/g, "")}&body=${encodeURIComponent(messages[client.id])}`}
                      onClick={() => void act(client, "contacted")}
                      className="btn-secondary btn-sm"
                    >
                      {locale === "vi" ? "Nhắn SMS ngay" : "Text now"}
                    </a>
                  )}
                  {messages[client.id] && preparedChannel === "email" && emailReady && client.email && (
                    <a
                      href={`mailto:${client.email}?subject=${encodeURIComponent(subjects[client.id] || (locale === "vi" ? "Đến kỳ làm móng" : "Time for a fresh set"))}&body=${encodeURIComponent(messages[client.id])}`}
                      onClick={() => void act(client, "contacted")}
                      className="btn-secondary btn-sm"
                    >
                      {locale === "vi" ? "Gửi email ngay" : "Email now"}
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => void act(client, "booked")}
                    className="btn-secondary btn-sm"
                  >
                    {t.list.booked}
                  </button>
                  <details className="ml-auto">
                    <summary className="btn-ghost btn-sm cursor-pointer list-none">
                      {locale === "vi" ? "Thêm" : "More"}
                    </summary>
                    <div className="mt-1 flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void act(client, "contacted")}
                    className="btn-ghost btn-sm"
                  >
                    {t.list.markReminded}
                  </button>

                  {loyalty.enabled && (() => {
                    const offer = pointsForVisit(loyalty, todayIso(), new Date().getHours());
                    return (
                      <button
                        type="button"
                        disabled={loyaltyBusy === client.id}
                        onClick={() => void loyaltyAct(client, "earn")}
                        className="btn-secondary btn-sm disabled:opacity-50"
                      >
                        {locale === "vi"
                          ? `+${offer.points} điểm${offer.doubled ? " (×2 giờ vắng)" : ""}`
                          : `+${offer.points} pt${offer.points === 1 ? "" : "s"}${offer.doubled ? " (×2 quiet hours)" : ""}`}
                      </button>
                    );
                  })()}
                  {(client.loyaltyPoints ?? 0) >= loyalty.rewardThreshold && (
                    <button
                      type="button"
                      disabled={loyaltyBusy === client.id}
                      onClick={() => void loyaltyAct(client, "redeem")}
                      className="btn-primary btn-sm disabled:opacity-50"
                    >
                      {locale === "vi"
                        ? `Đổi perk (−${loyalty.rewardThreshold} điểm)`
                        : `Redeem reward (−${loyalty.rewardThreshold} pts)`}
                    </button>
                  )}
                  {loyalty.enabled && (
                    <button
                      type="button"
                      disabled={loyaltyBusy === client.id}
                      onClick={() => void loyaltyAct(client, "card-link")}
                      className="btn-ghost btn-sm disabled:opacity-50"
                    >
                      {client.hasLoyaltyCard
                        ? locale === "vi" ? "Link thẻ mới" : "New card link"
                        : locale === "vi" ? "Link thẻ điểm" : "Points card link"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void remove(client)}
                    className="btn-ghost btn-sm text-rose-dark"
                  >
                    {t.list.remove}
                  </button>
                    </div>
                  </details>
                </div>
                {loyaltyNotes[client.id] && (
                  <p className="mt-2 text-sm font-medium" role="status">{loyaltyNotes[client.id]}</p>
                )}
                {cardLinks[client.id] && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="break-all text-xs text-muted">{cardLinks[client.id]}</span>
                    <CopyButton
                      text={cardLinks[client.id]}
                      label={locale === "vi" ? "Copy link thẻ" : "Copy card link"}
                      className="btn-secondary btn-sm"
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {!showAllClients && visible.length > 10 && (
          <button type="button" onClick={() => setShowAllClients(true)} className="btn-secondary mt-3 min-h-12 w-full">
            {locale === "vi" ? `Xem tất cả ${visible.length} khách` : `Show all ${visible.length} clients`}
          </button>
        )}
        </div>
      )}
      <p className="text-xs text-muted">{t.footer}</p>
    </div>
  );
}
