"use client";

import { useEffect, useRef, useState } from "react";
import ChoiceChips from "@/components/ChoiceChips";
import { localizedChoiceOptions } from "@/lib/choiceOptions";
import MarginWarning from "./MarginWarning";
import type { FormEvent } from "react";
import { CheckIcon } from "./icons";
import { isTone, type ToneValue } from "@/lib/options";
import type { Profile } from "@/lib/types";
import { useLocale } from "./LocaleProvider";
import { apiErrorText, getCommonDictionary, toneText } from "@/lib/messages/common";
import { brandCompleteness } from "@/lib/brandMemory";
import { getSettingsDictionary } from "@/lib/messages/settings";
import AddressSearch, { type AddressValue } from "./AddressSearch";
import { ChipSetPicker, ServiceRowsEditor } from "./ProfileTemplatePickers";
import { deriveCity, parseLegacyCity } from "@/lib/address";
import {
  AUDIENCE_CHIPS,
  AUDIENCE_SETS,
  SPECIALTY_CHIPS,
  SPECIALTY_SETS,
  formatServiceRows,
  parseServiceRows,
  type ServiceRow,
} from "@/lib/profileTemplates";

export default function SettingsForm({ initialProfile }: { initialProfile: Profile }) {
  const [salonName, setSalonName] = useState(initialProfile.salonName);
  const [address, setAddress] = useState<AddressValue>(() => {
    const legacy = parseLegacyCity(initialProfile.city);
    return {
      addressLine: initialProfile.addressLine ?? "",
      cityName: initialProfile.cityName || legacy.cityName,
      stateCode: initialProfile.stateCode || legacy.stateCode,
      postalCode: initialProfile.postalCode ?? "",
      countryCode: initialProfile.countryCode ?? "",
      latitude: initialProfile.latitude ?? null,
      longitude: initialProfile.longitude ?? null,
      addressSource: initialProfile.addressSource ?? "",
    };
  });
  const [serviceRows, setServiceRows] = useState<ServiceRow[]>(() =>
    parseServiceRows(initialProfile.services, initialProfile.priceList ?? ""),
  );
  const [specialties, setSpecialties] = useState(initialProfile.specialties);
  const [tone, setTone] = useState<string>(initialProfile.tone);
  const [bookingLink, setBookingLink] = useState(initialProfile.bookingLink);
  const [reviewLink, setReviewLink] = useState(initialProfile.reviewLink ?? "");
  const [audience, setAudience] = useState(initialProfile.audience);
  const [offer, setOffer] = useState(initialProfile.offer);
  const [hours, setHours] = useState(initialProfile.hours ?? "");
  const [baseline, setBaseline] = useState(initialProfile);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const { locale } = useLocale();
  const t = getSettingsDictionary(locale);
  const common = getCommonDictionary(locale);
  const { services, priceList } = formatServiceRows(serviceRows);
  const city = deriveCity(address.cityName, address.stateCode);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);

    const link = bookingLink.trim();
    if (link && !/^https?:\/\//i.test(link)) {
      setError(t.profile.errors.invalidLink);
      return;
    }
    if (!isTone(tone)) {
      setError(t.profile.errors.pickTone);
      return;
    }
    if (address.postalCode.trim() && !/^\d{5}(-\d{4})?$/.test(address.postalCode.trim())) {
      setError(
        locale === "vi"
          ? "Mã ZIP phải dạng 78701 hoặc 78701-1234."
          : "ZIP code must look like 78701 or 78701-1234.",
      );
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          salonName,
          city,
          addressLine: address.addressLine,
          cityName: address.cityName,
          stateCode: address.stateCode,
          postalCode: address.postalCode.trim(),
          countryCode: address.countryCode,
          latitude: address.latitude,
          longitude: address.longitude,
          addressSource: address.addressSource,
          addressSuggestionId: address.suggestionId ?? "",
          services,
          specialties,
          tone,
          bookingLink: link,
          reviewLink: reviewLink.trim(),
          audience,
          offer,
          priceList,
          hours,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        message?: string;
      } | null;
      if (!res.ok) {
        setError(apiErrorText(locale, data, t.profile.errors.saveFailed));
        return;
      }
      setBaseline({
        ...baseline,
        salonName,
        city,
        addressLine: address.addressLine,
        cityName: address.cityName,
        stateCode: address.stateCode,
        postalCode: address.postalCode.trim(),
        countryCode: address.countryCode,
        latitude: address.latitude,
        longitude: address.longitude,
        addressSource: address.addressSource,
        services,
        specialties,
        tone: tone as ToneValue,
        bookingLink: link,
        reviewLink: reviewLink.trim(),
        audience,
        offer,
        priceList,
        hours,
      });
      setSaved(true);
    } catch {
      setError(common.errors.network);
    } finally {
      setSaving(false);
    }
  }

  const baselineRows = formatServiceRows(
    parseServiceRows(baseline.services, baseline.priceList ?? ""),
  );
  const dirty =
    salonName !== baseline.salonName ||
    city !== baseline.city ||
    address.addressLine !== (baseline.addressLine ?? "") ||
    address.cityName !== (baseline.cityName || parseLegacyCity(baseline.city).cityName) ||
    address.stateCode !== (baseline.stateCode || parseLegacyCity(baseline.city).stateCode) ||
    address.postalCode !== (baseline.postalCode ?? "") ||
    address.addressSource !== (baseline.addressSource ?? "") ||
    services !== baselineRows.services ||
    specialties !== baseline.specialties ||
    tone !== baseline.tone ||
    bookingLink !== baseline.bookingLink ||
    reviewLink !== (baseline.reviewLink ?? "") ||
    audience !== baseline.audience ||
    offer !== baseline.offer ||
    priceList !== baselineRows.priceList ||
    hours !== (baseline.hours ?? "");

  const brand = brandCompleteness({
    salonName, city, services, specialties, tone, bookingLink, reviewLink,
    audience, offer, priceList, hours,
  });
  const vi = locale === "vi";

  const formRef = useRef<HTMLFormElement>(null);

  // Unsaved profile edits shape every future caption — don't lose them to an
  // accidental tab close, and let ⌘S / Ctrl+S save like a native app.
  useEffect(() => {
    if (!dirty) return;
    function warnBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [dirty]);

  useEffect(() => {
    function saveOnShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (dirty && !saving) formRef.current?.requestSubmit();
      }
    }
    window.addEventListener("keydown", saveOnShortcut);
    return () => window.removeEventListener("keydown", saveOnShortcut);
  }, [dirty, saving]);

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="card space-y-6 p-6 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">{t.profile.title}</h2>
        </div>
        <span className="pill-plum min-h-8 px-3 py-1.5 text-xs" role="status">
          {vi ? `Hồ sơ đầy đủ ${brand.score}%` : `Profile ${brand.score}% complete`}
        </span>
      </div>

      <h3 className="border-t border-line pt-5 text-sm font-bold uppercase tracking-wide text-muted">
        {vi ? "1 · Tiệm & địa chỉ" : "1 · Salon & address"}
      </h3>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="salonName" className="label">
            {t.profile.salonName}
          </label>
          <input
            id="salonName"
            name="salonName"
            type="text"
            autoComplete="organization"
            className="input"
            maxLength={120}
            placeholder={t.profile.salonNamePlaceholder}
            value={salonName}
            onChange={(e) => setSalonName(e.target.value)}
          />
        </div>
      </div>

      <AddressSearch
        value={address}
        onChange={setAddress}
        locale={locale}
        idPrefix="settings-address"
      />

      <h3 className="border-t border-line pt-5 text-sm font-bold uppercase tracking-wide text-muted">
        {vi ? "2 · Dịch vụ, giá & đặc trưng" : "2 · Services, prices & specialties"}
      </h3>

      <div>
        <h3 className="label">{t.profile.services}</h3>
        <ServiceRowsEditor rows={serviceRows} onChange={setServiceRows} locale={locale} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="specialties" className="label">
            {t.profile.specialties}
          </label>
          <ChipSetPicker
            value={specialties}
            onChange={setSpecialties}
            locale={locale}
            sets={SPECIALTY_SETS}
            chips={SPECIALTY_CHIPS}
            idPrefix="specialties"
          />
          <details className="mt-2">
            <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
              {vi ? "Khác (gõ tay)" : "Different (type it)"}
            </summary>
            <input
              id="specialties"
              name="specialties"
              type="text"
              className="input mt-2 min-h-11"
              maxLength={1000}
              placeholder={t.profile.specialtiesPlaceholder}
              value={specialties}
              onChange={(e) => setSpecialties(e.target.value)}
            />
          </details>
        </div>
        <h3 className="border-t border-line pt-5 text-sm font-bold uppercase tracking-wide text-muted sm:col-span-2">
          {vi ? "3 · Link đặt lịch & review" : "3 · Booking & review links"}
        </h3>
        <div>
          <label htmlFor="bookingLink" className="label">
            {t.profile.bookingLink}
          </label>
          <input
            id="bookingLink"
            name="bookingLink"
            type="url"
            autoComplete="url"
            inputMode="url"
            spellCheck={false}
            className="input"
            maxLength={300}
            placeholder={t.profile.bookingLinkPlaceholder}
            value={bookingLink}
            onChange={(e) => setBookingLink(e.target.value)}
          />
          {bookingLink.trim().startsWith("http") && (
            <a
              href={bookingLink.trim()}
              target="_blank"
              rel="noreferrer"
              className="mt-1.5 inline-flex min-h-11 items-center text-sm font-semibold text-rose-dark underline underline-offset-4"
            >
              {locale === "vi" ? "Mở thử link đặt lịch" : "Open booking link to test"}
            </a>
          )}
        </div>
        <div>
          <label htmlFor="reviewLink" className="label">
            {t.profile.reviewLink}
          </label>
          <input
            id="reviewLink"
            name="reviewLink"
            type="url"
            autoComplete="url"
            inputMode="url"
            spellCheck={false}
            className="input"
            maxLength={300}
            placeholder={t.profile.reviewLinkPlaceholder}
            value={reviewLink}
            onChange={(e) => setReviewLink(e.target.value)}
          />
          {/^https?:\/\/[^\s]+\.[^\s]+$/.test(reviewLink.trim()) && (
            <a href={reviewLink.trim()} target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-9 items-center text-sm font-semibold text-rose-dark underline underline-offset-4">
              {locale === "vi" ? "Mở thử link review ↗" : "Open review link to test ↗"}
            </a>
          )}
        </div>
      </div>

      <h3 className="border-t border-line pt-5 text-sm font-bold uppercase tracking-wide text-muted">
        {vi ? "4 · Giọng văn, khách, ưu đãi & giờ" : "4 · Voice, clients, offer & hours"}
      </h3>

      <fieldset>
        <legend className="label">{t.profile.voiceTone}</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {(["friendly", "luxury", "playful", "minimal"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setTone(value satisfies ToneValue)}
              aria-pressed={tone === value}
              className={`min-h-11 rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                tone === value
                  ? "border-plum bg-plum text-white shadow-sm"
                  : "border-line bg-white text-ink hover:border-rose"
              }`}
            >
              {toneText(locale, value)}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="audience" className="label">
            {t.profile.audience}
          </label>
          <ChipSetPicker
            value={audience}
            onChange={setAudience}
            locale={locale}
            sets={AUDIENCE_SETS}
            chips={AUDIENCE_CHIPS}
            idPrefix="audience"
          />
          <details className="mt-2">
            <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
              {vi ? "Khác (gõ tay)" : "Different (type it)"}
            </summary>
            <input
              id="audience"
              name="audience"
              type="text"
              className="input mt-2 min-h-11"
              maxLength={1000}
              placeholder={t.profile.audiencePlaceholder}
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            />
          </details>
        </div>
        <div className="sm:col-span-2">
          <ChoiceChips
            label={t.profile.offer}
            value={offer}
            onChange={setOffer}
            options={localizedChoiceOptions("offer", vi)}
          />
          <details className="mt-2">
            <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
              {vi ? "Ưu đãi khác (gõ tay)" : "Different offer (type it)"}
            </summary>
            <label htmlFor="offer" className="label">
              {t.profile.offer}
            </label>
            <input
              id="offer"
              name="offer"
              type="text"
              className="input"
              maxLength={300}
              placeholder={t.profile.offerPlaceholder}
              value={offer}
              onChange={(e) => setOffer(e.target.value)}
            />
          </details>
          <MarginWarning value={offer} locale={locale} />
        </div>
      </div>

      <div>
        <ChoiceChips
          label={vi ? "Giờ mở cửa thật" : "Real opening hours"}
          value={hours}
          onChange={setHours}
          options={localizedChoiceOptions("hours", vi)}
        />
        <details className="mt-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            {vi ? "Giờ khác (gõ tay)" : "Different hours (type it)"}
          </summary>
          <label htmlFor="hours" className="label">
            {vi ? "Giờ mở cửa thật" : "Real opening hours"}
          </label>
          <input
            id="hours"
            name="hours"
            type="text"
            className="input"
            maxLength={300}
            placeholder="Mon–Sat 9am–7pm, Sun closed"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
          />
        </details>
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
          {t.profile.saved}
        </p>
      )}

      <div
        className={`sticky bottom-20 z-10 flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3 backdrop-blur transition lg:bottom-4 ${
          dirty
            ? "border-plum/25 bg-white/95 shadow-[0_16px_40px_-20px_rgba(71,35,58,0.5)]"
            : "border-transparent bg-transparent"
        }`}
      >
        <button
          type="submit"
          disabled={saving || !dirty}
          className="btn-primary px-6 py-3 text-base"
        >
          {saving
            ? t.profile.saving
            : dirty
              ? t.profile.saveChanges
              : t.profile.savedButton}
        </button>
        <span className="text-xs text-muted" role="status">
          {dirty ? (
            <>
              {t.profile.unsaved}
              <span className="hidden sm:inline">{t.profile.shortcutHint}</span>
            </>
          ) : (
            t.profile.changesApply
          )}
        </span>
      </div>
    </form>
  );
}
