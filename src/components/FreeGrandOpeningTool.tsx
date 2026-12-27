"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  GRAND_OPENING_MOMENTS,
  buildGrandOpeningTexts,
  type GrandOpeningMoment,
} from "@/lib/grandOpeningTexts";

export default function FreeGrandOpeningTool() {
  const [salon, setSalon] = useState("");
  const [location, setLocation] = useState("");
  const [openingDate, setOpeningDate] = useState("");
  const [services, setServices] = useState("");
  const [hours, setHours] = useState("");
  const [perk, setPerk] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<GrandOpeningMoment>("coming-soon");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildGrandOpeningTexts({
        salon,
        location,
        openingDate,
        services,
        hours,
        perk,
        contact,
        moment,
        seed,
      }),
    [salon, location, openingDate, services, hours, perk, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="openingDate" hint="Opening date (e.g. Saturday, January 10)" value={openingDate} onChange={setOpeningDate} className="sm:col-span-2" />
        <ChoiceChips field="services" hint="Featured services (e.g. gel manicures, spa pedicures, nail art)" value={services} onChange={setServices} className="sm:col-span-2" />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            More choices (optional)
          </summary>
          <div className="mt-3 space-y-4">
          <ChoiceChips field="hours" hint="Hours, optional (e.g. open Mon-Sat 9am-7pm)" value={hours} onChange={setHours} className="sm:col-span-2" />
          <ChoiceChips field="perk" hint="Opening perk, optional (e.g. a free accent nail)" value={perk} onChange={setPerk} className="sm:col-span-2" />
          </div>
        </details>
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Address / neighborhood (e.g. 123 Main St, Riverside)" value={location} maxLength={90}
          onChange={(e) => setLocation(e.target.value)} aria-label="Address or neighborhood in your own words" />
          <input className="input" placeholder="Booking link or phone (optional)" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Booking link or phone" />
          </div>
        </details>
      </div>
      {!location.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: neighbors book the salon they can picture. A real address
          or cross street in every post — &ldquo;123 Main St, next to
          the coffee shop&rdquo; — turns a pretty announcement into a
          place people can actually walk into.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which stage are you in?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which stage are you in">
        {GRAND_OPENING_MOMENTS.map((m) => (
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
        How openings actually fill: in stages, each post with a
        different job. Coming soon makes the salon familiar — real
        location, a glimpse of the space and the menu — and collects a
        list of neighbors who want first pick. Bookings open gives that
        list the confirmed date, hours and one clear way to book before
        you announce it everywhere. Opening week shows the finished
        space and repeats the address and hours, because most people
        need to see a new salon a few times before they walk in. Skip
        the blanket percentage off: a small perk you choose, like an
        accent nail, costs less than cutting every ticket — and when
        techs are paid on the full service total, a percentage cut comes
        straight out of your share. Clients pay at the salon on the day;
        the list and the first chairs do the selling.
      </p>
      <p className="mt-4 text-sm text-muted">
        Opening week is the start, not the finish — the salons that stay
        full turn first visits into regulars. Polisha builds your client
        list from day one and writes the rebook reminders and weekly
        posts that keep chairs full.{" "}
        <Link href={freeToolSignupHref("grand-opening", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
