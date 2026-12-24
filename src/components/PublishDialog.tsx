"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale } from "./LocaleProvider";
import { apiErrorText } from "@/lib/messages/common";
import { contentToText } from "@/lib/format";
import { getPublishingDictionary } from "@/lib/messages/publishing";
import type { ConnectedAccount } from "@/lib/publishing";
import type { ContentItem } from "@/lib/types";
import { useFocusTrap } from "./useFocusTrap";

export default function PublishDialog({
  item,
  onClose,
  photoDataUrl,
}: {
  item: ContentItem;
  onClose: () => void;
  /** Photo the caption was written for; uploaded only on Approve/Queue. */
  photoDataUrl?: string;
}) {
  const { locale } = useLocale();
  const t = getPublishingDictionary(locale);
  const [accounts, setAccounts] = useState<ConnectedAccount[] | null>(null);
  const [accountId, setAccountId] = useState<number | null>(null);
  const [schedule, setSchedule] = useState(false);
  const [when, setWhen] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaId, setMediaId] = useState("");
  const [pendingPhoto, setPendingPhoto] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [doneKind, setDoneKind] = useState<"queued" | "approved" | "scheduled" | "uncertain">("queued");
  const [error, setError] = useState("");
  const [createdJobId, setCreatedJobId] = useState<number | null>(null);
  const [minWhen] = useState(() => {
    const d = new Date(Date.now() + 60_000);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  });
  const dialogRef = useFocusTrap<HTMLDivElement>(true);

  const preview = contentToText(item);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/publish/accounts")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        const list = ((data.accounts ?? []) as ConnectedAccount[]).filter(
          (a) => a.status === "connected",
        );
        setAccounts(list);
        // Explicit channel choice: preselect only the owner's previously
        // chosen account, or the sole connected one. With several new
        // channels the owner must pick — never silently post somewhere.
        const saved = Number(localStorage.getItem("polisha-publish-account"));
        if (list.some((a) => a.id === saved)) setAccountId(saved);
        else if (list.length === 1) setAccountId(list[0].id);
      })
      .catch(() => {
        if (!cancelled) setAccounts([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selected = accounts?.find((a) => a.id === accountId);

  useEffect(() => {
    if (!done || (doneKind !== "approved" && doneKind !== "scheduled")) return;
    const timer = setTimeout(onClose, 1600);
    return () => clearTimeout(timer);
  }, [done, doneKind, onClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  /**
   * Upload happens only here — after the owner taps Approve/Queue —
   * never when a file is merely picked or the dialog opens. Returns the
   * media id to attach, or null on failure (error already shown).
   */
  async function uploadPendingPhoto(): Promise<string | null> {
    if (mediaId) return mediaId;
    let file: File | null = pendingPhoto;
    if (!file && photoDataUrl) {
      try {
        const blob = await (await fetch(photoDataUrl)).blob();
        file = new File([blob], "caption-photo.jpg", { type: blob.type || "image/jpeg" });
      } catch {
        setError(t.dialog.failed);
        return null;
      }
    }
    if (!file) return "";
    setUploading(true);
    try {
      const form = new FormData();
      form.set("photo", file);
      const res = await fetch("/api/publish/media", { method: "POST", body: form });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.mediaId) {
        setError(apiErrorText(locale, data, t.dialog.failed));
        return null;
      }
      setMediaId(String(data.mediaId));
      return String(data.mediaId);
    } catch {
      setError(t.dialog.failed);
      return null;
    } finally {
      setUploading(false);
    }
  }

  async function submit(approveNow = false) {
    if (accountId) localStorage.setItem("polisha-publish-account", String(accountId));
    if (!accountId || busy) return;
    if (schedule && (!when || Date.parse(when) <= Date.now())) {
      setError(
        locale === "vi"
          ? "Chọn giờ đăng trong tương lai."
          : "Choose a future publish time.",
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (createdJobId) {
        if (!approveNow) {
          setDoneKind("queued");
          setDone(true);
          return;
        }
        const retry = await fetch(`/api/publish/jobs/${createdJobId}/approve`, {
          method: "POST",
        });
        if (!retry.ok) {
          setError(t.dialog.failed);
          return;
        }
        const retryData = await retry.json().catch(() => null);
        if (retryData?.job?.status === "uncertain") {
          setDoneKind("uncertain");
          setDone(true);
          return;
        }
        setDoneKind(schedule ? "scheduled" : "approved");
        setDone(true);
        return;
      }
      const uploadedMediaId = selected?.channel === "instagram"
        ? await uploadPendingPhoto()
        : "";
      if (uploadedMediaId === null) return;
      const res = await fetch("/api/publish/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId,
          contentItemId: item.id,
          mediaUrl: mediaUrl.trim(),
          mediaId: uploadedMediaId,
          scheduledAt: schedule && when ? new Date(when).toISOString() : "",
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.message || t.dialog.failed);
        return;
      }
      // One action: the owner is looking at the preview and choosing the
      // channel/time, so "approve & post" approves in the same tap instead
      // of sending them to Settings to approve again.
      if (data?.job?.id) setCreatedJobId(Number(data.job.id));
      if (approveNow && data?.job?.id) {
        const approveRes = await fetch(`/api/publish/jobs/${data.job.id}/approve`, {
          method: "POST",
        });
        if (!approveRes.ok) {
          setError(
            locale === "vi"
              ? "Bài đã vào hàng chờ nhưng duyệt chưa thành công. Bấm lại để duyệt đúng bài đó, không tạo bài trùng."
              : "The post is queued but approval failed. Tap again to approve that same post without creating a duplicate.",
          );
          return;
        }
        const approveData = await approveRes.json().catch(() => null);
        if (approveData?.job?.status === "uncertain") {
          setDoneKind("uncertain");
          setDone(true);
          return;
        }
      }
      setDoneKind(approveNow ? (schedule ? "scheduled" : "approved") : "queued");
      setDone(true);
    } catch {
      setError(t.dialog.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="anim-backdrop fixed inset-0 z-50 flex items-end justify-center bg-plum/60 p-3 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={t.dialog.title}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="card anim-dialog max-h-[90dvh] w-full max-w-lg overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-semibold">{t.dialog.title}</h2>
        <p className="mt-1 text-sm text-muted">{t.dialog.body}</p>

        {done ? (
          <div className="mt-5 space-y-4">
            <p role="status" className="rounded-2xl border border-line bg-cream px-4 py-3 text-sm">
              {doneKind === "uncertain"
                ? t.dialog.uncertain
                : doneKind === "scheduled"
                ? locale === "vi" ? "Đã duyệt và hẹn giờ. Bài sẽ đăng khi tới giờ nếu bộ chạy nền đang hoạt động." : "Approved and scheduled. It will post at that time when the server runner is active."
                : doneKind === "approved"
                  ? locale === "vi" ? "Đã duyệt. Bài đang được gửi đăng; kiểm tra hàng đợi để xem trạng thái cuối." : "Approved. The post is being sent; check the queue for the final status."
                  : t.dialog.queued}
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href="/app/settings#publishing" className="btn-primary btn-sm">
                {t.queueTitle}
              </Link>
              <button type="button" onClick={onClose} className="btn-ghost btn-sm">
                {t.dialog.close}
              </button>
            </div>
          </div>
        ) : accounts !== null && accounts.length === 0 ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-muted">{t.dialog.noAccounts}</p>
            <div className="flex flex-wrap gap-2">
              <Link href="/app/settings#publishing" className="btn-primary btn-sm">
                {t.dialog.goSettings}
              </Link>
              <button type="button" onClick={onClose} className="btn-ghost btn-sm">
                {t.dialog.close}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="publish-account" className="label">
                {t.dialog.account}
              </label>
              <select
                id="publish-account"
                className="input"
                value={accountId ?? ""}
                onChange={(e) => setAccountId(Number(e.target.value))}
              >
                {!accountId && <option value="">{t.dialog.chooseAccount}</option>}
                {(accounts ?? []).map((account) => (
                  <option key={account.id} value={account.id}>
                    {t.channels[account.channel]} — {account.displayName}
                  </option>
                ))}
              </select>
            </div>

            {selected && item.platform && !(
              (item.platform === "Facebook" && selected.channel === "facebook_page") ||
              (item.platform === "Instagram" && selected.channel === "instagram") ||
              (item.platform === "Google Business Profile" && selected.channel === "google_business")
            ) && (
              <p role="alert" className="rounded-2xl border border-gold/50 bg-cream px-4 py-3 text-sm text-ink">
                {locale === "vi"
                  ? `Bài này viết cho ${item.platform}, nhưng bạn đang đăng lên ${t.channels[selected.channel]}. Kiểm tra lại caption trước khi duyệt.`
                  : `This post was written for ${item.platform}, but you are posting to ${t.channels[selected.channel]}. Check the caption before approving.`}
              </p>
            )}

            <fieldset>
              <legend className="label">{t.dialog.when}</legend>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={!schedule}
                  onClick={() => setSchedule(false)}
                  className={`chip ${!schedule ? "chip-active" : ""}`}
                >
                  {t.dialog.now}
                </button>
                <button
                  type="button"
                  aria-pressed={schedule}
                  onClick={() => setSchedule(true)}
                  className={`chip ${schedule ? "chip-active" : ""}`}
                >
                  {t.dialog.schedule}
                </button>
              </div>
              {schedule && (
                <input
                  type="datetime-local"
                  className="input mt-2"
                  value={when}
                  min={minWhen}
                  onChange={(e) => setWhen(e.target.value)}
                  aria-label={t.dialog.schedule}
                />
              )}
            </fieldset>

            {selected?.channel === "instagram" && (
              <div className="space-y-3">
                {photoDataUrl && !pendingPhoto ? (
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoDataUrl} alt={locale === "vi" ? "Ảnh sẽ đăng kèm bài này" : "Photo that will be published with this post"} className="h-16 w-16 rounded-xl object-cover" />
                    <p className="text-sm text-muted">
                      {locale === "vi"
                        ? "Ảnh bạn vừa viết caption sẽ đi kèm bài này — chỉ tải lên khi bạn bấm Duyệt/Xếp hàng, không cần chọn lại."
                        : "The photo you captioned goes with this post — it uploads only when you tap Approve/Queue, no need to pick it again."}
                    </p>
                  </div>
                ) : (
                  <div>
                    <label htmlFor="publish-photo" className="label">
                      {t.dialog.uploadPhoto}
                    </label>
                    <input
                      id="publish-photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
                      className="input"
                      disabled={uploading}
                      onChange={(e) => {
                        // Store only; upload waits for Approve/Queue.
                        setPendingPhoto(e.target.files?.[0] ?? null);
                        setMediaId("");
                        setError("");
                      }}
                    />
                    {pendingPhoto && !uploading && (
                      <p className="mt-1 text-sm text-muted">
                        {locale === "vi"
                          ? `${pendingPhoto.name} — sẽ tải lên khi bạn bấm Duyệt/Xếp hàng.`
                          : `${pendingPhoto.name} — uploads when you tap Approve/Queue.`}
                      </p>
                    )}
                  </div>
                )}
                {uploading && <p className="text-sm text-muted">{t.dialog.uploading}</p>}
                {mediaId && !uploading && <p className="text-sm font-semibold text-gold">{t.dialog.photoReady}</p>}
                <details>
                  <summary className="cursor-pointer text-sm font-semibold text-ink">
                    {locale === "vi" ? "Hoặc dán link ảnh (nâng cao)" : "Or paste an image link (advanced)"}
                  </summary>
                  <label htmlFor="publish-media" className="label mt-2">
                    {t.dialog.mediaUrl}
                  </label>
                  <input
                    id="publish-media"
                    type="url"
                    className="input"
                    placeholder={t.dialog.mediaPlaceholder}
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                  />
                </details>
              </div>
            )}

            <div>
              <p className="label">{t.dialog.preview}</p>
              <p className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-line bg-cream px-4 py-3 text-sm text-muted">
                {preview}
              </p>
            </div>

            <p className="text-xs text-muted">{t.dialog.emailApprovalNote}</p>
            {error && (
              <p className="text-sm text-rose-dark" role="alert">
                {error}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy || !accountId || (schedule && !when)}
                onClick={() => void submit(true)}
                className="btn-primary btn-sm"
              >
                {busy
                  ? t.dialog.sending
                  : schedule
                    ? locale === "vi" ? "Duyệt & hẹn giờ đăng" : "Approve & schedule"
                    : locale === "vi" ? "Duyệt & đăng ngay" : "Approve & post now"}
              </button>
              <button
                type="button"
                disabled={busy || !accountId || (schedule && !when)}
                onClick={() => void submit(false)}
                className="btn-secondary btn-sm"
              >
                {t.dialog.sendToQueue}
              </button>
              <button type="button" onClick={onClose} className="btn-ghost btn-sm">
                {t.dialog.close}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
