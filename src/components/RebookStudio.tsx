"use client";

import { useMemo, useState } from "react";
import CopyButton from "@/components/CopyButton";
import JoinOfferPanel from "@/components/JoinOfferPanel";
import { useLocale } from "./LocaleProvider";
import { canMessageClient } from "@/lib/consent";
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
}

function dueInfo(client: RebookClient) {
  const due = new Date(`${client.lastVisit}T12:00:00`);
  due.setDate(due.getDate() + client.cycleDays);
  const days = Math.round((due.getTime() - Date.now()) / 86400000);
  // Already reminded recently: not due again for a week, so the owner
  // never nags the same client twice in a row.
  const contacted = client.lastContactedAt
    ? Date.now() - Date.parse(client.lastContactedAt) < 7 * 86400000
    : false;
  return { due, days: contacted ? Math.max(days, 7) : days };
}

interface ImportPreviewRow {
  line: number;
  status: "valid" | "duplicate" | "error";
  reason?: "missing_name" | "unclosed_quote" | "too_many";
  warnings: ("date_missing" | "date_invalid" | "no_phone")[];
  client?: { name: string; phone: string; service: string; lastVisit: string };
  raw: string;
}
interface ImportPreviewData {
  counts: { valid: number; duplicate: number; error: number; header: number };
  rows: ImportPreviewRow[];
  truncated: boolean;
}

export default function RebookStudio({
  initialClients,
}: {
  initialClients: RebookClient[];
}) {
  const { locale } = useLocale();
  const t = getRebookDictionary(locale);
  const [clients, setClients] = useState(initialClients);
  const [name, setName] = useState("");
  const [service, setService] = useState("");
  const [lastVisit, setLastVisit] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [cycleDays, setCycleDays] = useState(21);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [messages, setMessages] = useState<Record<number, string>>({});
  const [msgBusy, setMsgBusy] = useState<number>(0);
  const [importText, setImportText] = useState("");
  const [importBusy, setImportBusy] = useState(false);
  const [importResult, setImportResult] = useState("");
  const [importError, setImportError] = useState("");
  const [importPreview, setImportPreview] = useState<ImportPreviewData | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [segment, setSegment] = useState<RebookSegment>("all");
  const [channel, setChannel] = useState<RebookChannel>("sms");

  async function previewImport() {
    if (importBusy || !importText.trim()) return;
    setImportBusy(true);
    setImportResult("");
    setImportError("");
    setImportPreview(null);
    try {
      const res = await fetch("/api/clients/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: importText, cycleDays, mode: "preview" }),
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
    if (confirmBusy || !importPreview || importPreview.counts.valid === 0) return;
    setConfirmBusy(true);
    setImportError("");
    try {
      const res = await fetch("/api/clients/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: importText, cycleDays, mode: "confirm" }),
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
  const dueCount = sorted.filter((c) => dueInfo(c).days <= 3).length;
  const [now] = useState(() => new Date());
  const counts = useMemo(
    () => segmentCounts(sorted, channel, now),
    [sorted, channel, now],
  );
  const visible = useMemo(
    () => segmentClients(sorted, segment, channel, now),
    [sorted, segment, channel, now],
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
        body: JSON.stringify({ name, service, lastVisit, cycleDays }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.client) {
        setError(apiErrorText(locale, data, t.add.error));
        return;
      }
      setClients((prev) => [...prev, data.client as RebookClient]);
      setName("");
      setService("");
    } catch {
      setError(t.errors.network);
    } finally {
      setBusy(false);
    }
  }

  async function writeMessage(client: RebookClient) {
    if (msgBusy) return;
    setMsgBusy(client.id);
    setActionError("");
    try {
      const res = await fetch(`/api/clients/${client.id}/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.message) {
        setMessages((prev) => ({ ...prev, [client.id]: String(data.message) }));
      } else {
        setActionError(apiErrorText(locale, data, t.errors.actionFailed));
      }
    } catch {
      setActionError(t.errors.network);
    } finally {
      setMsgBusy(0);
    }
  }

  async function act(client: RebookClient, action: "contacted" | "booked") {
    setActionError("");
    try {
      const res = await fetch(`/api/clients/${client.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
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
        }
      } else {
        setActionError(apiErrorText(locale, data, t.errors.actionFailed));
      }
    } catch {
      setActionError(t.errors.network);
    }
  }

  async function remove(client: RebookClient) {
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
    segment === "all"
      ? sorted.filter((c) => dueInfo(c).days <= 3)
      : visible
  )
    .filter(
      (c) => hasChannelConsent(c, channel) && !isRecentlyContacted(c, now),
    )
    .slice(0, 10);
  const prepared = dueClients.filter((c) => messages[c.id]);

  async function prepareBatch() {
    if (batchBusy) return;
    setBatchBusy(true);
    setActionError("");
    // Sequential, bounded at 10 — no parallel AI burst, no queue needed.
    for (const client of dueClients) {
      if (messages[client.id]) continue;
      try {
        const res = await fetch(`/api/clients/${client.id}/message`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data?.message) {
          setMessages((prev) => ({ ...prev, [client.id]: String(data.message) }));
        }
      } catch {
        /* keep going; owner can retry individually */
      }
    }
    setBatchBusy(false);
  }

  const joinT = getJoinDictionary(locale).badge;
  return (
    <div className="space-y-8">
      <JoinOfferPanel />
      <header>
        <p className="eyebrow">{t.header.eyebrow}</p>
        <h1 className="page-title mt-2">
          {t.header.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          {t.header.body}
          {dueCount > 0 && (
            <span className="font-semibold text-ink">
              {" "}
              {t.header.dueNow(dueCount)}
            </span>
          )}
        </p>
      </header>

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
                ? "Chuẩn bị tất cả tin nhắn một lần. Bạn vẫn tự gửi và tự xác nhận đã liên hệ."
                : "Prepare every reminder at once. You still send them and confirm contact yourself."}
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

      {sorted.length > 0 && (
        <section aria-label={t.segments.aria} className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {REBOOK_SEGMENTS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={segment === value}
                onClick={() => setSegment(value)}
                className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-semibold transition duration-150 active:scale-[0.98] ${
                  segment === value
                    ? "border-gold bg-gold text-plum"
                    : "border-line bg-white text-ink hover:border-gold/60"
                }`}
              >
                {segmentLabel[value]} · {counts[value]}
              </button>
            ))}
            <span
              role="group"
              aria-label={t.segments.channelAria}
              className="ml-auto inline-flex overflow-hidden rounded-full border border-line"
            >
              {(["sms", "email"] as RebookChannel[]).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={channel === value}
                  onClick={() => setChannel(value)}
                  className={`min-h-11 px-4 py-2 text-sm font-semibold transition duration-150 ${
                    channel === value
                      ? "bg-plum text-white"
                      : "bg-white text-ink"
                  }`}
                >
                  {value === "sms" ? t.segments.sms : t.segments.email}
                </button>
              ))}
            </span>
          </div>
          <p className="text-xs text-muted">
            {segment === "no-consent" ? t.segments.noConsentHint : t.segments.hint}
          </p>
        </section>
      )}

      <details className="card p-5 sm:p-6">
        <summary className="cursor-pointer text-base font-semibold text-ink">
          {locale === "vi" ? "Thêm / nhập khách" : "Add / import clients"}
        </summary>
        <div className="mt-5 space-y-6">
      <section aria-label={t.add.aria}>
        <h2 className="text-lg font-semibold">{t.add.title}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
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
            <label className="label" htmlFor="client-service">
              {t.add.service}
            </label>
            <input
              id="client-service"
              className="input"
              value={service}
              maxLength={80}
              onChange={(e) => setService(e.target.value)}
              placeholder={t.add.servicePlaceholder}
            />
          </div>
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
          <div>
            <label className="label" htmlFor="client-cycle">
              {t.add.cycle}
            </label>
            <select
              id="client-cycle"
              className="input"
              value={cycleDays}
              onChange={(e) => setCycleDays(Number(e.target.value))}
            >
              <option value={14}>{t.add.cycleOptions.twoWeeks}</option>
              <option value={21}>{t.add.cycleOptions.threeWeeks}</option>
              <option value={28}>{t.add.cycleOptions.fourWeeks}</option>
            </select>
          </div>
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
        <textarea
          className="input mt-3 min-h-28"
          value={importText}
          maxLength={200000}
          onChange={(e) => { setImportText(e.target.value); setImportPreview(null); }}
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
                if (file) void file.text().then((text) => { setImportText(text); setImportPreview(null); });
              }}
            />
          </label>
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
                      ? [row.client.name, row.client.service, row.client.phone, row.client.lastVisit]
                          .filter(Boolean)
                          .join(" · ")
                      : row.raw}
                  </span>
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
                disabled={confirmBusy || importPreview.counts.valid === 0}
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

      {actionError && (
        <p className="text-sm text-rose-dark" role="alert">
          {actionError}
        </p>
      )}

        </div>
      </details>

      {sorted.length === 0 ? (
        <p className="card p-6 text-sm text-muted">{t.list.empty}</p>
      ) : visible.length === 0 ? (
        <p className="card p-6 text-sm text-muted">{t.segments.empty}</p>
      ) : (
        <ul className="space-y-3">
          {visible.map((client) => {
            const { due, days } = dueInfo(client);
            const dueNow = days <= 3;
            return (
              <li
                key={client.id}
                className={`card p-4 sm:p-5 ${dueNow ? "border-gold/50" : ""}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{client.name}</p>
                  <span className={dueNow ? "pill-rose" : "meta-line"}>
                    {days < 0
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
                        due.toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        }),
                      ),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {client.lastContactedAt && (
                    <p className="meta-line">{t.list.reminded}</p>
                  )}
                  <span className="meta-line">
                    {joinT[
                      (client.consentStatus as keyof typeof joinT) in joinT
                        ? (client.consentStatus as keyof typeof joinT)
                        : "unknown"
                    ]}
                    {client.discountCode ? ` · ${client.discountCode}` : ""}
                  </span>
                </div>
                {!canMessageClient(client.consentSms ?? "unknown") && (
                  <p className="mt-2 text-xs text-muted">{joinT.noConsentNote}</p>
                )}
                {messages[client.id] && (
                  <p
                    className="mt-3 rounded-2xl border border-line bg-white p-3 text-sm"
                    aria-live="polite"
                  >
                    {messages[client.id]}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => void writeMessage(client)}
                    disabled={msgBusy === client.id}
                    className="btn-primary btn-sm"
                  >
                    {msgBusy === client.id
                      ? t.list.writing
                      : t.list.writeReminder}
                  </button>
                  {messages[client.id] && (
                    <CopyButton
                      text={messages[client.id]}
                      label={t.list.copyText}
                      className="btn-secondary btn-sm"
                    />
                  )}
                  {messages[client.id] &&
                    client.phone &&
                    canMessageClient(client.consentSms ?? "unknown") && (
                    <a
                      href={`sms:${client.phone.replace(/[^+\d]/g, "")}&body=${encodeURIComponent(messages[client.id])}`}
                      className="btn-secondary btn-sm"
                    >
                      {locale === "vi" ? "Nhắn SMS ngay" : "Text now"}
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => void act(client, "contacted")}
                    className="btn-ghost btn-sm"
                  >
                    {t.list.markReminded}
                  </button>
                  <button
                    type="button"
                    onClick={() => void act(client, "booked")}
                    className="btn-ghost btn-sm"
                  >
                    {t.list.booked}
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(client)}
                    className="btn-ghost btn-sm ml-auto text-rose-dark"
                  >
                    {t.list.remove}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-xs text-muted">{t.footer}</p>
    </div>
  );
}
