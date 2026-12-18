"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { CheckIcon } from "./icons";
import { TONES, isTone, type ToneValue } from "@/lib/options";
import type { Profile } from "@/lib/types";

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
  const [baseline, setBaseline] = useState(initialProfile);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);

    const link = bookingLink.trim();
    if (link && !/^https?:\/\//i.test(link)) {
      setError("Booking link must start with http:// or https://");
      return;
    }
    if (!isTone(tone)) {
      setError("Please pick a tone.");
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
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        message?: string;
      } | null;
      if (!res.ok) {
        setError(data?.message || "Could not save your settings. Please try again.");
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
      });
      setSaved(true);
    } catch {
      setError("Network error. Please try again.");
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
    offer !== baseline.offer;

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
        <h2 className="text-2xl font-semibold">Salon profile</h2>
        <p className="mt-1 text-sm text-muted">
          Everything you write here shapes your captions, campaigns, hashtags
          and posting ideas. You can change it anytime.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="salonName" className="label">
            Salon name
          </label>
          <input
            id="salonName"
            name="salonName"
            type="text"
            autoComplete="organization"
            className="input"
            maxLength={120}
            placeholder="e.g. Luxe Nails & Spa"
            value={salonName}
            onChange={(e) => setSalonName(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="city" className="label">
            City &amp; state
          </label>
          <input
            id="city"
            name="city"
            type="text"
            className="input"
            maxLength={120}
            placeholder="e.g. Austin, TX"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label htmlFor="services" className="label">
          Services &amp; prices
        </label>
        <textarea
          id="services"
          name="services"
          className="input min-h-[140px] resize-y leading-relaxed"
          maxLength={3000}
          rows={6}
          placeholder={"Classic Manicure $30\nGel Manicure $45\nGel-X Extensions $65\nClassic Pedicure $40"}
          value={services}
          onChange={(e) => setServices(e.target.value)}
        />
        <p className="mt-1.5 text-xs text-muted">
          One service per line with the price. The first service is treated as
          your signature service in captions.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="specialties" className="label">
            Specialties
          </label>
          <input
            id="specialties"
            name="specialties"
            type="text"
            className="input"
            maxLength={1000}
            placeholder="e.g. Gel-X, chrome, cat-eye, bridal sets"
            value={specialties}
            onChange={(e) => setSpecialties(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="bookingLink" className="label">
            Booking link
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
            placeholder="https://yoursalon.com/book"
            value={bookingLink}
            onChange={(e) => setBookingLink(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="reviewLink" className="label">
            Google review link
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
            placeholder="https://g.page/r/your-salon/review"
            value={reviewLink}
            onChange={(e) => setReviewLink(e.target.value)}
          />
          <p className="mt-1 text-xs text-muted">
            Used by Review Booster so happy clients land straight on your
            Google review form.
          </p>
        </div>
      </div>

      <fieldset>
        <legend className="label">Voice &amp; tone</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {TONES.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setTone(option.value satisfies ToneValue)}
              aria-pressed={tone === option.value}
              className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                tone === option.value
                  ? "border-plum bg-plum text-white shadow-sm"
                  : "border-line bg-white text-ink hover:border-rose"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="audience" className="label">
            Who are your clients? (optional)
          </label>
          <input
            id="audience"
            name="audience"
            type="text"
            className="input"
            maxLength={1000}
            placeholder="e.g. Women 25–45, students, brides, regulars"
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="offer" className="label">
            Current offer (optional)
          </label>
          <input
            id="offer"
            name="offer"
            type="text"
            className="input"
            maxLength={300}
            placeholder="e.g. 20% off your first visit"
            value={offer}
            onChange={(e) => setOffer(e.target.value)}
          />
          <p className="mt-1.5 text-xs text-muted">
            Only write offers you actually run — Polisha AI will never invent a
            discount.
          </p>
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
          Saved. Your next calendar or campaign will use these details.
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
          {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
        </button>
        <span className="text-xs text-muted" role="status">
          {dirty ? (
            <>
              You have unsaved changes.
              <span className="hidden sm:inline"> Press ⌘S to save.</span>
            </>
          ) : (
            "Changes apply to everything you generate next."
          )}
        </span>
      </div>
    </form>
  );
}
