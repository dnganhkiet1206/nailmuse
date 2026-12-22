"use client";

import { useState } from "react";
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
