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
  const [rule, setRule] = useState({ enabled: false, autoApprove: false, hour: 10, confirmLeadHours: 2, timeZone: "", consentAt: "" });
  const [consentFor, setConsentFor] = useState<null | "meta" | "google" | "automation" | "autoApprove">(null);
  const [autoMsg, setAutoMsg] = useState("");
  const vi = locale === "vi";
  useEffect(() => {
    fetch("/api/publish/automation").then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d?.rule) setRule(d.rule); }).catch(() => undefined);
  }, []);
  async function saveRule(next: typeof rule, consent = false) {
    const prev = rule;
    setRule(next);
    try {
      const res = await fetch("/api/publish/automation", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...next, consent, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }) });
      const d = await res.json().catch(() => null);
      if (!res.ok) { setRule(prev); setAutoMsg(d?.message || (vi ? "Chưa lưu được, thử lại nhé." : "Could not save — try again.")); return; }
      if (d?.rule) setRule(d.rule);
      setAutoMsg("");
    } catch { setRule(prev); setAutoMsg(vi ? "Chưa lưu được, thử lại nhé." : "Could not save — try again."); }
  }
  function askConsent(kind: "meta" | "google" | "automation" | "autoApprove") { setConsentFor(kind); }
  function grantConsent() {
    const kind = consentFor; setConsentFor(null);
    if (kind === "meta" || kind === "google") { window.location.href = `/api/publish/connect/${kind}/start`; }
    else if (kind === "automation") void saveRule({ ...rule, enabled: true }, true);
    else if (kind === "autoApprove") void saveRule({ ...rule, enabled: true, autoApprove: true }, true);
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
            <button type="button" onClick={() => askConsent("meta")} className="btn-primary btn-sm">
              {t.connectMeta}
            </button>
          )}
          {state.configured.google && (
            <button type="button" onClick={() => askConsent("google")} className="btn-secondary btn-sm">
              {t.connectGoogle}
            </button>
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
            <button type="button" aria-pressed={rule.enabled} className={rule.enabled ? "btn-primary btn-sm" : "btn-secondary btn-sm"}
              onClick={() => (rule.enabled ? void saveRule({ ...rule, enabled: false, autoApprove: false }) : rule.consentAt ? void saveRule({ ...rule, enabled: true }) : askConsent("automation"))}>
              {rule.enabled ? (vi ? "Tự động: BẬT — chạm để tắt" : "Automation: ON — tap to turn off") : (vi ? "Bật tự động" : "Turn automation on")}
            </button>
            <button type="button" aria-pressed={rule.autoApprove} className={rule.autoApprove ? "btn-primary btn-sm" : "btn-secondary btn-sm"}
              onClick={() => (rule.autoApprove ? void saveRule({ ...rule, autoApprove: false }) : askConsent("autoApprove"))}>
              {rule.autoApprove ? (vi ? "Tự đăng không cần hỏi: BẬT — chạm để tắt" : "Auto-post without asking: ON — tap to turn off") : (vi ? "Cho phép tự đăng không cần hỏi" : "Allow auto-posting without asking")}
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

      {consentFor && (
        <div role="dialog" aria-modal="true" className="rounded-2xl border border-gold/60 bg-cream p-4">
          <h3 className="font-semibold">{vi ? "Bạn có đồng ý cấp quyền không?" : "Do you agree to grant access?"}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
            <li>{vi ? "Bạn cấp quyền đăng bài lên kênh của tiệm (Facebook Page/Instagram hoặc Google Business Profile) — Polisha chỉ đăng nội dung bạn đã duyệt, hoặc tự đăng nếu bạn bật riêng lựa chọn đó." : "You grant posting access to your salon channels (Facebook Page/Instagram or Google Business Profile) — Polisha only posts content you approved, or auto-posts only if you separately turn that on."}</li>
            <li>{vi ? "Mặc định: web gửi email xác nhận trước giờ đăng, bạn duyệt mới đăng. Không phản hồi thì không đăng." : "By default we email you before posting and only post after you approve. No reply, no post."}</li>
            <li>{vi ? "Thu hồi bất cứ lúc nào: bấm Ngắt kết nối ở đây, hoặc gỡ quyền trong Facebook/Google. Token được mã hoá, không ai xem được." : "Revoke anytime: tap Disconnect here, or remove access in Facebook/Google. Tokens are encrypted and never shown."}</li>
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-primary btn-sm" onClick={grantConsent}>{vi ? "Đồng ý, tiếp tục" : "I agree, continue"}</button>
            <button type="button" className="btn-ghost btn-sm" onClick={() => setConsentFor(null)}>{vi ? "Chưa đồng ý" : "Not now"}</button>
          </div>
        </div>
      )}

      {!isDemo && state.accounts.length === 0 && (
        <p className="text-sm text-muted">{vi ? "Để tự đăng, còn thiếu: kết nối ít nhất một kênh ở trên. Instagram còn cần ảnh JPG cho mỗi bài." : "To auto-post, still missing: connect at least one channel above. Instagram also needs a JPG photo per post."}</p>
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
