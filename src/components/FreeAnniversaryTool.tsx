"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  ANNIVERSARY_MOMENTS,
  buildAnniversaryTexts,
  type AnniversaryMoment,
} from "@/lib/anniversaryTexts";

export default function FreeAnniversaryTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [servicePlan, setServicePlan] = useState("");
  const [yearsPlan, setYearsPlan] = useState("");
  const [windowPlan, setWindowPlan] = useState("");
  const [perkPlan, setPerkPlan] = useState("");
  const [times, setTimes] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<AnniversaryMoment>("regulars-first");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildAnniversaryTexts({
        salon,
        clientName,
        servicePlan,
        yearsPlan,
        windowPlan,
        perkPlan,
        times,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, servicePlan, yearsPlan, windowPlan, perkPlan, times, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="anniversaryYears" hint="The milestone, optional" value={yearsPlan} onChange={setYearsPlan} />
        <ChoiceChips field="anniversaryWindow" hint="Celebration window, optional" value={windowPlan} onChange={setWindowPlan} />
        <ChoiceChips field="service" hint="Signature service, optional" value={servicePlan} onChange={setServicePlan} />
        <ChoiceChips field="perk" hint="A small thank-you perk, optional (never a discount)" value={perkPlan} onChange={setPerkPlan} />
        <ChoiceChips field="times" hint="Two real quiet-slot openings" value={times} onChange={setTimes} />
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
          Tip: pick two real quiet-slot openings before you send — regulars first, then quiet clients, then public. A thank-you that ends with a chair to book fills the week.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {ANNIVERSARY_MOMENTS.map((m) => (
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
        Layer it: regulars a week before the public, quiet clients next, public last. One signature service in quiet weekday slots plus a small thank-you fills the same chairs a blanket discount would — at full price.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha sends the thank-you to every regular, in the right order.{" "}
        <Link href={freeToolSignupHref("anniversary", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
