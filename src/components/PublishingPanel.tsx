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
  const [rule, setRule] = useState({
    enabled: false, autoApprove: false, hour: 10, confirmLeadHours: 2,
    timeZone: "", consentAt: "", defaultAccountIds: [] as number[],
    lastWeeklyKey: "", lastWeeklyStatus: "", lastWeeklyAt: "",
    lastWeeklyQueued: 0, lastWeeklyIgSkipped: 0,
  });
  const [mediaAvailable, setMediaAvailable] = useState(0);
  const [instagramNeedsPhoto, setInstagramNeedsPhoto] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [ruleLoaded, setRuleLoaded] = useState(false);
  const [consentFor, setConsentFor] = useState<null | "meta" | "google" | "automation" | "autoApprove">(null);
  const [autoMsg, setAutoMsg] = useState("");
  const vi = locale === "vi";
  function applyAutomation(d: {
    rule?: typeof rule; mediaAvailable?: number; instagramNeedsPhoto?: boolean;
  } | null) {
    if (d?.rule) setRule(d.rule);
    if (typeof d?.mediaAvailable === "number") setMediaAvailable(d.mediaAvailable);
    if (typeof d?.instagramNeedsPhoto === "boolean") setInstagramNeedsPhoto(d.instagramNeedsPhoto);
  }
  async function loadAutomation() {
    try {
      const res = await fetch("/api/publish/automation");
      if (res.ok) applyAutomation(await res.json());
    } catch {
      // Status line stays as-is; queue actions still report their result.
    }
  }
  useEffect(() => {
    fetch("/api/publish/automation").then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.rule) setRule(d.rule);
        if (typeof d?.mediaAvailable === "number") setMediaAvailable(d.mediaAvailable);
        if (typeof d?.instagramNeedsPhoto === "boolean") setInstagramNeedsPhoto(d.instagramNeedsPhoto);
      }).catch(() => undefined)
      .finally(() => setRuleLoaded(true));
  }, []);
  async function saveRule(
    next: typeof rule,
    consent: { scheduled?: boolean; autonomous?: boolean } = {},
  ) {
    const prev = rule;
    setRule(next);
    try {
      const res = await fetch("/api/publish/automation", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...next, consentScheduled: consent.scheduled === true, consentAutonomous: consent.autonomous === true, timeZone: next.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone }) });
      const d = await res.json().catch(() => null);
      if (!res.ok) { setRule(prev); setAutoMsg(d?.message || (vi ? "Chưa lưu được, thử lại nhé." : "Could not save — try again.")); return; }
      applyAutomation(d);
      setAutoMsg("");
    } catch { setRule(prev); setAutoMsg(vi ? "Chưa lưu được, thử lại nhé." : "Could not save — try again."); }
  }
  function askConsent(kind: "meta" | "google" | "automation" | "autoApprove") { setConsentFor(kind); }
  function grantConsent() {
    const kind = consentFor; setConsentFor(null);
    if (kind === "meta" || kind === "google") return; // consent dialog renders a real OAuth link
    else if (kind === "automation") void saveRule({ ...rule, enabled: true }, { scheduled: true });
    else if (kind === "autoApprove") void saveRule({ ...rule, enabled: true, autoApprove: true }, { scheduled: true, autonomous: true });
  }
  const connectedAccounts = state.accounts.filter((a) => a.status === "connected");
  const pendingAccounts = state.accounts.filter((a) => a.status === "pending_selection");
  // Selection checkboxes start UNCHECKED: the owner picks explicitly.
  const [pickedIds, setPickedIds] = useState<number[]>([]);
  const [selectionBusy, setSelectionBusy] = useState(false);
  async function submitSelection(action: "confirm" | "cancel") {
    const grantId = pendingAccounts[0]?.grantId;
    if (!grantId || selectionBusy) return;
    setSelectionBusy(true);
    try {
      const res = await fetch("/api/publish/accounts/selection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          grantId,
          accountIds: action === "confirm" ? pickedIds : [],
        }),
      });
      if (res.ok) {
        const chosen = [...pickedIds];
        setPickedIds([]);
        await load();
        if (action === "confirm" && chosen.length) {
          // Channels the owner just explicitly picked become the automation
          // default too — no second round of ticking the same boxes.
          // Automation itself stays off until its own consent.
          await saveRule({
            ...rule,
            defaultAccountIds: [...new Set([...rule.defaultAccountIds, ...chosen])],
          });
        } else {
          await loadAutomation();
        }
      }
    } finally {
      setSelectionBusy(false);
    }
  }
  // Explicit selection only: empty means the owner has not picked yet.
  const selectedIds = connectedAccounts.filter((a) => rule.defaultAccountIds.includes(a.id)).map((a) => a.id);
  function toggleAccount(accountId: number) {
    const next = selectedIds.includes(accountId)
      ? selectedIds.filter((id) => id !== accountId)
      : [...selectedIds, accountId];
    void saveRule({ ...rule, defaultAccountIds: next });
  }
  async function uploadPhotos(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true); setAutoMsg("");
    let added = 0;
    try {
      for (const file of [...files].slice(0, 14)) {
        const form = new FormData();
        form.set("photo", file);
        const res = await fetch("/api/publish/media", { method: "POST", body: form });
        if (res.ok) added += 1;
      }
      setAutoMsg(added
        ? (vi ? `Đã thêm ${added} ảnh vào thư viện cho Instagram.` : `Added ${added} photo(s) to your Instagram library.`)
        : (vi ? "Chưa tải được ảnh — dùng JPG/PNG/WebP/HEIC dưới 8 MB nhé." : "Could not upload — use JPG/PNG/WebP/HEIC under 8 MB."));
      await loadAutomation();
    } finally { setUploading(false); }
  }
  const pendingJobs = state.jobs.filter((job) => job.status === "pending_approval");
  async function autoAction(action: string) {
    if (action === "approve_all") {
      if (!pendingJobs.length) {
        setAutoMsg(vi ? "Không có bài nào đang chờ duyệt." : "No posts are waiting for approval.");
        return;
      }
      const preview = pendingJobs.slice(0, 3).map((job) =>
        `• ${t.channels[job.channel]}${job.scheduledAt ? ` · ${formatWhen(job.scheduledAt, locale)}` : ""}: ${job.body.replace(/\s+/g, " ").slice(0, 90)}`,
      ).join("\n");
      const ok = window.confirm(vi
        ? `Duyệt đúng ${pendingJobs.length} bài đang chờ này?\n\n${preview}${pendingJobs.length > 3 ? `\n… và ${pendingJobs.length - 3} bài nữa trong hàng đợi bên dưới.` : ""}`
        : `Approve exactly these ${pendingJobs.length} waiting post(s)?\n\n${preview}${pendingJobs.length > 3 ? `\n… and ${pendingJobs.length - 3} more in the queue below.` : ""}`);
      if (!ok) return;
    }
    if (action === "queue_week" && !selectedIds.length) {
      setAutoMsg(vi ? "Kết nối Facebook, Instagram hoặc Google trước nhé." : "Connect Facebook, Instagram or Google first.");
      return;
    }
    setBusyId(-1); setAutoMsg("");
    try {
      const res = await fetch("/api/publish/automation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action === "queue_week" ? { action, accountIds: selectedIds } : action === "approve_all" ? { action, confirm: true, jobIds: pendingJobs.map((job) => job.id) } : { action }),
      });
      const d = await res.json().catch(() => null);
      const igNote = d?.igSkipped
        ? (vi ? ` Instagram bỏ qua ${d.igSkipped} bài vì thiếu ảnh trong thư viện.` : ` Instagram skipped ${d.igSkipped} post(s) — no photo left in your library.`)
        : "";
      setAutoMsg(res.ok
        ? (action === "approve_all"
            ? (vi ? `Đã duyệt ${d.approved} bài.` : `Approved ${d.approved} posts.`)
            : (vi ? `Đã xếp ${d.queued} bài${d.autoApproved ? " và tự duyệt theo quy tắc" : ", chờ bạn duyệt một lần"}.${igNote}` : `Queued ${d.queued} posts${d.autoApproved ? ", auto-approved by your rule" : ", waiting for one approval"}.${igNote}`))
        : (d?.message || (vi ? "Chưa làm được, thử lại nhé." : "Could not do that yet.")));
      await load();
      await loadAutomation();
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

  async function disconnect(accountId: number, scope: "channel" | "grant" = "channel") {
    if (!window.confirm(t.confirmDisconnect)) return;
    setBusyId(accountId);
    try {
      const res = await fetch(
        `/api/publish/accounts/${accountId}${scope === "grant" ? "?scope=grant" : ""}`,
        { method: "DELETE" },
      );
      const d = await res.json().catch(() => null);
      if (!res.ok && d?.message) setAutoMsg(d.message);
      else if (d?.revokeUnconfirmed)
        setAutoMsg(vi
          ? "Đã ngắt kết nối ở Polisha; chưa xác nhận được thu hồi phía Facebook/Google — bạn có thể gỡ quyền thêm trong cài đặt của họ."
          : "Disconnected in Polisha; provider-side revoke was not confirmed — you can also remove access in Facebook/Google settings.");
      await load();
      await loadAutomation();
    } finally {
      setBusyId(null);
    }
  }

  async function actOnJob(
    jobId: number,
    action: "approve" | "cancel" | "reconcile_live" | "reconcile_missing",
  ) {
    setBusyId(jobId);
    try {
      if (action === "reconcile_live" || action === "reconcile_missing") {
        await fetch(`/api/publish/jobs/${jobId}/reconcile`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            outcome: action === "reconcile_live" ? "live" : "missing",
          }),
        });
      } else {
        await fetch(`/api/publish/jobs/${jobId}/approve`, {
          method: action === "approve" ? "POST" : "DELETE",
          headers: { "Content-Type": "application/json" },
          body: action === "approve" ? "{}" : undefined,
        });
      }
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

      {pendingAccounts.length > 0 && (
        <fieldset className="rounded-2xl border border-gold/60 bg-cream p-4">
          <legend className="px-1 font-semibold">
            {vi ? "Chọn kênh Polisha được đăng" : "Pick the channels Polisha may post to"}
          </legend>
          <p className="text-sm text-muted">
            {vi
              ? "Chỉ kênh bạn tick và xác nhận mới được kết nối. Kênh không chọn sẽ bị xoá, không lưu token. Lựa chọn hết hạn sau 30 phút."
              : "Only channels you tick and confirm get connected. Unchosen channels are deleted and their tokens are not kept. This selection expires in 30 minutes."}
          </p>
          <div className="mt-3 space-y-2">
            {pendingAccounts.map((account) => (
              <label
                key={account.id}
                className="flex cursor-pointer items-center gap-2 rounded-2xl border border-line bg-cream px-4 py-3 text-sm text-ink"
              >
                <input
                  type="checkbox"
                  checked={pickedIds.includes(account.id)}
                  onChange={() =>
                    setPickedIds((prev) =>
                      prev.includes(account.id)
                        ? prev.filter((id) => id !== account.id)
                        : [...prev, account.id],
                    )
                  }
                  className="h-4 w-4 accent-current"
                />
                <span className="pill-rose">{t.channels[account.channel]}</span>
                <span className="font-semibold">{account.displayName}</span>
              </label>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={selectionBusy || pickedIds.length === 0}
              onClick={() => void submitSelection("confirm")}
              className="btn-primary btn-sm"
            >
              {vi ? "Kết nối kênh đã chọn" : "Connect selected channels"}
            </button>
            <button
              type="button"
              disabled={selectionBusy}
              onClick={() => void submitSelection("cancel")}
              className="btn-ghost btn-sm"
            >
              {vi ? "Huỷ, không kết nối kênh nào" : "Cancel — connect none"}
            </button>
          </div>
        </fieldset>
      )}

      {connectedAccounts.length > 0 && (
        <ul className="space-y-2">
          {connectedAccounts.map((account) => (
            <li
              key={account.id}
              className="flex flex-wrap items-center gap-2 rounded-2xl border border-line px-4 py-3"
            >
              <span className="pill-rose">{t.channels[account.channel]}</span>
              <span className="font-semibold">{account.displayName}</span>
              <span className="text-xs text-muted">{t.connected}</span>
              <span className="ml-auto flex flex-wrap gap-1">
                <button
                  type="button"
                  disabled={busyId === account.id}
                  onClick={() => void disconnect(account.id)}
                  className="btn-ghost btn-sm text-rose-dark"
                >
                  {busyId === account.id ? t.disconnecting : t.disconnect}
                </button>
                {account.grantId &&
                  connectedAccounts.some(
                    (a) => a.grantId === account.grantId && a.id !== account.id,
                  ) && (
                    <button
                      type="button"
                      disabled={busyId === account.id}
                      onClick={() => void disconnect(account.id, "grant")}
                      className="btn-ghost btn-sm text-rose-dark"
                    >
                      {vi ? "Ngắt toàn bộ quyền này" : "Disconnect whole grant"}
                    </button>
                  )}
              </span>
            </li>
          ))}
        </ul>
      )}

      {!isDemo && (
        <div className="rounded-2xl border border-gold/40 bg-cream p-4">
          <h3 className="font-semibold">{vi ? "Tự động hoá" : "Automation"}</h3>
          <p className="mt-1 text-sm text-muted">
            {vi
              ? "Bật một lần: mỗi tuần AI tự sinh lịch bài mới và xếp vào hàng đợi trên kênh bạn chọn. Mặc định web gửi email xác nhận, bạn duyệt mới đăng; bài nào cũng xem/huỷ được trước giờ đăng, tắt tự động một chạm."
              : "Turn on once: every week AI drafts a fresh week and queues it on the channels you pick. By default we email you to approve before posting; every post can be reviewed or cancelled, and automation turns off in one tap."}
          </p>
          {connectedAccounts.length > 0 && (
            <fieldset className="mt-3">
              <legend className="text-sm font-semibold">
                {vi ? "Kênh mặc định cho tự động hoá" : "Default channels for automation"}
              </legend>
              <p className="mt-1 text-xs text-muted">
                {vi
                  ? "Chọn đúng Page/chi nhánh sẽ đăng — lựa chọn này dùng cho cả tuần tự sinh và nút xếp lịch cả tuần."
                  : "Pick the exact Page/location that posts — this choice drives both the auto-generated week and Queue my week."}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {connectedAccounts.map((account) => (
                  <label
                    key={account.id}
                    className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-cream px-3 py-2 text-sm text-ink"
                  >
                    <input
                      type="checkbox"
                      disabled={!ruleLoaded}
                      checked={selectedIds.includes(account.id)}
                      onChange={() => toggleAccount(account.id)}
                      className="h-4 w-4 accent-current"
                    />
                    <span className="pill-rose">{t.channels[account.channel]}</span>
                    <span className="font-semibold">{account.displayName}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {connectedAccounts.some((a) => a.channel === "instagram") && (
            <div className="mt-3 rounded-2xl border border-line bg-cream px-4 py-3">
              <p className="text-sm text-ink">
                {vi
                  ? `Ảnh Instagram sẵn trong thư viện: ${mediaAvailable}. Mỗi bài Instagram dùng một ảnh.`
                  : `Instagram photos ready in your library: ${mediaAvailable}. Each Instagram post uses one photo.`}
              </p>
              {instagramNeedsPhoto && (
                <p role="alert" className="mt-1 text-sm font-semibold text-ink">
                  {vi
                    ? "Instagram sẽ bị bỏ qua khi xếp lịch vì chưa có ảnh. Tải ảnh lên để Instagram được xếp cùng tuần."
                    : "Instagram will be skipped when queueing — no photos yet. Add photos so Instagram joins the week."}
                </p>
              )}
              <label className="btn-secondary btn-sm mt-2 inline-flex cursor-pointer">
                {uploading
                  ? (vi ? "Đang tải ảnh…" : "Uploading…")
                  : (vi ? "Thêm ảnh cho Instagram" : "Add Instagram photos")}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
                  multiple
                  className="sr-only"
                  disabled={uploading}
                  onChange={(e) => { void uploadPhotos(e.target.files); e.target.value = ""; }}
                />
              </label>
            </div>
          )}
          {rule.lastWeeklyStatus && (
            <p role="status" className="mt-3 text-sm text-muted">
              {rule.lastWeeklyStatus === "queued" && (vi
                ? `Tuần tự sinh gần nhất (${rule.lastWeeklyKey}): đã xếp ${rule.lastWeeklyQueued} bài${rule.lastWeeklyIgSkipped ? `, Instagram bỏ qua ${rule.lastWeeklyIgSkipped} bài vì thiếu ảnh` : ""}.`
                : `Last auto-generated week (${rule.lastWeeklyKey}): ${rule.lastWeeklyQueued} posts queued${rule.lastWeeklyIgSkipped ? `, Instagram skipped ${rule.lastWeeklyIgSkipped} for missing photos` : ""}.`)}
              {rule.lastWeeklyStatus === "quota_reached" && (vi
                ? "Tuần tự sinh đang chờ: đã hết lượt tạo nội dung của gói tháng này. Sang tháng mới hoặc nâng gói, tự động hoá sẽ sinh tiếp."
                : "Auto-week is waiting: this month's generation quota is used up. It resumes next month or after upgrading.")}
              {rule.lastWeeklyStatus === "no_channel" && (vi
                ? "Tuần tự sinh đang chờ: chưa có kênh nào được chọn/kết nối. Kết nối và chọn kênh ở trên nhé."
                : "Auto-week is waiting: no selected channel is connected. Connect and pick a channel above.")}
              {rule.lastWeeklyStatus === "instagram_needs_photo" && (vi
                ? "Tuần tự sinh đang chờ ảnh Instagram: thêm ảnh vào thư viện ở trên, hệ thống sẽ sinh và xếp lịch ngay."
                : "Auto-week is waiting for Instagram photos: add photos above and it will generate and queue right away.")}
              {rule.lastWeeklyStatus === "generating" && (vi
                ? "Đang sinh lịch bài tuần mới…"
                : "Generating your new week…")}
              {rule.lastWeeklyStatus === "generation_failed" && (vi
                ? "Sinh tuần mới chưa thành công, hệ thống sẽ tự thử lại. Bài cũ trong hàng đợi không bị ảnh hưởng."
                : "Generating the new week did not finish; we will retry automatically. Queued posts are unaffected.")}
            </p>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <label className="text-sm font-semibold">
              {vi ? "Giờ đăng" : "Post hour"}
              <select className="input mt-1" disabled={!ruleLoaded} value={rule.hour}
                onChange={(e) => void saveRule({ ...rule, hour: Number(e.target.value) })}>
                {[6,7,8,9,10,11,12,13,14,15,16,17,18,19,20].map((hour) => (
                  <option key={hour} value={hour}>{hour}:00</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              {vi ? "Email duyệt trước" : "Approval email lead"}
              <select className="input mt-1" disabled={!ruleLoaded} value={rule.confirmLeadHours}
                onChange={(e) => void saveRule({ ...rule, confirmLeadHours: Number(e.target.value) })}>
                {[1,2,4,12,24].map((hours) => (
                  <option key={hours} value={hours}>{vi ? `${hours} giờ` : `${hours}h`}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              {vi ? "Múi giờ tiệm" : "Salon time zone"}
              <select className="input mt-1" disabled={!ruleLoaded} value={rule.timeZone || "America/Chicago"}
                onChange={(e) => void saveRule({ ...rule, timeZone: e.target.value })}>
                {[...new Set([rule.timeZone, "America/New_York", "America/Chicago", "America/Denver", "America/Phoenix", "America/Los_Angeles", "America/Anchorage", "Pacific/Honolulu"].filter(Boolean))].map((zone) => (
                  <option key={zone} value={zone}>{zone}</option>
                ))}
              </select>
            </label>
          </div>
          <p className="mt-2 text-xs text-muted">
            {vi
              ? "Bài hẹn giờ đăng khi bộ chạy nền của máy chủ kiểm tra mỗi phút. Nếu chưa cấu hình bộ chạy nền/kênh thật, bài vẫn nằm trong hàng đợi và không tự đăng."
              : "Scheduled posts go out when the server runner checks every minute. Without the runner/provider configured, posts stay queued and do not post themselves."}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" disabled={!ruleLoaded} aria-pressed={rule.enabled} className={rule.enabled ? "btn-primary btn-sm" : "btn-secondary btn-sm"}
              onClick={() => (rule.enabled ? void saveRule({ ...rule, enabled: false, autoApprove: false }) : rule.consentAt ? void saveRule({ ...rule, enabled: true }) : askConsent("automation"))}>
              {rule.enabled ? (vi ? "Tự động: BẬT — chạm để tắt" : "Automation: ON — tap to turn off") : (vi ? "Bật tự động" : "Turn automation on")}
            </button>
            <button type="button" disabled={!ruleLoaded} aria-pressed={rule.autoApprove} className={rule.autoApprove ? "btn-primary btn-sm" : "btn-secondary btn-sm"}
              onClick={() => (rule.autoApprove ? void saveRule({ ...rule, autoApprove: false }) : askConsent("autoApprove"))}>
              {rule.autoApprove ? (vi ? "Tự đăng không cần hỏi: BẬT — chạm để tắt" : "Auto-post without asking: ON — tap to turn off") : (vi ? "Cho phép tự đăng không cần hỏi" : "Allow auto-posting without asking")}
            </button>
            <button type="button" disabled={!ruleLoaded || busyId === -1} className="btn-primary btn-sm" onClick={() => void autoAction("queue_week")}>
              {vi ? "Xếp lịch cả tuần (1 chạm)" : "Queue my week (1 tap)"}
            </button>
            <button type="button" disabled={busyId === -1 || pendingJobs.length === 0} className="btn-secondary btn-sm disabled:cursor-not-allowed disabled:opacity-50" onClick={() => void autoAction("approve_all")}>
              {vi ? `Duyệt ${pendingJobs.length} bài đang chờ` : `Approve ${pendingJobs.length} waiting`}
            </button>
          </div>
          {autoMsg && <p role="status" className="mt-2 text-sm text-gold">{autoMsg}</p>}
        </div>
      )}

      {consentFor && (
        <div
          role="dialog"
          aria-labelledby="publish-consent-title"
          ref={(el) => el?.focus({ preventScroll: true })}
          tabIndex={-1}
          className="rounded-2xl border border-gold/60 bg-cream p-4 focus:outline-none"
        >
          <h3 id="publish-consent-title" className="font-semibold">{vi ? "Bạn có đồng ý cấp quyền không?" : "Do you agree to grant access?"}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
            <li>{vi ? "Bạn cấp quyền đăng bài lên kênh của tiệm (Facebook Page/Instagram hoặc Google Business Profile) — Polisha chỉ đăng nội dung bạn đã duyệt, hoặc tự đăng nếu bạn bật riêng lựa chọn đó." : "You grant posting access to your salon channels (Facebook Page/Instagram or Google Business Profile) — Polisha only posts content you approved, or auto-posts only if you separately turn that on."}</li>
            <li>{vi ? "Mặc định: web gửi email xác nhận trước giờ đăng, bạn duyệt mới đăng. Không phản hồi thì không đăng." : "By default we email you before posting and only post after you approve. No reply, no post."}</li>
            <li>{vi ? "Khi bật tự động hoá, mỗi tuần AI tự sinh lịch bài mới (tính vào lượt tạo nội dung của gói) và xếp vào hàng đợi chờ duyệt trên kênh bạn chọn; Instagram chỉ xếp khi thư viện có ảnh." : "With automation on, AI drafts a fresh week each week (counts toward your plan's generations) and queues it for approval on your chosen channels; Instagram queues only when your library has photos."}</li>
            <li>{vi ? "Thu hồi bất cứ lúc nào: bấm Ngắt kết nối ở đây, hoặc gỡ quyền trong Facebook/Google. Token được mã hoá, không ai xem được." : "Revoke anytime: tap Disconnect here, or remove access in Facebook/Google. Tokens are encrypted and never shown."}</li>
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            {consentFor === "meta" || consentFor === "google" ? (
              <a href={`/api/publish/connect/${consentFor}/start`} className="btn-primary btn-sm">
                {vi ? "Đồng ý, tiếp tục" : "I agree, continue"}
              </a>
            ) : (
              <button type="button" className="btn-primary btn-sm" onClick={grantConsent}>{vi ? "Đồng ý, tiếp tục" : "I agree, continue"}</button>
            )}
            <button type="button" className="btn-ghost btn-sm" onClick={() => setConsentFor(null)}>{vi ? "Chưa đồng ý" : "Not now"}</button>
          </div>
        </div>
      )}

      {!isDemo && connectedAccounts.length === 0 && pendingAccounts.length === 0 && (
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
                {job.status === "uncertain" && (
                  <div className="mt-3">
                    <p className="text-sm text-muted">{t.reconcileHint}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busyId === job.id}
                        onClick={() => void actOnJob(job.id, "reconcile_live")}
                        className="btn-primary btn-sm"
                      >
                        {t.reconcileLive}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === job.id}
                        onClick={() => void actOnJob(job.id, "reconcile_missing")}
                        className="btn-ghost btn-sm"
                      >
                        {t.reconcileMissing}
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
                  </div>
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
