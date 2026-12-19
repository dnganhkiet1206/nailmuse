"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { CheckIcon } from "./icons";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/lib/password";
import { useLocale } from "./LocaleProvider";
import { apiErrorText, getCommonDictionary } from "@/lib/messages/common";
import { getSettingsDictionary } from "@/lib/messages/settings";

export default function PasswordForm({ isDemo }: { isDemo: boolean }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const { locale } = useLocale();
  const t = getSettingsDictionary(locale);
  const common = getCommonDictionary(locale);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setError(t.password.minError(MIN_PASSWORD_LENGTH));
      return;
    }
    if (newPassword.length > MAX_PASSWORD_LENGTH) {
      setError(t.password.maxError(MAX_PASSWORD_LENGTH));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t.password.mismatch);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        message?: string;
      } | null;
      if (!res.ok) {
        setError(apiErrorText(locale, data, t.password.changeFailed));
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSaved(true);
    } catch {
      setError(common.errors.network);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card p-6 sm:p-7">
      <h2 className="text-2xl font-semibold">{t.password.title}</h2>
      {isDemo ? (
        <p className="mt-2 text-sm text-muted">{t.password.demo}</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">
            {t.password.body(MIN_PASSWORD_LENGTH)}
          </p>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="currentPassword" className="label">
                  {t.password.current}
                </label>
                <input
                  id="currentPassword"
                  type="password"
                  className="input"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="newPassword" className="label">
                  {t.password.new}
                </label>
                <input
                  id="newPassword"
                  type="password"
                  className="input"
                  autoComplete="new-password"
                  minLength={MIN_PASSWORD_LENGTH}
                  maxLength={MAX_PASSWORD_LENGTH}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="confirmPassword" className="label">
                  {t.password.confirm}
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  className="input"
                  autoComplete="new-password"
                  minLength={MIN_PASSWORD_LENGTH}
                  maxLength={MAX_PASSWORD_LENGTH}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
            {saved && (
              <p
                role="status"
                className="flex items-center gap-2 rounded-xl border border-line bg-sand/70 px-4 py-3 text-sm text-ink"
              >
                <CheckIcon className="h-4 w-4 text-rose-dark" />
                {t.password.updated}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="btn-secondary"
            >
              {saving ? t.password.updating : t.password.change}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
