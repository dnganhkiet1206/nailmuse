"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  TECH_DEPARTURE_MOMENTS,
  buildTechDepartureTexts,
  type TechDepartureMoment,
} from "@/lib/techDepartureTexts";

export default function FreeTechDepartureTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [techName, setTechName] = useState("");
  const [newTechName, setNewTechName] = useState("");
  const [service, setService] = useState("");
  const [notesPlan, setNotesPlan] = useState("");
  const [times, setTimes] = useState("");
  const [fitPlan, setFitPlan] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<TechDepartureMoment>("booked-soon");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildTechDepartureTexts({
        salon,
        clientName,
        techName,
        newTechName,
        service,
        notesPlan,
        times,
        fitPlan,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, techName, newTechName, service, notesPlan, times, fitPlan, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="notesPlan" hint="Her saved notes, optional" value={notesPlan} onChange={setNotesPlan} />
        <ChoiceChips field="service" hint="Her service, optional (e.g. gel fill)" value={service} onChange={setService} />
        <ChoiceChips field="times" hint="Two real times with the new tech" value={times} onChange={setTimes} />
        <ChoiceChips field="fitPlan" hint="Why the new tech fits her, optional" value={fitPlan} onChange={setFitPlan} />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Tech who moved on, optional" value={techName} maxLength={40}
          onChange={(e) => setTechName(e.target.value)} aria-label="Tech who moved on" />
          <input className="input" placeholder="New tech taking over, optional" value={newTechName} maxLength={40}
          onChange={(e) => setNewTechName(e.target.value)} aria-label="New tech" />
          <input className="input" placeholder="Client's first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
          <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
          </div>
        </details>
      </div>
      {!times.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: pick two real times with the new tech before you send — reach her regulars in the first 48 hours, before they go looking for her. A named tech with her notes keeps the book; silence hands it away.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {TECH_DEPARTURE_MOMENTS.map((m) => (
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
        When a tech moves on, her regulars follow the person who remembered their color and shape — unless the salon reaches them first. Tell them honestly, introduce one tech by name, show her notes are saved here, and give two real times. That is how the book stays.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha writes the tech-departure campaign for the next
        change.{" "}
        <Link href={freeToolSignupHref("tech-departure", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
