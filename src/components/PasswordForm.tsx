"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { CheckIcon } from "./icons";
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  passwordPolicyError,
} from "@/lib/password";

export default function PasswordForm({ isDemo }: { isDemo: boolean }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);
    const policyError = passwordPolicyError(newPassword, "New password");
    if (policyError) {
      setError(policyError);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("The new passwords don’t match.");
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
        message?: string;
      } | null;
      if (!res.ok) {
        setError(data?.message || "Could not change your password. Please try again.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSaved(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card p-6 sm:p-7">
      <h2 className="font-display text-2xl font-semibold">Password</h2>
      {isDemo ? (
        <p className="mt-2 text-sm text-muted">
          You’re in a temporary demo workspace, which uses a one-time guest
          login, so there’s no password to change here. Create a free account to
          set your own password.
        </p>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">
            Use at least {MIN_PASSWORD_LENGTH} characters. Changing your password keeps you logged
            in on this device.
          </p>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="currentPassword" className="label">
                  Current password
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
                  New password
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
                  Confirm new password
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
                Password updated. Use your new password next time you log in.
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="btn-secondary"
            >
              {saving ? "Updating…" : "Change password"}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
