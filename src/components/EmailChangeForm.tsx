"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { CheckIcon } from "./icons";
import { useLocale } from "./LocaleProvider";
import { apiErrorText, getCommonDictionary } from "@/lib/messages/common";
import { getSettingsDictionary } from "@/lib/messages/settings";

export default function EmailChangeForm({
  currentEmail,
  isDemo,
}: {
  currentEmail: string;
  isDemo: boolean;
}) {
  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [expiresInMinutes, setExpiresInMinutes] = useState(60);
  const { locale } = useLocale();
  const t = getSettingsDictionary(locale);
  const common = getCommonDictionary(locale);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSentTo("");
    setSending(true);
    try {
      const res = await fetch("/api/account/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newEmail, currentPassword, locale }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        pendingEmail?: string;
        expiresInMinutes?: number;
        error?: string;
        message?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        setError(apiErrorText(locale, data, t.email.changeFailed));
        return;
      }
      setSentTo(data.pendingEmail || newEmail);
      setExpiresInMinutes(data.expiresInMinutes || 60);
      setNewEmail("");
      setCurrentPassword("");
    } catch {
      setError(common.errors.network);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="card p-6 sm:p-7">
      <h2 className="text-2xl font-semibold">{t.email.title}</h2>
      {isDemo ? (
        <p className="mt-2 text-sm text-muted">{t.email.demo}</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">
            <span className="font-medium text-ink">
              {t.email.current(currentEmail)}
            </span>{" "}
            {t.email.body}
          </p>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="newEmail" className="label">
                  {t.email.newEmail}
                </label>
                <input
                  id="newEmail"
                  type="email"
                  className="input"
                  autoComplete="email"
                  placeholder={t.email.newEmailPlaceholder}
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="emailCurrentPassword" className="label">
                  {t.email.currentPassword}
                </label>
                <input
                  id="emailCurrentPassword"
                  type="password"
                  className="input"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-rose/40 bg-blush/60 px-4 py-3 text-sm text-rose-dark"
              >
                {error}
              </p>
            )}
            {sentTo && (
              <p
                role="status"
                className="flex items-center gap-2 rounded-xl border border-line bg-sand/70 px-4 py-3 text-sm text-ink"
              >
                <CheckIcon className="h-4 w-4 shrink-0 text-rose-dark" />
                {t.email.sent(sentTo, expiresInMinutes)}
              </p>
            )}

            <button type="submit" disabled={sending} className="btn-secondary">
              {sending ? t.email.sending : t.email.send}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
