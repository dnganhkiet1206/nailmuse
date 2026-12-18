"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import type { FormEvent } from "react";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/lib/password";

function ResetForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") || "";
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
        message?: string;
      } | null;
      if (!res.ok) {
        setError(data?.message || "Something went wrong. Please try again.");
        setPending(false);
        return;
      }
      router.push("/login");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-md">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Choose a new password
        </h1>
        <p className="mt-2 text-sm text-muted">
          At least {MIN_PASSWORD_LENGTH} characters. You’ll be signed out
          everywhere and can log in with the new password.
        </p>
        {!token ? (
          <p
            role="alert"
            className="mt-8 rounded-xl border border-rose/40 bg-blush/60 px-3.5 py-2.5 text-sm text-rose-dark"
          >
            This reset link is missing its token. Request a new one from the{" "}
            <Link href="/forgot-password" className="font-semibold underline">
              forgot password
            </Link>{" "}
            page.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label htmlFor="password" className="label">
                New password
              </label>
              <input
                id="password"
                type="password"
                className="input"
                placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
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
              {pending ? "Updating…" : "Update password"}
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
