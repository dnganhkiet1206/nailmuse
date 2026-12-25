"use client";

import CopyButton from "@/components/CopyButton";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { GRADUATION_MOMENTS, buildGraduationTexts, type GraduationMoment } from "@/lib/graduationTexts";

export default function FreeGraduationTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [ceremonyDate, setCeremonyDate] = useState("");
  const [schoolColors, setSchoolColors] = useState("");
  const [look, setLook] = useState("");
  const [price, setPrice] = useState("");
  const [groupSize, setGroupSize] = useState("");
  const [times, setTimes] = useState("");
  const [perk, setPerk] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<GraduationMoment>("family-reply");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildGraduationTexts({
        salon,
        clientName,
        ceremonyDate,
        schoolColors,
        look,
        price,
        groupSize,
        times,
        perk,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, ceremonyDate, schoolColors, look, price, groupSize, times, perk, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
        <input className="input" placeholder="Organizer first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Organizer first name" />
        <input className="input" placeholder="Ceremony date, optional (e.g. Sat May 30)" value={ceremonyDate} maxLength={60}
          onChange={(e) => setCeremonyDate(e.target.value)} aria-label="Ceremony date in your own words" />
        <input className="input" placeholder="School colors, optional (e.g. navy and gold)" value={schoolColors} maxLength={60}
          onChange={(e) => setSchoolColors(e.target.value)} aria-label="School colors in your own words" />
        <input className="input" placeholder="Look, optional (e.g. gel manicure, chrome accent)" value={look} maxLength={100}
          onChange={(e) => setLook(e.target.value)} aria-label="Look in your own words" />
        <input className="input" placeholder="Price, optional (e.g. sets from $55)" value={price} maxLength={100}
          onChange={(e) => setPrice(e.target.value)} aria-label="Price in your own words" />
        <input className="input" placeholder="Who is coming, optional (e.g. graduate + mom + sister)" value={groupSize} maxLength={60}
          onChange={(e) => setGroupSize(e.target.value)} aria-label="Who is coming, in your own words" />
        <input className="input" placeholder="Two real times (e.g. Thu 4pm or Fri 2pm)" value={times} maxLength={100}
          onChange={(e) => setTimes(e.target.value)} aria-label="Two real open times" />
        <input className="input" placeholder="Small perk, optional (e.g. free accent nail in school colors)" value={perk} maxLength={100}
          onChange={(e) => setPerk(e.target.value)} aria-label="Small perk in your own words" />
        <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
      </div>
      {!times.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: give two real times one to three days before the
          ceremony — not the morning of — and seat mom or sister
          beside the graduate.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {GRADUATION_MOMENTS.map((m) => (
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
        Graduation dates are fixed and ceremony-week Saturdays go first. Win with school colors, family chairs side by side and a set done one to three days ahead — not a discount, which comes straight out of the owner&apos;s share. Everyone pays at the salon on the day, no deposit.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha times graduation season for you — bookings open, family replies, ceremony-week confirmations, then summer pedicures right behind it.{" "}
        <Link href={freeToolSignupHref("graduation", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
