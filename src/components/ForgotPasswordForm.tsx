"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import LocaleSwitch from "./LocaleSwitch";
import { useLocale } from "./LocaleProvider";
import { apiErrorText, getCommonDictionary } from "@/lib/messages/common";
import { getAuthDictionary } from "@/lib/messages/auth";

export default function ForgotPasswordForm() {
  const { locale } = useLocale();
  const t = getAuthDictionary(locale);
  const common = getCommonDictionary(locale);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setPending(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        message?: string;
      } | null;
      if (!res.ok) {
        setError(apiErrorText(locale, data, common.errors.generic));
      } else {
        setMessage(apiErrorText(locale, data, t.forgot.sentDefault));
      }
    } catch {
      setError(common.errors.network);
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <div className="absolute right-4 top-4 z-20">
        <LocaleSwitch />
      </div>
      <div className="w-full max-w-md">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          {t.forgot.title}
        </h1>
        <p className="mt-2 text-sm text-muted">{t.forgot.body}</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="email" className="label">
              {t.forgot.email}
            </label>
            <input
              id="email"
              type="email"
              className="input"
              placeholder={t.forgot.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-rose/40 bg-blush/60 px-3.5 py-2.5 text-sm text-rose-dark"
            >
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink">
              {message}
            </p>
          )}
          <button
            type="submit"
            disabled={pending}
            className="btn-primary w-full py-3 text-base"
          >
            {pending ? t.forgot.sending : t.forgot.send}
          </button>
        </form>
        <p className="mt-8 text-center text-sm text-muted">
          {t.forgot.remembered}{" "}
          <Link href="/login" className="font-semibold text-rose-dark">
            {t.forgot.logIn}
          </Link>
        </p>
      </div>
    </main>
  );
}
