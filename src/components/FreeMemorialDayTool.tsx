"use client";

import CopyButton from "@/components/CopyButton";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { MEMORIAL_DAY_MOMENTS, buildMemorialDayTexts, type MemorialDayMoment } from "@/lib/memorialDayTexts";

export default function FreeMemorialDayTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [price, setPrice] = useState("");
  const [partyTiming, setPartyTiming] = useState("");
  const [holidayHours, setHolidayHours] = useState("");
  const [times, setTimes] = useState("");
  const [perk, setPerk] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<MemorialDayMoment>("regular-text");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildMemorialDayTexts({
        salon,
        clientName,
        service,
        price,
        partyTiming,
        holidayHours,
        times,
        perk,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, service, price, partyTiming, holidayHours, times, perk, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
        <input className="input" placeholder="Regular's first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Regular first name" />
        <input className="input" placeholder="Designs, optional (e.g. bright coral, sandal-ready pedicure, clean neutral)" value={service} maxLength={100}
          onChange={(e) => setService(e.target.value)} aria-label="Service in your own words" />
        <input className="input" placeholder="Price, optional (e.g. summer art from $55)" value={price} maxLength={100}
          onChange={(e) => setPrice(e.target.value)} aria-label="Price in your own words" />
        <input className="input" placeholder="Holiday timing, optional (e.g. before the long weekend)" value={partyTiming} maxLength={100}
          onChange={(e) => setPartyTiming(e.target.value)} aria-label="Holiday timing in your own words" />
        <input className="input" placeholder="Holiday hours, optional (e.g. open Memorial Day, 10am-5pm)" value={holidayHours} maxLength={100}
          onChange={(e) => setHolidayHours(e.target.value)} aria-label="Holiday hours in your own words" />
        <input className="input" placeholder="Two real times (e.g. Fri 5pm or Sat 11am)" value={times} maxLength={100}
          onChange={(e) => setTimes(e.target.value)} aria-label="Two real open times" />
        <input className="input" placeholder="Small perk, optional (e.g. free accent nail)" value={perk} maxLength={100}
          onChange={(e) => setPerk(e.target.value)} aria-label="Small perk in your own words" />
        <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
      </div>
      {!times.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: give two real times, state your holiday hours plainly and text
          regulars first — the summer routine locks in the same reply.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {MEMORIAL_DAY_MOMENTS.map((m) => (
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
        Memorial Day weekend wins with two lanes — the first bright summer set with a sandal-ready pedicure, and a clean neutral for clients who skip the theme — plus a design-vote post that starts the conversation, your holiday hours stated plainly, and the June/summer routine locked in one reply, so the holiday set becomes a standing summer chair. Keep the tone light and respectful: it is a remembrance weekend, not a sales party. Add value instead of a % discount, which comes straight out of the owner&apos;s share. Paid at the salon on the day, no deposit.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha times Memorial Day for you — early-May book open, regulars first, summer routine locked.{" "}
        <Link href={freeToolSignupHref("memorial-day", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
