"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { ADD_ON_MOMENTS, buildAddOnTexts, type AddOnMoment } from "@/lib/addOnTexts";

export default function FreeAddOnTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [addOnA, setAddOnA] = useState("");
  const [priceA, setPriceA] = useState("");
  const [minutesA, setMinutesA] = useState("");
  const [addOnB, setAddOnB] = useState("");
  const [priceB, setPriceB] = useState("");
  const [minutesB, setMinutesB] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<AddOnMoment>("chairside");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildAddOnTexts({
        salon,
        clientName,
        service,
        addOnA,
        priceA,
        minutesA,
        addOnB,
        priceB,
        minutesB,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, service, addOnA, priceA, minutesA, addOnB, priceB, minutesB, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="service" hint="Her usual service, optional (e.g. gel fill)" value={service} onChange={setService} className="sm:col-span-2" />
        <ChoiceChips field="addOn" hint="First add-on (e.g. chrome finish)" value={addOnA} onChange={setAddOnA} className="sm:col-span-2" />
        <ChoiceChips field="addOnPrice" hint="Its price, optional (e.g. $10)" value={priceA} onChange={setPriceA} />
        <ChoiceChips field="addOnMinutes" hint="Its extra minutes, optional (e.g. about 5 extra minutes)" value={minutesA} onChange={setMinutesA} />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Second option (optional)
          </summary>
          <div className="mt-3 space-y-4">
          <ChoiceChips field="addOn" hint="Second add-on (e.g. paraffin treatment)" value={addOnB} onChange={setAddOnB} className="sm:col-span-2" />
          <div className="grid gap-3 sm:grid-cols-2">
          <ChoiceChips field="addOnPrice" hint="Its price, optional (e.g. $12)" value={priceB} onChange={setPriceB} />
          <ChoiceChips field="addOnMinutes" hint="Its extra minutes, optional (e.g. about 10 extra minutes)" value={minutesB} onChange={setMinutesB} />
          </div>
          </div>
        </details>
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
      {!priceA.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: pick the exact price and minutes for both options — a clear
          small number said out loud sells, a vague upgrade does not. Two
          options turn the question into which one, not whether.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {ADD_ON_MOMENTS.map((m) => (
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
        Shuffle scripts
      </button>
      <div className="mt-6 space-y-4">
        {results.map((text, i) => (
          <div key={`${seed}-${moment}-${i}`} className="card p-5">
            <p className="text-sm leading-relaxed">{text}</p>
            <p className="meta-line mt-3">{text.length} characters</p>
            <CopyButton text={text} label="Copy script" className="btn-primary min-h-12 mt-4 w-full sm:w-auto" />
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">
        Ask once, mid-service, never at the register: two priced options
        with honest minutes, and an easy no that protects the relationship.
        A $10 add-on accepted by one client in three lifts every ticket
        without a new client, an ad, or a % discount — and the pre-visit
        text books the extra minutes instead of squeezing them.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha writes the add-on campaign for your regulars.{" "}
        <Link href={freeToolSignupHref("add-on", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
