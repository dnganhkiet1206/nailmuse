"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { LATE_ARRIVAL_MOMENTS, buildLateArrivalTexts, type LateArrivalMoment } from "@/lib/lateArrivalTexts";

export default function FreeLateArrivalTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [grace, setGrace] = useState("");
  const [appointment, setAppointment] = useState("");
  const [simpler, setSimpler] = useState("");
  const [newTime, setNewTime] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<LateArrivalMoment>("policy-line");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () => buildLateArrivalTexts({ salon, clientName, service, grace, appointment, simpler, newTime, contact, moment, seed }),
    [salon, clientName, service, grace, appointment, simpler, newTime, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="service" hint="Her booked service, optional (e.g. gel fill)" value={service} onChange={setService} className="sm:col-span-2" />
        <ChoiceChips field="gracePeriod" hint="Your grace period, optional (e.g. 10 minutes)" value={grace} onChange={setGrace} />
        <ChoiceChips field="appointment" hint="Her booked time (e.g. today 2pm)" value={appointment} onChange={setAppointment} />
        <ChoiceChips field="simplerService" hint="Simpler version that fits, optional" value={simpler} onChange={setSimpler} />
        <ChoiceChips field="nextOpening" hint="A real new time, optional (e.g. Thu 2pm)" value={newTime} onChange={setNewTime} />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Client's first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
          <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
          </div>
        </details>
      </div>
      {!grace.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: pick one grace number and put it in every confirmation
          and reminder — a late policy only works if she saw it
          before she was late.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {LATE_ARRIVAL_MOMENTS.map((m) => (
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
        Greet her warmly first, state the plan not the problem, and
        never lecture. One grace number, shared before the day, plus
        two real choices in the moment — that is how a late arrival
        stays one late arrival instead of pushing every chair after
        her.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha writes the late-arrival campaign for the day it
        happens.{" "}
        <Link href={freeToolSignupHref("late-arrival", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
