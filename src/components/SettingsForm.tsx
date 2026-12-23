"use client";

import { useEffect, useRef, useState } from "react";
import MarginWarning from "./MarginWarning";
import type { FormEvent } from "react";
import { CheckIcon } from "./icons";
import { isTone, type ToneValue } from "@/lib/options";
import type { Profile } from "@/lib/types";
import { useLocale } from "./LocaleProvider";
import { apiErrorText, getCommonDictionary, toneText } from "@/lib/messages/common";
import { brandCompleteness } from "@/lib/brandMemory";
import { getSettingsDictionary } from "@/lib/messages/settings";

export default function SettingsForm({ initialProfile }: { initialProfile: Profile }) {
  const [salonName, setSalonName] = useState(initialProfile.salonName);
  const [city, setCity] = useState(initialProfile.city);
  const [services, setServices] = useState(initialProfile.services);
  const [specialties, setSpecialties] = useState(initialProfile.specialties);
  const [tone, setTone] = useState<string>(initialProfile.tone);
  const [bookingLink, setBookingLink] = useState(initialProfile.bookingLink);
  const [reviewLink, setReviewLink] = useState(initialProfile.reviewLink ?? "");
  const [audience, setAudience] = useState(initialProfile.audience);
  const [offer, setOffer] = useState(initialProfile.offer);
  const [priceList, setPriceList] = useState(initialProfile.priceList ?? "");
  const [hours, setHours] = useState(initialProfile.hours ?? "");
  const [baseline, setBaseline] = useState(initialProfile);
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

    const link = bookingLink.trim();
    if (link && !/^https?:\/\//i.test(link)) {
      setError(t.profile.errors.invalidLink);
      return;
    }
    if (!isTone(tone)) {
      setError(t.profile.errors.pickTone);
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

  const dirty =
    salonName !== baseline.salonName ||
    city !== baseline.city ||
    services !== baseline.services ||
    specialties !== baseline.specialties ||
    tone !== baseline.tone ||
    bookingLink !== baseline.bookingLink ||
    reviewLink !== (baseline.reviewLink ?? "") ||
    audience !== baseline.audience ||
    offer !== baseline.offer ||
    priceList !== (baseline.priceList ?? "") ||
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
      <div>
        <h2 className="text-2xl font-semibold">{t.profile.title}</h2>
        <p className="mt-1 text-sm text-muted">{t.profile.body}</p>
      </div>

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
        <div>
          <label htmlFor="city" className="label">
            {t.profile.city}
          </label>
          <input
            id="city"
            name="city"
            type="text"
            className="input"
            maxLength={120}
            placeholder={t.profile.cityPlaceholder}
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label htmlFor="services" className="label">
          {t.profile.services}
        </label>
        <textarea
          id="services"
          name="services"
          className="input min-h-[140px] resize-y leading-relaxed"
          maxLength={3000}
          rows={6}
          placeholder={t.profile.servicesPlaceholder}
          value={services}
          onChange={(e) => setServices(e.target.value)}
        />
        <p className="mt-1.5 text-xs text-muted">{t.profile.servicesHelp}</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="specialties" className="label">
            {t.profile.specialties}
          </label>
          <input
            id="specialties"
            name="specialties"
            type="text"
            className="input"
            maxLength={1000}
            placeholder={t.profile.specialtiesPlaceholder}
            value={specialties}
            onChange={(e) => setSpecialties(e.target.value)}
          />
        </div>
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
          <p className="mt-1 text-xs text-muted">{t.profile.reviewLinkHelp}</p>
          {/^https?:\/\/[^\s]+\.[^\s]+$/.test(reviewLink.trim()) && (
            <a href={reviewLink.trim()} target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-9 items-center text-sm font-semibold text-rose-dark underline underline-offset-4">
              {locale === "vi" ? "Mở thử link review ↗" : "Open review link to test ↗"}
            </a>
          )}
        </div>
      </div>

      <fieldset>
        <legend className="label">{t.profile.voiceTone}</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {(["friendly", "luxury", "playful", "minimal"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setTone(value satisfies ToneValue)}
              aria-pressed={tone === value}
              className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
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
        <div>
          <label htmlFor="audience" className="label">
            {t.profile.audience}
          </label>
          <input
            id="audience"
            name="audience"
            type="text"
            className="input"
            maxLength={1000}
            placeholder={t.profile.audiencePlaceholder}
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
          />
        </div>
        <div>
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
          <MarginWarning value={offer} locale={locale} />
          <p className="mt-1.5 text-xs text-muted">{t.profile.offerHelp}</p>
        </div>
      </div>

      <div className="space-y-5 rounded-2xl border border-line p-4 sm:p-5">
        <div>
          <h3 className="text-base font-semibold">
            {vi ? "Bộ nhớ thương hiệu (nhập một lần)" : "Brand memory (enter once)"}
          </h3>
          <p className="mt-1 text-sm text-muted">
            {vi
              ? `AI chỉ dùng giá, giờ và offer bạn nhập ở đây — không tự bịa. Đầy đủ ${brand.score}%.`
              : `AI only uses the prices, hours and offer you enter here — it never invents them. ${brand.score}% complete.`}
          </p>
        </div>
        <div>
          <label htmlFor="priceList" className="label">
            {vi ? "Bảng giá thật (mỗi dòng một dịch vụ)" : "Real price list (one service per line)"}
          </label>
          <textarea
            id="priceList"
            name="priceList"
            className="input min-h-[110px] resize-y leading-relaxed"
            maxLength={3000}
            rows={5}
            placeholder={"Gel Manicure $45\nGel-X Extensions $65\nClassic Pedicure $40"}
            value={priceList}
            onChange={(e) => setPriceList(e.target.value)}
          />
          <p className="mt-1.5 text-xs text-muted">
            {vi
              ? "Để trống nếu chưa muốn hiện giá — AI sẽ không nhắc giá nào."
              : "Leave blank if you don't want prices mentioned — AI won't state any price."}
          </p>
        </div>
        <div>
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
