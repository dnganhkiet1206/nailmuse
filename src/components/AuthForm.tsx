"use client";

import Image from "next/image";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { BrandMark } from "./AppShell";
import { ArrowRightIcon, CheckIcon } from "./icons";
import LocaleSwitch from "./LocaleSwitch";
import { useLocale } from "./LocaleProvider";
import { apiErrorText, getCommonDictionary } from "@/lib/messages/common";
import { getAuthDictionary } from "@/lib/messages/auth";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/lib/password";
import { postSignupHref } from "@/lib/freeToolActivation";

export default function AuthForm({
  mode,
  justReset = false,
  invited = false,
  activationSource,
  initialSalon = "",
}: {
  mode: "login" | "signup";
  justReset?: boolean;
  invited?: boolean;
  activationSource?: string;
  initialSalon?: string;
}) {
  const isSignup = mode === "signup";
  const router = useRouter();
  const [salonName, setSalonName] = useState(initialSalon);
  const [email, setEmail] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [demoPending, setDemoPending] = useState(false);
  const { locale } = useLocale();
  const t = getAuthDictionary(locale);
  const common = getCommonDictionary(locale);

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
            isSignup
              ? { salonName, email, password, companyWebsite, locale, ref: new URLSearchParams(window.location.search).get("ref") ?? "" }
              : { email, password },
          ),
        },
      );
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        message?: string;
      } | null;
      if (!res.ok) {
        setError(apiErrorText(locale, data, common.errors.generic));
        setPending(false);
        return;
      }
      const params = new URLSearchParams(window.location.search);
      router.push(
        isSignup
          ? postSignupHref(activationSource ?? params.get("from"), params.get("plan"))
          : "/app",
      );
      router.refresh();
    } catch {
      setError(common.errors.network);
      setPending(false);
    }
  }

  async function handleDemo() {
    setError("");
    setDemoPending(true);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      if (!res.ok) {
        setError(t.form.demoError);
        setDemoPending(false);
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      setError(common.errors.network);
      setDemoPending(false);
    }
  }

  return (
    <div className="relative flex min-h-dvh app-dark">
      <div className="absolute right-4 top-4 z-20 xl:right-8 xl:top-6">
        <LocaleSwitch />
      </div>
      {/* Left brand panel */}
      <aside className="relative hidden w-[46%] flex-col justify-between overflow-hidden bg-plum p-10 text-white lg:flex xl:p-14">
        <Image
          src="/images/manicure.webp"
          alt=""
          fill
          priority
          sizes="(max-width: 1023px) 1px, 46vw"
          className="object-cover opacity-45"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-plum via-plum/55 to-plum/25"
          aria-hidden="true"
        />
        <div className="relative">
          <Link href="/" className="inline-flex" aria-label="Polisha AI home">
            <BrandMark light />
          </Link>
          <p className="mt-16 max-w-md font-display text-4xl font-semibold leading-tight">
            {t.form.panelTitle}
          </p>
          <p className="mt-5 max-w-sm text-blush">{t.form.panelBody}</p>
        </div>
        <ul className="relative space-y-3">
          {t.form.perks.map((perk) => (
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
          <Link href="/" className="mb-8 inline-flex lg:hidden" aria-label="Polisha AI home">
            <BrandMark />
          </Link>

          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {isSignup ? t.form.signupTitle : t.form.loginTitle}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {isSignup ? t.form.signupSubtitle : t.form.loginSubtitle}
          </p>
          {justReset && (
            <p
              role="status"
              className="mt-5 rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink"
            >
              {t.form.resetSuccess}
            </p>
          )}

          {invited && (
            <p
              role="status"
              className="mt-6 rounded-xl border border-plum/20 bg-blush/60 px-3.5 py-2.5 text-sm text-ink"
            >
              {locale === "vi"
                ? "Bạn được một tiệm bạn mời: đăng ký xong và xác minh email, cả hai tiệm đều được +5 lượt tạo nội dung mỗi tháng."
                : "A fellow salon invited you: sign up and verify your email and both salons get +5 generations a month."}
            </p>
          )}
          {isSignup && activationSource && (
            <p role="status" className="mt-6 rounded-xl border border-plum/20 bg-blush/60 px-3.5 py-2.5 text-sm text-ink">
              {locale === "vi"
                ? "Mang theo kế hoạch từ công cụ miễn phí: đăng ký xong, Polisha dẫn thẳng tới danh sách khách cần nhắn — không phải nhập lại từ đầu."
                : "Bringing your free-tool plan with you: after signup, Polisha takes you straight to the clients to text — no starting over."}
            </p>
          )}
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
                  {t.form.salonName}
                </label>
                <input
                  id="salonName"
                  type="text"
                  className="input"
                  placeholder={t.form.salonNamePlaceholder}
                  value={salonName}
                  onChange={(e) => setSalonName(e.target.value)}
                  maxLength={120}
                  autoComplete="organization"
                />
              </div>
            )}
            <div>
              <label htmlFor="email" className="label">
                {t.form.email}
              </label>
              <input
                id="email"
                type="email"
                className="input"
                placeholder={t.form.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                aria-describedby={error ? "auth-error" : undefined}
              />
            </div>
            <div>
              <label htmlFor="password" className="label">
                {t.form.password}
              </label>
              <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className="input pr-16"
                placeholder={
                  isSignup
                    ? t.form.passwordPlaceholderNew(MIN_PASSWORD_LENGTH)
                    : t.form.passwordPlaceholderLogin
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
                aria-label={showPassword ? t.form.hidePassword : t.form.showPassword}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-2.5 py-2 text-xs font-semibold text-rose-dark transition hover:bg-blush"
              >
                {showPassword ? t.form.hide : t.form.show}
              </button>
              </div>
            </div>

            {!isSignup && (
              <p className="text-right text-sm">
                <Link
                  href="/forgot-password"
                  className="font-medium text-rose-dark hover:underline"
                >
                  {t.form.forgot}
                </Link>
              </p>
            )}

            {error && (
              <p
                id="auth-error"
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
                ? t.form.pending
                : isSignup
                  ? t.form.createAccount
                  : t.form.logIn}
              {!pending && <ArrowRightIcon className="h-4 w-4" />}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-muted">
            <span className="h-px flex-1 bg-line" />
            {t.form.or}
            <span className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            onClick={handleDemo}
            disabled={demoPending}
            className="btn-secondary w-full py-3 text-base"
          >
            {demoPending ? t.form.openingDemo : t.form.tryDemo}
          </button>
          <p className="mt-2 text-center text-xs text-muted">
            {t.form.demoHint}
          </p>

          <p className="mt-8 text-center text-sm text-muted">
            {isSignup ? (
              <>
                {t.form.haveAccount}{" "}
                <Link
                  href="/login"
                  className="font-semibold text-rose-dark hover:underline"
                >
                  {t.form.loginLink}
                </Link>
              </>
            ) : (
              <>
                {t.form.newTo}{" "}
                <Link
                  href="/signup"
                  className="font-semibold text-rose-dark hover:underline"
                >
                  {t.form.createFreeLink}
                </Link>
              </>
            )}
          </p>
          <p className="mt-4 text-center text-xs leading-relaxed text-muted">
            {t.form.termsPrefix}
            <Link href="/terms" className="underline hover:text-ink">
              {t.form.termsLink}
            </Link>
            {t.form.termsMid}
            <Link href="/privacy" className="underline hover:text-ink">
              {t.form.privacyLink}
            </Link>
            {t.form.termsSuffix}
          </p>
        </div>
      </main>
    </div>
  );
}
