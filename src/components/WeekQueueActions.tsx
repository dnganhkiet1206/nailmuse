"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale } from "./LocaleProvider";

interface PendingJob {
  id: number;
  channel: string;
  body: string;
  scheduledAt?: string;
  status: string;
}

/**
 * Whole-week publishing from the dashboard ready list: queue the week in
 * one tap, then approve exactly the waiting snapshot in one more tap.
 * Replaces opening/approving every post by hand (14+ taps for 7 posts)
 * without weakening consent: channels are the owner's saved explicit
 * selection, jobs still start pending, and approval shows a preview.
 */
export default function WeekQueueActions() {
  const { locale } = useLocale();
  const vi = locale === "vi";
  const [accountIds, setAccountIds] = useState<number[] | null>(null);
  const [pending, setPending] = useState<PendingJob[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function refreshPending() {
    try {
      const res = await fetch("/api/publish/jobs");
      if (!res.ok) return;
      const d = await res.json().catch(() => null);
      const jobs = Array.isArray(d?.jobs) ? (d.jobs as PendingJob[]) : [];
      setPending(jobs.filter((j) => j.status === "pending_approval"));
    } catch {
      // Queue state simply stays as shown.
    }
  }

  useEffect(() => {
    fetch("/api/publish/automation")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setAccountIds(
          Array.isArray(d?.selectedAccountIds) ? d.selectedAccountIds : [],
        );
      })
      .catch(() => setAccountIds([]));
    fetch("/api/publish/jobs")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const jobs = Array.isArray(d?.jobs) ? (d.jobs as PendingJob[]) : [];
        setPending(jobs.filter((j) => j.status === "pending_approval"));
      })
      .catch(() => undefined);
  }, []);

  if (accountIds === null) return null;
  if (!accountIds.length && !pending.length) {
    return (
      <Link href="/app/settings#publishing" className="btn-secondary btn-sm">
        {vi ? "Kết nối kênh để xếp cả tuần" : "Connect a channel to queue the week"}
      </Link>
    );
  }

  async function queueWeek() {
    if (busy || !accountIds?.length) return;
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/publish/automation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "queue_week", accountIds }),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) {
        setMsg(d?.message || (vi ? "Chưa xếp được, thử lại nhé." : "Could not queue — try again."));
        return;
      }
      setMsg(
        vi
          ? `Đã xếp ${d.queued} bài vào hàng đợi chờ duyệt.${d.igSkipped ? ` Instagram bỏ qua ${d.igSkipped} bài vì thiếu ảnh.` : ""}`
          : `Queued ${d.queued} post(s) for approval.${d.igSkipped ? ` Instagram skipped ${d.igSkipped} for missing photos.` : ""}`,
      );
      await refreshPending();
    } catch {
      setMsg(vi ? "Chưa xếp được, thử lại nhé." : "Could not queue — try again.");
    } finally {
      setBusy(false);
    }
  }

  async function approveAll() {
    if (busy || !pending.length) return;
    const preview = pending
      .slice(0, 3)
      .map((j) => `• ${j.body.replace(/\s+/g, " ").slice(0, 90)}`)
      .join("\n");
    const ok = window.confirm(
      vi
        ? `Duyệt đúng ${pending.length} bài đang chờ này?\n\n${preview}${pending.length > 3 ? `\n… và ${pending.length - 3} bài nữa.` : ""}`
        : `Approve exactly these ${pending.length} waiting post(s)?\n\n${preview}${pending.length > 3 ? `\n… and ${pending.length - 3} more.` : ""}`,
    );
    if (!ok) return;
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/publish/automation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "approve_all",
          confirm: true,
          jobIds: pending.map((j) => j.id),
        }),
      });
      const d = await res.json().catch(() => null);
      setMsg(
        res.ok
          ? vi
            ? `Đã duyệt ${d.approved} bài.`
            : `Approved ${d.approved} post(s).`
          : d?.message || (vi ? "Chưa duyệt được, thử lại nhé." : "Could not approve — try again."),
      );
      await refreshPending();
    } catch {
      setMsg(vi ? "Chưa duyệt được, thử lại nhé." : "Could not approve — try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {accountIds.length > 0 && (
        <button
          type="button"
          disabled={busy}
          onClick={() => void queueWeek()}
          className="btn-primary btn-sm disabled:opacity-50"
        >
          {vi ? "Xếp cả tuần (1 chạm)" : "Queue my week (1 tap)"}
        </button>
      )}
      {pending.length > 0 && (
        <button
          type="button"
          disabled={busy}
          onClick={() => void approveAll()}
          className="btn-secondary btn-sm disabled:opacity-50"
        >
          {vi ? `Duyệt ${pending.length} bài chờ` : `Approve ${pending.length} waiting`}
        </button>
      )}
      {msg && (
        <span role="status" className="text-sm text-muted">
          {msg}
        </span>
      )}
    </span>
  );
}
