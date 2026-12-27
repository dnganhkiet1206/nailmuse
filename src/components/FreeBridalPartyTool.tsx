"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  BRIDAL_PARTY_MOMENTS,
  buildBridalPartyTexts,
  type BridalPartyMoment,
} from "@/lib/bridalPartyTexts";

export default function FreeBridalPartyTool() {
  const [salon, setSalon] = useState("");
  const [occasion, setOccasion] = useState("");
  const [capacity, setCapacity] = useState("");
  const [services, setServices] = useState("");
  const [pricePerPerson, setPricePerPerson] = useState("");
  const [hostPerk, setHostPerk] = useState("");
  const [openings, setOpenings] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<BridalPartyMoment>("reply-inquiry");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildBridalPartyTexts({
        salon,
        occasion,
        capacity,
        services,
        pricePerPerson,
        hostPerk,
        openings,
        contact,
        moment,
        seed,
      }),
    [salon, occasion, capacity, services, pricePerPerson, hostPerk, openings, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="occasion" hint="Occasion (e.g. bridal party, bachelorette)" value={occasion} onChange={setOccasion} className="sm:col-span-2" />
        <ChoiceChips field="capacity" hint="Group size you can seat (e.g. up to 8 guests side by side)" value={capacity} onChange={setCapacity} className="sm:col-span-2" />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            More choices (optional)
          </summary>
          <div className="mt-3 space-y-4">
          <ChoiceChips field="services" hint="Services groups choose (e.g. Gel-X sets and luxury pedicures)" value={services} onChange={setServices} className="sm:col-span-2" />
          <ChoiceChips field="pricePerPerson" hint="Price per person (e.g. $65 per person)" value={pricePerPerson} onChange={setPricePerPerson} className="sm:col-span-2" />
          <ChoiceChips field="hostPerk" hint="Host perk, optional (e.g. refreshments on us for the group)" value={hostPerk} onChange={setHostPerk} className="sm:col-span-2" />
          <ChoiceChips field="openings" hint="Group openings (e.g. Saturday mornings this spring)" value={openings} onChange={setOpenings} className="sm:col-span-2" />
          </div>
        </details>
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Booking link or phone (optional)" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Booking link or phone" />
          </div>
        </details>
      </div>
      {!pricePerPerson.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: the organizer messages several salons the same evening and
          books the first clear reply. A real per-person price in your
          first message is what wins the group — &ldquo;call for
          pricing&rdquo; is what loses it.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which message do you need?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which message do you need">
        {BRIDAL_PARTY_MOMENTS.map((m) => (
          <button key={m.value} type="button" aria-pressed={moment === m.value}
            onClick={() => setMoment(m.value)}
            className={`min-h-12 rounded-full border px-4 text-sm font-semibold transition active:scale-[0.97] ${
              moment === m.value ? "border-plum bg-plum text-white" : "border-line bg-white"
            }`}>
            {m.label}
          </button>
        ))}
      </div>
      <button type="button" className="btn-secondary mt-4" onClick={() => setSeed((s) => s + 1)}>
        Shuffle texts
      </button>
      <div className="mt-6 space-y-4">
        {results.map((text, i) => (
          <div key={`${seed}-${moment}-${i}`} className="card p-5">
            <p className="text-sm leading-relaxed">{text}</p>
            <p className="meta-line mt-3">{text.length} characters</p>
            <CopyButton text={text} label="Copy text" className="btn-primary min-h-12 mt-4 w-full sm:w-auto" />
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">
        How group bookings are actually won: one bridal or bachelorette
        morning can be worth more than a whole slow week of single
        appointments, and the organizer usually messages a handful of
        salons in one evening. Reply fast and complete — how many you
        can seat together, the per-person price, one host perk instead
        of discounting every ticket, and a single next step (date, group
        size, services in one reply). Everyone pays at the salon on the
        day, so there is nothing awkward to collect in advance. The
        week of, confirm the final headcount so chairs are not held for
        guests who dropped out. Serving drinks? Check your local rules
        first — refreshments you can offer legally are the perk that
        photographs well anyway.
      </p>
      <p className="mt-4 text-sm text-muted">
        One group morning fills the salon once — keeping every chair
        full all week is the weekly work. Polisha writes the group
        invites, the rebook reminders and the whole week of posts.{" "}
        <Link href={freeToolSignupHref("bridal-party", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
