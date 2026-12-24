"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CheckIcon, TrashIcon } from "./icons";
import { PLANS } from "@/lib/plans";
import { useLocale } from "./LocaleProvider";
import { apiErrorText, getCommonDictionary } from "@/lib/messages/common";
import { getSettingsDictionary } from "@/lib/messages/settings";

export default function AccountPanel({
  email,
  plan,
  planLabel,
  limit,
  used,
  isDemo,
  userId,
  referrals,
  referralBonus,
  trialUsed,
}: {
  email: string;
  plan: string;
  planLabel: string;
  limit: number;
  used: number;
  isDemo: boolean;
  userId: number;
  referrals: number;
  referralBonus: number;
  trialUsed: boolean;
}) {
  const [deleting, setDeleting] = useState(false);
  const [billingPending, setBillingPending] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [interval, setBillingInterval] = useState<"month" | "year">("month");
  const cancelDeleteRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const { locale } = useLocale();
  const t = getSettingsDictionary(locale);
  const common = getCommonDictionary(locale);

  // Safe default focus: land on Cancel, never on the destructive action.
  useEffect(() => {
    if (confirmDelete) cancelDeleteRef.current?.focus();
  }, [confirmDelete]);
  const pct = Math.min(100, Math.round((used / limit) * 100));

  async function goToBilling(path: string, body?: Record<string, string>) {
    setError("");
    setBillingPending(path + (body?.plan || ""));
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = (await res.json().catch(() => null)) as {
        url?: string;
        error?: string;
        message?: string;
      } | null;
      if (!res.ok || !data?.url) {
        setError(apiErrorText(locale, data, t.account.errors.billingUnavailable));
        setBillingPending("");
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError(common.errors.network);
      setBillingPending("");
    }
  }

  function requestDelete() {
    if (isDemo) return;
    if (!deletePassword) {
      setError(t.account.errors.enterPassword);
      return;
    }
    setError("");
    setConfirmDelete(true);
  }

  async function handleDelete() {
    if (isDemo || !deletePassword) return;
    setError("");
    setDeleting(true);
    try {
      const res = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: deletePassword }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
          message?: string;
        } | null;
        setError(apiErrorText(locale, data, t.account.errors.deleteFailed));
        setDeleting(false);
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError(common.errors.network);
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Plan & usage */}
      <section className="card p-6 sm:p-7">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold">{t.account.planUsage}</h2>
            <p className="mt-1 text-sm text-muted">
              {t.account.signedInAs}{" "}
              <span className="font-medium text-ink">{email}</span>
            </p>
          </div>
          <span className="pill-plum self-start">
            {t.account.planSuffix(planLabel)}
          </span>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{t.account.usedThisMonth}</span>
            <span className="text-muted">
              {t.account.usageOf(used, limit)}
            </span>
          </div>
          <div
            className="mt-2 h-2.5 overflow-hidden rounded-full bg-sand"
            role="progressbar"
            aria-label={t.account.monthlyUsage}
            aria-valuemin={0}
            aria-valuemax={limit}
            aria-valuenow={Math.min(used, limit)}
            aria-valuetext={t.account.usageOf(used, limit)}
          >
            <div
              className="progress-fill h-full rounded-full bg-rose"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2" role="group" aria-label="Billing period">
          {(["month", "year"] as const).map((i) => (
            <button key={i} type="button" aria-pressed={interval === i}
              onClick={() => setBillingInterval(i)}
              className={`btn-sm rounded-full px-4 ${interval === i ? "btn-primary" : "btn-secondary"}`}>
              {i === "month"
                ? locale === "vi" ? "Theo tháng" : "Monthly"
                : locale === "vi" ? "Theo năm · tặng 2 tháng" : "Yearly · 2 months free"}
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {PLANS.map((p) => {
            const current = p.id === plan;
            return (
              <div
                key={p.id}
                className={`rounded-2xl border p-5 ${
                  current ? "border-plum bg-cream" : "border-line bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold">{p.name}</h3>
                  {current && (
                    <span className="pill-rose">
                      <CheckIcon className="h-3 w-3" /> {t.account.current}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-3xl font-semibold">
                  ${interval === "year" && p.price > 0 ? p.price * 10 : p.price}
                  <span className="ml-1 text-xs font-normal text-muted">
                    {interval === "year" && p.price > 0
                      ? locale === "vi" ? "/năm" : "/year"
                      : t.account.perMonth}
                  </span>
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {t.account.planBlurb[p.id] ?? p.blurb}{" "}
                  {t.account.planLimit(p.limit)}
                </p>
                <details className="mt-3">
                  <summary className="min-h-11 cursor-pointer text-xs font-semibold">
                    {locale === "vi" ? "Xem tính năng" : "See features"}
                  </summary>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-muted">
                  {(locale === "vi" ? p.featuresVi : p.features).map((feature) => (
                    <li key={feature} className="flex items-start gap-1.5">
                      <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-dark" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                </details>
                <button
                  type="button"
                  disabled={current || isDemo || billingPending !== ""}
                  onClick={() =>
                    p.id === "free" || plan !== "free"
                      ? goToBilling("/api/billing/portal")
                      : goToBilling("/api/billing/checkout", { plan: p.id, interval })
                  }
                  className="btn-secondary mt-4 min-h-11 w-full"
                >
                  {current
                    ? t.account.currentPlan
                    : billingPending.endsWith(p.id)
                      ? t.account.openingCheckout
                      : p.id === "free"
                        ? t.account.downgrade
                        : t.account.upgradeTo(p.name)}
                </button>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">
            {trialUsed ? t.account.trialNoteUsed : t.account.trialNoteEligible}{" "}
            {t.account.billingNote}
          </p>
          {!isDemo && plan !== "free" && (
            <button
              type="button"
              disabled={billingPending !== ""}
              onClick={() => goToBilling("/api/billing/portal")}
              className="btn-ghost btn-sm shrink-0"
            >
              {t.account.manageBilling}
            </button>
          )}
        </div>
      </section>

      {!isDemo && (
        <details className="card p-6 sm:p-7">
          <summary className="min-h-11 cursor-pointer text-2xl font-semibold">
            {locale === "vi" ? "Mời tiệm bạn" : "Invite another salon"}
          </summary>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            {locale === "vi"
              ? `Chia sẻ link này với chủ tiệm quen: khi tiệm bạn lên gói trả phí, tiệm bạn được +5 lượt tạo nội dung mỗi tháng, bạn cũng +5 cho mỗi tiệm chuyển sang gói trả phí (tối đa +20). Đã có ${referrals} tiệm đăng ký qua link của bạn${referralBonus > 0 ? ` — bạn đang được cộng +${referralBonus} lượt/tháng` : ""}.`
              : `Share this link with a salon owner you know: they get +5 generations a month once they move to a paid plan, and you get +5 for each salon that moves to a paid plan (up to +20). ${referrals} salon${referrals === 1 ? "" : "s"} joined through your link so far${referralBonus > 0 ? ` — you are earning +${referralBonus}/month` : ""}.`}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <code className="rounded-lg bg-sand px-3 py-2 text-sm">
              {typeof window !== "undefined" ? window.location.origin : ""}/signup?ref={userId}
            </code>
            <button type="button" className="btn-secondary btn-sm"
              onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/signup?ref=${userId}`)}>
              {locale === "vi" ? "Copy link mời" : "Copy invite link"}
            </button>
          </div>
        </details>
      )}

      {/* Data & account */}
      <details className="card p-6 sm:p-7">
        <summary className="min-h-11 cursor-pointer text-2xl font-semibold">{t.account.yourData}</summary>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          {t.account.dataBody}
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a href="/api/export" download className="btn-secondary">
            {t.account.exportData}
          </a>
          {!isDemo && (
            <input
              type="password"
              className="input max-w-xs"
              placeholder={t.account.deletePasswordPlaceholder}
              aria-label={t.account.deletePasswordAria}
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              autoComplete="current-password"
            />
          )}
          <button
            type="button"
            onClick={requestDelete}
            aria-expanded={confirmDelete}
            disabled={deleting || isDemo}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-rose/40 px-5 py-2.5 text-sm font-semibold text-rose-dark transition hover:bg-blush disabled:cursor-not-allowed disabled:opacity-50"
          >
            <TrashIcon className="h-4 w-4" />
            {deleting ? t.account.deleting : t.account.deleteAccount}
          </button>
        </div>
        {confirmDelete && !isDemo && (
          <div
            role="alertdialog"
            aria-labelledby="delete-account-title"
            aria-describedby="delete-account-desc"
            onKeyDown={(e) => {
              if (e.key === "Escape" && !deleting) setConfirmDelete(false);
            }}
            className="mt-4 rounded-2xl border border-rose/40 bg-blush/60 px-5 py-4"
          >
            <p id="delete-account-title" className="text-sm font-semibold text-rose-dark">
              {t.account.confirmTitle}
            </p>
            <p id="delete-account-desc" className="mt-1 text-sm text-rose-dark">
              {t.account.confirmBody}
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                ref={cancelDeleteRef}
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(false)}
                className="btn-secondary btn-sm"
              >
                {t.account.keepAccount}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-dark px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <TrashIcon className="h-4 w-4" />
                {deleting ? t.account.deleting : t.account.confirmDelete}
              </button>
            </div>
          </div>
        )}
        {isDemo && (
          <p className="mt-3 text-xs text-muted">{t.account.demoNote}</p>
        )}
        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-rose/40 bg-blush/60 px-4 py-3 text-sm text-rose-dark"
          >
            {error}
          </p>
        )}
      </details>
    </div>
  );
}
