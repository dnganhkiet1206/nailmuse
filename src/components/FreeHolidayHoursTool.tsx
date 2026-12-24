"use client";

import CopyButton from "@/components/CopyButton";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  HOLIDAY_HOURS_MOMENTS,
  buildHolidayHoursTexts,
  type HolidayHoursMoment,
} from "@/lib/holidayHoursTexts";

export default function FreeHolidayHoursTool() {
  const [salon, setSalon] = useState("");
  const [occasion, setOccasion] = useState("");
  const [closedDates, setClosedDates] = useState("");
  const [specialHours, setSpecialHours] = useState("");
  const [lastOpenings, setLastOpenings] = useState("");
  const [reopening, setReopening] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<HolidayHoursMoment>("announce");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildHolidayHoursTexts({
        salon,
        occasion,
        closedDates,
        specialHours,
        lastOpenings,
        reopening,
        contact,
        moment,
        seed,
      }),
    [salon, occasion, closedDates, specialHours, lastOpenings, reopening, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
        <input className="input" placeholder="Occasion (e.g. Christmas, Lunar New Year (Tet))" value={occasion} maxLength={50}
          onChange={(e) => setOccasion(e.target.value)} aria-label="Occasion in your own words" />
        <input className="input" placeholder="Closed dates (e.g. closed Dec 25-26)" value={closedDates} maxLength={90}
          onChange={(e) => setClosedDates(e.target.value)} aria-label="Closed dates in your own words" />
        <input className="input" placeholder="Special hours, optional (e.g. Dec 24 open 9am-4pm)" value={specialHours} maxLength={90}
          onChange={(e) => setSpecialHours(e.target.value)} aria-label="Special hours in your own words" />
        <input className="input" placeholder="Last openings before closing (e.g. 2 chairs left Thu morning)" value={lastOpenings} maxLength={90}
          onChange={(e) => setLastOpenings(e.target.value)} aria-label="Last openings in your own words" />
        <input className="input" placeholder="Reopening (e.g. back Sat Dec 27 at 10am)" value={reopening} maxLength={90}
          onChange={(e) => setReopening(e.target.value)} aria-label="Reopening in your own words" />
        <input className="input" placeholder="Booking link or phone (optional)" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Booking link or phone" />
      </div>
      {!closedDates.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: exact closed dates are the whole message. Clients plan
          around specifics — &ldquo;closed Dec 25-26, back Dec 27&rdquo;
          books the chairs before and after; a vague &ldquo;holiday
          hours may vary&rdquo; sends them to the next salon on Google.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which message do you need?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which message do you need">
        {HOLIDAY_HOURS_MOMENTS.map((m) => (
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
        How holiday closures actually make money: the deadline is real,
        so the price never needs to move. Announce exact closed dates
        and special hours early, name the last real openings before you
        close, and regulars book themselves in rather than drift into
        slow January. While closed, a warm auto-reply that takes a name,
        service and preferred day turns silence into a reopening-week
        waitlist. The morning you reopen, say so everywhere — Google
        Business Profile hours first, then social — because the first
        salon back collects everyone&apos;s overdue fills. Closing for
        Lunar New Year (Tet)? The same three messages work: fresh sets
        before Tet, a kind closed reply during, first chairs after.
      </p>
      <p className="mt-4 text-sm text-muted">
        Holiday weeks are won in advance — keeping every chair full the
        rest of the year is the weekly work. Polisha writes the hours
        updates, the rebook reminders and the whole week of posts.{" "}
        <Link href={freeToolSignupHref("holiday-hours", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
