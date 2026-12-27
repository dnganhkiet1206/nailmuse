"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  SLOW_DAY_MOMENTS,
  buildSlowDayTexts,
  type SlowDayMoment,
} from "@/lib/slowDayTexts";

export default function FreeSlowDayTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [perk, setPerk] = useState("");
  const [windowText, setWindowText] = useState("");
  const [openTimes, setOpenTimes] = useState("");
  const [bookingLink, setBookingLink] = useState("");
  const [moment, setMoment] = useState<SlowDayMoment>("quiet-window");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildSlowDayTexts({
        salon,
        clientName,
        perk,
        window: windowText,
        openTimes,
        bookingLink,
        moment,
        seed,
      }),
    [salon, clientName, perk, windowText, openTimes, bookingLink, moment, seed],
  );


  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="perk" hint="Your perk (e.g. a free accent nail)" value={perk} onChange={setPerk} className="sm:col-span-2" />
        <ChoiceChips field="windowText" hint="Quiet window (e.g. Tue–Thu 12–3pm)" value={windowText} onChange={setWindowText} className="sm:col-span-2" />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            More choices (optional)
          </summary>
          <div className="mt-3 space-y-4">
          <ChoiceChips field="openTimes" hint="Two open times (e.g. Tue 1pm or Wed 12:30pm)" value={openTimes} onChange={setOpenTimes} className="sm:col-span-2" />
          </div>
        </details>
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Her first name (optional)" value={clientName} maxLength={30}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
          <input className="input" placeholder="Booking link (optional)" value={bookingLink} maxLength={200}
          onChange={(e) => setBookingLink(e.target.value)} aria-label="Booking link" />
          </div>
        </details>
      </div>
      <p className="mt-4 text-sm font-semibold">Which quiet hours are you filling?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which quiet hours are you filling">
        {SLOW_DAY_MOMENTS.map((m) => (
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
        How slow-day texts actually work: find the block that stays empty
        week after week, then add a small perk inside that window only — an
        accent nail, a paraffin dip, a longer hand massage. A percent-off
        sign teaches your Saturday regulars to wait for Tuesday prices; a
        perk keeps your menu price and still fills the chair. Text the
        clients who can actually come midday, name two real times, and end
        the offer when the window ends. Only text clients who agreed to hear
        from you, and stop the moment they ask.
      </p>
      <p className="mt-4 text-sm text-muted">
        Want Polisha to spot your quiet hours and write the whole week —
        posts, rebook reminders, win-back texts and review replies?{" "}
        <Link href={freeToolSignupHref("slow-day", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
