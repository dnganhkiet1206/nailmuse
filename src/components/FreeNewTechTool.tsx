"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  NEW_TECH_MOMENTS,
  buildNewTechTexts,
  type NewTechMoment,
} from "@/lib/newTechTexts";

export default function FreeNewTechTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
    const [specialtyPlan, setSpecialtyPlan] = useState("");
  const [startPlan, setStartPlan] = useState("");
  const [perkPlan, setPerkPlan] = useState("");
  const [techName, setTechName] = useState("");
  const [service, setService] = useState("");
  const [times, setTimes] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<NewTechMoment>("meet-her");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildNewTechTexts({
        salon,
        clientName,
        techName,
        specialtyPlan,
        startPlan,
        perkPlan,
        service,
        times,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, techName, specialtyPlan, startPlan, perkPlan, service, times, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="specialtyPlan" hint="What she does best, optional" value={specialtyPlan} onChange={setSpecialtyPlan} />
        <ChoiceChips field="techStartPlan" hint="When her book opens, optional" value={startPlan} onChange={setStartPlan} />
        <ChoiceChips field="perk" hint="Welcome perk, optional (never a discount)" value={perkPlan} onChange={setPerkPlan} />
        <ChoiceChips field="service" hint="Her service, optional (e.g. gel fill)" value={service} onChange={setService} />
        <ChoiceChips field="times" hint="Two real openings in her book" value={times} onChange={setTimes} />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="New tech's first name, optional" value={techName} maxLength={40}
          onChange={(e) => setTechName(e.target.value)} aria-label="New tech first name" />
          <input className="input" placeholder="Client's first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
          <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
          </div>
        </details>
      </div>
      {!times.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: pick two real openings in her book before you send — a welcome that ends with a chair to book fills her first weeks; one that only announces leaves a new hire sitting empty.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {NEW_TECH_MOMENTS.map((m) => (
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
        Regulars book a person, not a slot: a name, what she does best, when her book opens, and a chair to claim. Announce her only once she is bookable, regulars first, one reminder if gaps remain.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha writes the new-tech welcome for the whole
        book.{" "}
        <Link href={freeToolSignupHref("new-tech", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
