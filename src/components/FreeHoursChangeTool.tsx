"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  HOURS_CHANGE_MOMENTS,
  buildHoursChangeTexts,
  type HoursChangeMoment,
} from "@/lib/hoursChangeTexts";

export default function FreeHoursChangeTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
    const [changePlan, setMovePlan] = useState("");
  const [startPlan, setDistancePlan] = useState("");
  const [bookedPlan, setParkingPlan] = useState("");
  const [service, setService] = useState("");
  const [times, setTimes] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<HoursChangeMoment>("more-hours");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildHoursChangeTexts({
        salon,
        clientName,
        changePlan,
        startPlan,
        bookedPlan,
        service,
        times,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, changePlan, startPlan, bookedPlan, service, times, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="changePlan" hint="What changed, optional" value={changePlan} onChange={setMovePlan} />
        <ChoiceChips field="startPlan" hint="When it starts, optional" value={startPlan} onChange={setDistancePlan} />
        <ChoiceChips field="bookedPlan" hint="Already-booked appointments, optional" value={bookedPlan} onChange={setParkingPlan} />
        <ChoiceChips field="service" hint="Her service, optional (e.g. gel fill)" value={service} onChange={setService} />
        <ChoiceChips field="times" hint="Two real times in the new hours" value={times} onChange={setTimes} />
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
      {!times.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: pick two real times in the new hours before you send — an hours notice that ends with a chair to book keeps regulars; one that only announces leaves new hours empty and moved regulars drifting.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {HOURS_CHANGE_MOMENTS.map((m) => (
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
        Regulars who hear the new hours from you first — what changed, when it starts, and a chair to book — stay. Regulars who discover their usual time is gone book the salon whose hours still fit.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha writes the hours-change campaign for the whole
        book.{" "}
        <Link href={freeToolSignupHref("hours-change", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
