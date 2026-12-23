"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowRightIcon, CheckIcon } from "./icons";
import { useLocale } from "./LocaleProvider";
import { getGrowthDictionary } from "@/lib/messages/growth";
import {
  DEFAULT_SERVICES,
  FIRST_ACTION_HREF,
  SERVICE_PRESETS,
  buildMinimalProfile,
  firstWeekRequest,
  isPlausibleBookingLink,
  normalizeBookingLink,
} from "@/lib/onboarding";
import { todayIso } from "@/lib/dates";
import type { Profile } from "@/lib/types";

/**
 * Shortened onboarding, one screen: minimal salon profile (smart defaults,
 * optional fields stay optional) -> first week written in the same tap ->
 * dashboard ready-to-post list for the first useful action.
 */
export default function WelcomeForm({
  profile,
  nextHref,
  activationSource,
}: {
  profile: Profile;
  nextHref?: string;
  activationSource?: string;
}) {
  const router = useRouter();
  const { locale } = useLocale();
  const t = getGrowthDictionary(locale).welcome;
  const [salonName, setSalonName] = useState(profile.salonName);
  const [city, setCity] = useState(profile.city);
  const [bookingLink, setBookingLink] = useState(profile.bookingLink);
  const [services, setServices] = useState<string[]>(() =>
    profile.services.trim()
      ? SERVICE_PRESETS.filter((s) =>
          profile.services.toLowerCase().includes(s.toLowerCase()),
        )
      : [...DEFAULT_SERVICES],
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [limitReached, setLimitReached] = useState(false);

  function toggleService(service: string) {
    setServices((current) =>
      current.includes(service)
        ? current.filter((s) => s !== service)
        : [...current, service],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLimitReached(false);
    const link = normalizeBookingLink(bookingLink);
    if (link && !isPlausibleBookingLink(link)) {
      setError(t.invalidLink);
      return;
    }
    setPending(true);
    try {
      const minimal = buildMinimalProfile(profile, {
        salonName,
        city,
        services,
        bookingLink: link,
      });
      const saved = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(minimal),
      });
      if (!saved.ok) {
        setError(t.error);
        return;
      }
      if (activationSource && nextHref) {
        // Came from a free tool with a destination already chosen:
        // go straight there — no forced first-week generation spent.
        router.push(nextHref);
        router.refresh();
        return;
      }
      const week = await fetch("/api/generate/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(firstWeekRequest(todayIso())),
      });
      if (!week.ok) {
        const data = (await week.json().catch(() => null)) as {
          error?: string;
        } | null;
        if (data?.error === "limit_reached") setLimitReached(true);
        else setError(t.error);
        return;
      }
      router.push(nextHref ?? FIRST_ACTION_HREF);
      router.refresh();
    } catch {
      setError(t.error);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <p className="eyebrow">{t.eyebrow}</p>
      <h1 className="page-title mt-2">{t.title}</h1>
      <p className="mt-2 text-sm text-muted">{t.body}</p>
      {activationSource && (
        <p role="status" className="mt-4 rounded-xl border border-gold/50 bg-white px-4 py-3 text-sm font-semibold text-ink">
          {locale === "vi"
            ? "Xong bước này là tới thẳng nơi bạn đang làm dở — không tốn lượt tạo tuần đầu."
            : "Finish this step and you land straight where you left off — no first-week generation spent."}
        </p>
      )}

      <ol className="mt-5 flex flex-wrap gap-2" aria-label={t.title}>
        {t.steps.map((step, index) => (
          <li
            key={step}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold text-[11px] font-bold text-plum">
              {index + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>

      <form onSubmit={handleSubmit} className="card mt-6 space-y-5 p-6 sm:p-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="welcome-salon" className="label">
              {t.salonName}
            </label>
            <input
              id="welcome-salon"
              type="text"
              autoComplete="organization"
              className="input"
              maxLength={120}
              placeholder={t.salonNamePlaceholder}
              value={salonName}
              onChange={(e) => setSalonName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="welcome-city" className="label">
              {t.city}
            </label>
            <input
              id="welcome-city"
              type="text"
              autoComplete="address-level2"
              className="input"
              maxLength={120}
              placeholder={t.cityPlaceholder}
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
        </div>

        <fieldset>
          <legend className="label">{t.services}</legend>
          <div className="flex flex-wrap gap-2">
            {SERVICE_PRESETS.map((service) => {
              const active = services.includes(service);
              return (
                <button
                  key={service}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleService(service)}
                  className={`chip inline-flex min-h-11 items-center gap-1.5 ${active ? "chip-active" : ""}`}
                >
                  {active && <CheckIcon className="h-3.5 w-3.5" />}
                  {service}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div>
          <label htmlFor="welcome-booking" className="label">
            {t.bookingLink}
          </label>
          <input
            id="welcome-booking"
            type="text"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "welcome-error" : undefined}
            inputMode="url"
            autoComplete="url"
            spellCheck={false}
            className="input"
            maxLength={300}
            placeholder={t.bookingLinkPlaceholder}
            value={bookingLink}
            onChange={(e) => setBookingLink(e.target.value)}
          />
        </div>

        {error && (
          <p id="welcome-error" role="alert" className="rounded-xl border border-rose/40 bg-blush/60 px-4 py-3 text-sm text-ink">
            {error}
          </p>
        )}
        {limitReached && (
          <p role="status" className="rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink">
            {t.limitError}{" "}
            <Link href="/app" className="font-semibold underline underline-offset-2">
              {t.openDashboard}
            </Link>
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={pending}
            className="btn-primary min-h-14 flex-1 justify-center px-6 text-base font-bold disabled:opacity-60"
          >
            {pending ? t.creating : t.cta}
            <ArrowRightIcon className="h-4 w-4" />
          </button>
          <Link
            href={nextHref ?? "/app"}
            className="btn-secondary min-h-14 justify-center px-6"
          >
            {t.skip}
          </Link>
        </div>
      </form>
    </div>
  );
}
