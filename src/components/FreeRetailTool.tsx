"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  RETAIL_MOMENTS,
  buildRetailTexts,
  type RetailMoment,
} from "@/lib/retailTexts";

export default function FreeRetailTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [productPlan, setProductPlan] = useState("");
  const [benefitPlan, setBenefitPlan] = useState("");
  const [routinePlan, setRoutinePlan] = useState("");
  const [pricePlan, setPricePlan] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<RetailMoment>("at-chair");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildRetailTexts({
        salon,
        clientName,
        productPlan,
        benefitPlan,
        routinePlan,
        pricePlan,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, productPlan, benefitPlan, routinePlan, pricePlan, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="retailProduct" hint="The product, optional" value={productPlan} onChange={setProductPlan} />
        <ChoiceChips field="retailBenefit" hint="What it does for her set, optional" value={benefitPlan} onChange={setBenefitPlan} />
        <ChoiceChips field="retailRoutine" hint="The simple routine, optional" value={routinePlan} onChange={setRoutinePlan} />
        <ChoiceChips field="retailPrice" hint="Your price, optional" value={pricePlan} onChange={setPricePlan} />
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
      {!productPlan.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: pick the one product she just felt on her own nails — cuticle oil first. One recommendation per appointment, bottle in hand, price named once, easy no.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {RETAIL_MOMENTS.map((m) => (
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
        Retail is margin without chair time: one product she already felt in the chair, a routine she can keep, and a refill nudge before the bottle runs dry. No bundle discount, no pressure — she pays at the desk when she picks it up.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha reminds every buyer before she runs out, so the refill lands on her next visit.{" "}
        <Link href={freeToolSignupHref("retail", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
