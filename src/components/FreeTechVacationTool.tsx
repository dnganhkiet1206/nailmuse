"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  TECH_VACATION_MOMENTS,
  buildTechVacationTexts,
  type TechVacationMoment,
} from "@/lib/techVacationTexts";

export default function FreeTechVacationTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [techName, setTechName] = useState("");
  const [coverName, setCoverName] = useState("");
  const [service, setService] = useState("");
  const [awayLength, setAwayLength] = useState("");
  const [times, setTimes] = useState("");
  const [coverPlan, setCoverPlan] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<TechVacationMoment>("heads-up");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildTechVacationTexts({
        salon,
        clientName,
        techName,
        coverName,
        service,
        awayLength,
        times,
        coverPlan,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, techName, coverName, service, awayLength, times, coverPlan, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="awayLength" hint="How long she is away, optional" value={awayLength} onChange={setAwayLength} />
        <ChoiceChips field="service" hint="Her service, optional (e.g. gel fill)" value={service} onChange={setService} />
        <ChoiceChips field="times" hint="Two real times — before she goes, first week back" value={times} onChange={setTimes} />
        <ChoiceChips field="coverPlan" hint="Cover plan while she is away, optional" value={coverPlan} onChange={setCoverPlan} />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Tech going away, optional" value={techName} maxLength={40}
          onChange={(e) => setTechName(e.target.value)} aria-label="Tech going away" />
          <input className="input" placeholder="Cover tech she trusts, optional" value={coverName} maxLength={40}
          onChange={(e) => setCoverName(e.target.value)} aria-label="Cover tech" />
          <input className="input" placeholder="Client's first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
          <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
          </div>
        </details>
      </div>
      {!times.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: pick two real times before you send — one before
          she goes, one in her first week back. A message that
          ends with a choice gets answered; an announcement
          alone gets read and forgotten, and her regulars book
          the salon down the road.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {TECH_VACATION_MOMENTS.map((m) => (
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
        A long trip home puts every regular&apos;s fill cycle
        inside the gap — she either books around the trip with
        you, or quietly tries the salon down the road. Tell
        regulars early, give two real choices, name the cover
        tech she trusts, and open her first week back to
        regulars first. That is how she returns to a full book.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha writes the tech-vacation campaign for the next
        trip.{" "}
        <Link href={freeToolSignupHref("tech-vacation", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
