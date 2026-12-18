"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";

export default function ForgotPasswordForm() {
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
        body: JSON.stringify({ email }),
      });
      const data = (await res.json().catch(() => null)) as {
        message?: string;
      } | null;
      if (!res.ok) {
        setError(data?.message || "Something went wrong. Please try again.");
      } else {
        setMessage(
          data?.message ||
            "If an account exists for that email, a reset link is on its way.",
        );
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-md">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Forgot your password?
        </h1>
        <p className="mt-2 text-sm text-muted">
          Enter your account email and we’ll send a one-time reset link.
        </p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="email" className="label">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="input"
              placeholder="you@yoursalon.com"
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
            {pending ? "Sending…" : "Send reset link"}
          </button>
        </form>
        <p className="mt-8 text-center text-sm text-muted">
          Remembered it?{" "}
          <Link href="/login" className="font-semibold text-rose-dark">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}
