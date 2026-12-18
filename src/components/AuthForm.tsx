"use client";

import Image from "next/image";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowRightIcon, CheckIcon, LogoMark } from "./icons";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/lib/password";

const PERKS = [
  "7 free calendars or campaigns every month",
  "A full week of posts in about 60 seconds",
  "Promos, win-backs and review requests",
  "Built for US nail salons",
];

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  const router = useRouter();
  const [salonName, setSalonName] = useState("");
  const [email, setEmail] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [demoPending, setDemoPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const res = await fetch(
        isSignup ? "/api/auth/signup" : "/api/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isSignup ? { salonName, email, password, companyWebsite } : { email, password },
          ),
        },
      );
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        message?: string;
      } | null;
      if (!res.ok) {
        setError(data?.message || "Something went wrong. Please try again.");
        setPending(false);
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setPending(false);
    }
  }

  async function handleDemo() {
    setError("");
    setDemoPending(true);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      if (!res.ok) {
        setError("Could not open the demo right now. Please try again.");
        setDemoPending(false);
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setDemoPending(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-cream">
      {/* Left brand panel */}
      <aside className="relative hidden w-[46%] flex-col justify-between overflow-hidden bg-plum p-10 text-white lg:flex xl:p-14">
        <Image
          src="/images/manicure.webp"
          alt=""
          fill
          priority
          className="object-cover opacity-45"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-plum via-plum/55 to-plum/25"
          aria-hidden="true"
        />
        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
              <LogoMark className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-semibold tracking-tight">
              NailMuse
            </span>
          </Link>
          <p className="mt-16 max-w-md font-display text-4xl font-semibold leading-tight">
            A week of nail salon marketing, written while your coffee cools.
          </p>
          <p className="mt-5 max-w-sm text-blush">
            Captions, promos and client win-backs that sound like you — built
            for manicures, pedicures, gel, Gel-X and nail art.
          </p>
        </div>
        <ul className="relative space-y-3">
          {PERKS.map((perk) => (
            <li key={perk} className="flex items-center gap-3 text-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <CheckIcon className="h-3.5 w-3.5" />
              </span>
              {perk}
            </li>
          ))}
        </ul>
      </aside>

      {/* Form panel */}
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 font-display text-xl font-semibold text-ink lg:hidden"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-plum text-white">
              <LogoMark className="h-5 w-5" />
            </span>
            NailMuse
          </Link>

          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {isSignup ? "Create your free account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {isSignup
              ? "Start with 7 free calendars or campaigns every month. No card required."
              : "Log in to your salon’s marketing workspace."}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {isSignup && (
              <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
                <label htmlFor="companyWebsite">Company website</label>
                <input
                  id="companyWebsite"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={companyWebsite}
                  onChange={(e) => setCompanyWebsite(e.target.value)}
                />
              </div>
            )}
            {isSignup && (
              <div>
                <label htmlFor="salonName" className="label">
                  Salon name
                </label>
                <input
                  id="salonName"
                  type="text"
                  className="input"
                  placeholder="e.g. Luxe Nails & Spa"
                  value={salonName}
                  onChange={(e) => setSalonName(e.target.value)}
                  maxLength={120}
                  autoComplete="organization"
                />
              </div>
            )}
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
            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className="input pr-16"
                placeholder={
                  isSignup ? `At least ${MIN_PASSWORD_LENGTH} characters` : "Your password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={isSignup ? MIN_PASSWORD_LENGTH : undefined}
                maxLength={isSignup ? MAX_PASSWORD_LENGTH : undefined}
                autoComplete={isSignup ? "new-password" : "current-password"}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-pressed={showPassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 text-xs font-semibold text-rose-dark transition hover:bg-blush"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
              </div>
            </div>

            {!isSignup && (
              <p className="text-right text-sm">
                <Link
                  href="/forgot-password"
                  className="font-medium text-rose-dark hover:underline"
                >
                  Forgot your password?
                </Link>
              </p>
            )}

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
              {pending
                ? "Please wait…"
                : isSignup
                  ? "Create free account"
                  : "Log in"}
              {!pending && <ArrowRightIcon className="h-4 w-4" />}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-muted">
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            onClick={handleDemo}
            disabled={demoPending}
            className="btn-secondary w-full py-3 text-base"
          >
            {demoPending
              ? "Opening demo…"
              : "Try the demo workspace — no signup"}
          </button>
          <p className="mt-2 text-center text-xs text-muted">
            Explore Luxe Nails &amp; Spa, a sample salon account.
          </p>

          <p className="mt-8 text-center text-sm text-muted">
            {isSignup ? (
              <>
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-rose-dark hover:underline"
                >
                  Log in
                </Link>
              </>
            ) : (
              <>
                New to NailMuse?{" "}
                <Link
                  href="/signup"
                  className="font-semibold text-rose-dark hover:underline"
                >
                  Create a free account
                </Link>
              </>
            )}
          </p>
          <p className="mt-4 text-center text-xs leading-relaxed text-muted">
            By continuing you agree to our{" "}
            <Link href="/terms" className="underline hover:text-ink">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline hover:text-ink">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
