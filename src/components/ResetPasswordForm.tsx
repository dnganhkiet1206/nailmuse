"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import type { FormEvent } from "react";
import LocaleSwitch from "./LocaleSwitch";
import { useLocale } from "./LocaleProvider";
import { apiErrorText, getCommonDictionary } from "@/lib/messages/common";
import { getAuthDictionary } from "@/lib/messages/auth";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/lib/password";

function ResetForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") || "";
  const { locale } = useLocale();
  const t = getAuthDictionary(locale);
  const common = getCommonDictionary(locale);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        message?: string;
      } | null;
      if (!res.ok) {
        setError(apiErrorText(locale, data, common.errors.generic));
        setPending(false);
        return;
      }
      router.push("/login?reset=1");
      router.refresh();
    } catch {
      setError(common.errors.network);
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
          {t.reset.title}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {t.reset.body(MIN_PASSWORD_LENGTH)}
        </p>
        {!token ? (
          <p
            role="alert"
            className="mt-8 rounded-xl border border-rose/40 bg-blush/60 px-3.5 py-2.5 text-sm text-rose-dark"
          >
            {t.reset.missingPrefix}
            <Link href="/forgot-password" className="font-semibold underline">
              {t.reset.missingLink}
            </Link>
            {t.reset.missingSuffix}
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label htmlFor="password" className="label">
                {t.reset.newPassword}
              </label>
              <input
                id="password"
                type="password"
                className="input"
                placeholder={t.reset.placeholder(MIN_PASSWORD_LENGTH)}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={MIN_PASSWORD_LENGTH}
                maxLength={MAX_PASSWORD_LENGTH}
                autoComplete="new-password"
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
            <button
              type="submit"
              disabled={pending}
              className="btn-primary w-full py-3 text-base"
            >
              {pending ? t.reset.updating : t.reset.update}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export default function ResetPasswordForm() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
