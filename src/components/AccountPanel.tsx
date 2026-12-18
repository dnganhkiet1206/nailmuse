"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CheckIcon, TrashIcon } from "./icons";
import { PLANS } from "@/lib/plans";

export default function AccountPanel({
  email,
  plan,
  planLabel,
  limit,
  used,
  isDemo,
}: {
  email: string;
  plan: string;
  planLabel: string;
  limit: number;
  used: number;
  isDemo: boolean;
}) {
  const [deleting, setDeleting] = useState(false);
  const [billingPending, setBillingPending] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const cancelDeleteRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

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
        message?: string;
      } | null;
      if (!res.ok || !data?.url) {
        setError(data?.message || "Billing is unavailable right now.");
        setBillingPending("");
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError("Network error. Please try again.");
      setBillingPending("");
    }
  }

  function requestDelete() {
    if (isDemo) return;
    if (!deletePassword) {
      setError("Enter your current password to delete your account.");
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
          message?: string;
        } | null;
        setError(data?.message || "Could not delete your account. Please try again.");
        setDeleting(false);
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Plan & usage */}
      <section className="card p-6 sm:p-7">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold">
              Plan &amp; usage
            </h2>
            <p className="mt-1 text-sm text-muted">
              Signed in as <span className="font-medium text-ink">{email}</span>
            </p>
          </div>
          <span className="pill-plum self-start">{planLabel} plan</span>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Used this month</span>
            <span className="text-muted">
              {used} of {limit} used
            </span>
          </div>
          <div
            className="mt-2 h-2.5 overflow-hidden rounded-full bg-sand"
            role="progressbar"
            aria-label="Monthly usage"
            aria-valuemin={0}
            aria-valuemax={limit}
            aria-valuenow={Math.min(used, limit)}
            aria-valuetext={`${used} of ${limit} used`}
          >
            <div
              className="h-full rounded-full bg-rose transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="mt-7 grid gap-4 md:grid-cols-3">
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
                      <CheckIcon className="h-3 w-3" /> Current
                    </span>
                  )}
                </div>
                <p className="mt-2 text-3xl font-semibold">
                  ${p.price}
                  <span className="ml-1 text-xs font-normal text-muted">
                    / month
                  </span>
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {p.blurb} {p.limit} calendars or campaigns per month.
                </p>
                <button
                  type="button"
                  disabled={current || isDemo || billingPending !== ""}
                  onClick={() =>
                    p.id === "free"
                      ? goToBilling("/api/billing/portal")
                      : goToBilling("/api/billing/checkout", { plan: p.id })
                  }
                  className="btn-secondary btn-sm mt-4 w-full"
                >
                  {current
                    ? "Your current plan"
                    : billingPending.endsWith(p.id)
                      ? "Opening checkout…"
                      : p.id === "free"
                        ? "Downgrade in billing"
                        : `Upgrade to ${p.name}`}
                </button>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">
            Paid plans are billed through Stripe. You can change or cancel
            anytime; access continues until the end of the paid period.
          </p>
          {!isDemo && plan !== "free" && (
            <button
              type="button"
              disabled={billingPending !== ""}
              onClick={() => goToBilling("/api/billing/portal")}
              className="btn-ghost btn-sm shrink-0"
            >
              Manage billing
            </button>
          )}
        </div>
      </section>

      {/* Data & account */}
      <section className="card p-6 sm:p-7">
        <h2 className="text-2xl font-semibold">Your data</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Download a copy of your salon profile and every saved post or campaign
          as a JSON file. You can also delete your account and all of its data —
          this takes effect immediately and can’t be undone.
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a href="/api/export" download className="btn-secondary">
            Export my data (.json)
          </a>
          {!isDemo && (
            <input
              type="password"
              className="input max-w-xs"
              placeholder="Current password (to delete)"
              aria-label="Current password, required to delete your account"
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
            {deleting ? "Deleting…" : "Delete my account"}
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
              Delete your account permanently?
            </p>
            <p id="delete-account-desc" className="mt-1 text-sm text-rose-dark">
              Your salon profile and all saved content will be deleted, and any
              paid plan will be cancelled first. This cannot be undone.
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                ref={cancelDeleteRef}
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(false)}
                className="btn-secondary btn-sm"
              >
                Keep my account
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-dark px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <TrashIcon className="h-4 w-4" />
                {deleting ? "Deleting…" : "Yes, delete permanently"}
              </button>
            </div>
          </div>
        )}
        {isDemo && (
          <p className="mt-3 text-xs text-muted">
            This is a temporary demo workspace. It’s cleared automatically
            after 24 hours, so account deletion is turned off here. Create a
            free account to keep your own salon content.
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-rose/40 bg-blush/60 px-4 py-3 text-sm text-rose-dark"
          >
            {error}
          </p>
        )}
      </section>
    </div>
  );
}
