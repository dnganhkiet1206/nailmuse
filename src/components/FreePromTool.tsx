"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { PROM_MOMENTS, buildPromTexts, type PromMoment } from "@/lib/promTexts";

export default function FreePromTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [promDate, setPromDate] = useState("");
  const [look, setLook] = useState("");
  const [price, setPrice] = useState("");
  const [groupSize, setGroupSize] = useState("");
  const [times, setTimes] = useState("");
  const [perk, setPerk] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<PromMoment>("group-reply");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildPromTexts({
        salon,
        clientName,
        promDate,
        look,
        price,
        groupSize,
        times,
        perk,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, promDate, look, price, groupSize, times, perk, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="promDate" hint="Prom date, optional (e.g. Sat May 9)" value={promDate} onChange={setPromDate} className="sm:col-span-2" />
        <ChoiceChips field="look" hint="Look, optional (e.g. Gel-X with chrome French tips)" value={look} onChange={setLook} className="sm:col-span-2" />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            More choices (optional)
          </summary>
          <div className="mt-3 space-y-4">
          <ChoiceChips field="price" hint="Price, optional (e.g. sets from $65)" value={price} onChange={setPrice} className="sm:col-span-2" />
          <ChoiceChips field="groupSize" hint="Group size, optional (e.g. 4 friends)" value={groupSize} onChange={setGroupSize} className="sm:col-span-2" />
          <ChoiceChips field="times" hint="Two real times (e.g. Thu 4pm or Fri 3pm)" value={times} onChange={setTimes} className="sm:col-span-2" />
          <ChoiceChips field="perk" hint="Small perk, optional (e.g. a free accent nail)" value={perk} onChange={setPerk} className="sm:col-span-2" />
          </div>
        </details>
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Organizer first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Organizer first name" />
          <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
          </div>
        </details>
      </div>
      {!times.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: open prom bookings in March and give two real times in
          the week of prom — groups decide fast when chairs sit side
          by side.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {PROM_MOMENTS.map((m) => (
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
        Prom weekends compress: several schools, the same few Fridays
        and Saturdays. Win with a dress-photo match, side-by-side
        chairs and a headcount check the week before — not a discount,
        which comes straight out of the owner&apos;s share. Paid at
        the salon on the day, no deposit, parents welcome.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha times prom season for you — open bookings in March,
        group replies, headcount checks, then graduation and
        Mother&apos;s Day right behind it.{" "}
        <Link href={freeToolSignupHref("prom", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
