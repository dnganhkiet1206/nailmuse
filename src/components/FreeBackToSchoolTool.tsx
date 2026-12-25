"use client";

import CopyButton from "@/components/CopyButton";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { BACK_TO_SCHOOL_MOMENTS, buildBackToSchoolTexts, type BackToSchoolMoment } from "@/lib/backToSchoolTexts";

export default function FreeBackToSchoolTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [price, setPrice] = useState("");
  const [schoolTiming, setSchoolTiming] = useState("");
  const [times, setTimes] = useState("");
  const [perk, setPerk] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<BackToSchoolMoment>("weekday-text");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildBackToSchoolTexts({
        salon,
        clientName,
        service,
        price,
        schoolTiming,
        times,
        perk,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, service, price, schoolTiming, times, perk, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
        <input className="input" placeholder="Regular's first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Regular first name" />
        <input className="input" placeholder="Service, optional (e.g. short gel set with simple nail art)" value={service} maxLength={100}
          onChange={(e) => setService(e.target.value)} aria-label="Service in your own words" />
        <input className="input" placeholder="Price, optional (e.g. gel sets from $40)" value={price} maxLength={100}
          onChange={(e) => setPrice(e.target.value)} aria-label="Price in your own words" />
        <input className="input" placeholder="School timing, optional (e.g. before the first day on Aug 18)" value={schoolTiming} maxLength={100}
          onChange={(e) => setSchoolTiming(e.target.value)} aria-label="School timing in your own words" />
        <input className="input" placeholder="Two real weekday times (e.g. Tue 4:30pm or Thu 5pm)" value={times} maxLength={100}
          onChange={(e) => setTimes(e.target.value)} aria-label="Two real open times" />
        <input className="input" placeholder="Small perk, optional (e.g. free simple nail-art accent)" value={perk} maxLength={100}
          onChange={(e) => setPerk(e.target.value)} aria-label="Small perk in your own words" />
        <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
      </div>
      {!times.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: give two real weekday times and text teachers and parents
          first — after-school chairs are the ones that sit empty.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {BACK_TO_SCHOOL_MOMENTS.map((m) => (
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
        Late August is the quiet stretch: sell the routine reset — practical sets, weekday times for teachers and parents, mom-and-student chairs side by side, and the September routine locked in the same reply. Add value instead of a student discount, which comes straight out of the owner&apos;s share. Paid at the salon on the day, no deposit.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha times back-to-school for you — routine reset, weekday chairs, September routine locked.{" "}
        <Link href={freeToolSignupHref("back-to-school", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
