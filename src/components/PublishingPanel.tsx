"use client";

import { useEffect, useState } from "react";
import { useLocale } from "./LocaleProvider";
import { getPublishingDictionary } from "@/lib/messages/publishing";
import type { ConnectedAccount, PublishJob } from "@/lib/publishing";

interface PublishState {
  configured: { meta: boolean; google: boolean };
  accounts: ConnectedAccount[];
  jobs: PublishJob[];
}

function formatWhen(iso: string, locale: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(locale === "vi" ? "vi-VN" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function PublishingPanel({
  isDemo,
  connectResult,
  initialState,
}: {
  isDemo: boolean;
  connectResult?: string;
  initialState: PublishState;
}) {
  const { locale } = useLocale();
  const t = getPublishingDictionary(locale);
  const [state, setState] = useState<PublishState>(initialState);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [rule, setRule] = useState({ enabled: false, autoApprove: false, hour: 10, confirmLeadHours: 2 });
  const [autoMsg, setAutoMsg] = useState("");
  const vi = locale === "vi";
  useEffect(() => {
    fetch("/api/publish/automation").then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d?.rule) setRule(d.rule); }).catch(() => undefined);
  }, []);
  async function saveRule(next: typeof rule) {
    setRule(next);
    await fetch("/api/publish/automation", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) });
  }
  async function autoAction(action: string) {
    setBusyId(-1); setAutoMsg("");
    try {
      const res = await fetch("/api/publish/automation", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
      const d = await res.json().catch(() => null);
      setAutoMsg(res.ok
        ? (action === "approve_all"
            ? (vi ? `Đã duyệt ${d.approved} bài.` : `Approved ${d.approved} posts.`)
            : (vi ? `Đã xếp ${d.queued} bài${d.autoApproved ? " và tự duyệt theo quy tắc" : ", chờ bạn duyệt một lần"}.` : `Queued ${d.queued} posts${d.autoApproved ? ", auto-approved by your rule" : ", waiting for one approval"}.`))
        : (d?.message || (vi ? "Chưa làm được, thử lại nhé." : "Could not do that yet.")));
      await load();
    } finally { setBusyId(null); }
  }

  async function load() {
    try {
      const res = await fetch("/api/publish/accounts");
      if (res.ok) setState((await res.json()) as PublishState);
    } catch {
      // Panel stays in its loading state; copy-and-post is unaffected.
    }
  }

  async function disconnect(accountId: number) {
    if (!window.confirm(t.confirmDisconnect)) return;
    setBusyId(accountId);
    try {
      await fetch(`/api/publish/accounts/${accountId}`, { method: "DELETE" });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  async function actOnJob(jobId: number, action: "approve" | "cancel") {
    setBusyId(jobId);
    try {
      await fetch(`/api/publish/jobs/${jobId}/approve`, {
        method: action === "approve" ? "POST" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: action === "approve" ? "{}" : undefined,
      });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  const anyConfigured = state?.configured.meta || state?.configured.google;

  return (
    <div className="card space-y-5">
      <div>
        <h2 className="text-xl font-semibold">{t.title}</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">{t.body}</p>
      </div>

      {connectResult && t.connectResult[connectResult] && (
        <p
          role="status"
          className="rounded-2xl border border-line bg-cream px-4 py-3 text-sm text-ink"
        >
          {t.connectResult[connectResult]}
        </p>
      )}

      {isDemo ? (
        <p className="text-sm text-muted">{t.demoNote}</p>
      ) : !anyConfigured ? (
        <p className="rounded-2xl border border-line bg-cream px-4 py-3 text-sm text-muted">
          {t.notConfigured}
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {state.configured.meta && (
            <a href="/api/publish/connect/meta/start" className="btn-primary btn-sm">
              {t.connectMeta}
            </a>
          )}
          {state.configured.google && (
            <a href="/api/publish/connect/google/start" className="btn-secondary btn-sm">
              {t.connectGoogle}
            </a>
          )}
        </div>
      )}

      {state.accounts.length > 0 && (
        <ul className="space-y-2">
          {state.accounts.map((account) => (
            <li
              key={account.id}
              className="flex flex-wrap items-center gap-2 rounded-2xl border border-line px-4 py-3"
            >
              <span className="pill-rose">{t.channels[account.channel]}</span>
              <span className="font-semibold">{account.displayName}</span>
              <span className="text-xs text-muted">{t.connected}</span>
              <button
                type="button"
                disabled={busyId === account.id}
                onClick={() => void disconnect(account.id)}
                className="btn-ghost btn-sm ml-auto text-rose-dark"
              >
                {busyId === account.id ? t.disconnecting : t.disconnect}
              </button>
            </li>
          ))}
        </ul>
      )}

      {!isDemo && (
        <div className="rounded-2xl border border-gold/40 bg-cream p-4">
          <h3 className="font-semibold">{vi ? "Tự động hoá" : "Automation"}</h3>
          <p className="mt-1 text-sm text-muted">
            {vi
              ? "Bật một lần: AI xếp lịch đăng cả tuần theo kênh đã kết nối. Bài nào cũng xem/huỷ được trước giờ đăng, tắt tự động một chạm."
              : "Turn on once: AI queues the whole week on your connected channels. Every post can be reviewed or cancelled before it goes out; turn automation off in one tap."}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={rule.enabled ? "btn-primary btn-sm" : "btn-secondary btn-sm"}
              onClick={() => void saveRule({ ...rule, enabled: !rule.enabled })}>
              {rule.enabled ? (vi ? "Tự động: BẬT — chạm để tắt" : "Automation: ON — tap to turn off") : (vi ? "Bật tự động" : "Turn automation on")}
            </button>
            <button type="button" disabled={!rule.enabled} className={rule.autoApprove ? "btn-primary btn-sm" : "btn-secondary btn-sm"}
              onClick={() => void saveRule({ ...rule, autoApprove: !rule.autoApprove })}>
              {vi ? "Cho phép tự đăng không cần hỏi" : "Allow auto-posting without asking"}
            </button>
            <button type="button" disabled={busyId === -1} className="btn-primary btn-sm" onClick={() => void autoAction("queue_week")}>
              {vi ? "Xếp lịch cả tuần (1 chạm)" : "Queue my week (1 tap)"}
            </button>
            <button type="button" disabled={busyId === -1} className="btn-secondary btn-sm" onClick={() => void autoAction("approve_all")}>
              {vi ? "Duyệt tất cả" : "Approve all"}
            </button>
          </div>
          {autoMsg && <p role="status" className="mt-2 text-sm text-gold">{autoMsg}</p>}
        </div>
      )}

      <div>
        <h3 className="font-semibold">{t.queueTitle}</h3>
        {state.jobs.length === 0 ? (
          <p className="mt-1 text-sm text-muted">{t.queueEmpty}</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {state.jobs.map((job) => (
              <li key={job.id} className="rounded-2xl border border-line px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="pill-rose">{t.channels[job.channel]}</span>
                  <span className="text-xs font-semibold">{t.status[job.status]}</span>
                  {job.scheduledAt && job.status === "approved" && (
                    <span className="text-xs text-muted">
                      {job.attempts > 0
                        ? t.retryAt(formatWhen(job.scheduledAt, locale), job.attempts)
                        : t.scheduledFor(formatWhen(job.scheduledAt, locale))}
                    </span>
                  )}
                  {job.publishedAt && (
                    <span className="text-xs text-muted">
                      {t.postedAt(formatWhen(job.publishedAt, locale))}
                    </span>
                  )}
                </div>
                <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm text-muted">
                  {job.body}
                </p>
                {job.error && (
                  <p className="mt-1 text-xs text-rose-dark" role="alert">
                    {job.error}
                  </p>
                )}
                {(job.status === "pending_approval" || job.status === "failed") && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busyId === job.id}
                      onClick={() => void actOnJob(job.id, "approve")}
                      className="btn-primary btn-sm"
                    >
                      {job.status === "failed"
                        ? t.retry
                        : job.scheduledAt
                          ? t.approveScheduled
                          : t.approve}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === job.id}
                      onClick={() => void actOnJob(job.id, "cancel")}
                      className="btn-ghost btn-sm"
                    >
                      {t.cancel}
                    </button>
                  </div>
                )}
                {job.status === "approved" && (
                  <div className="mt-3">
                    <button
                      type="button"
                      disabled={busyId === job.id}
                      onClick={() => void actOnJob(job.id, "cancel")}
                      className="btn-ghost btn-sm"
                    >
                      {t.cancel}
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
