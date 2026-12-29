"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  PRICE_HOLD_MOMENTS,
  buildPriceHoldTexts,
  type PriceHoldMoment,
} from "@/lib/priceHoldTexts";

export default function FreePriceHoldTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [servicePlan, setServicePlan] = useState("");
  const [includedPlan, setIncludedPlan] = useState("");
  const [simplerPlan, setSimplerPlan] = useState("");
  const [perkPlan, setPerkPlan] = useState("");
  const [times, setTimes] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<PriceHoldMoment>("cheaper-elsewhere");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildPriceHoldTexts({
        salon,
        clientName,
        servicePlan,
        includedPlan,
        simplerPlan,
        perkPlan,
        times,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, servicePlan, includedPlan, simplerPlan, perkPlan, times, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="service" hint="The service she asked about, optional" value={servicePlan} onChange={setServicePlan} />
        <ChoiceChips field="priceIncludes" hint="What the price includes, optional" value={includedPlan} onChange={setIncludedPlan} />
        <ChoiceChips field="simplerOption" hint="A simpler set instead, optional" value={simplerPlan} onChange={setSimplerPlan} />
        <ChoiceChips field="perk" hint="A small perk instead, optional (never a discount)" value={perkPlan} onChange={setPerkPlan} />
        <ChoiceChips field="times" hint="Two real openings" value={times} onChange={setTimes} />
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
          Tip: pick two real openings before you send — a kind no that ends with a chair to book keeps the client; a bare no sends her to the cheaper salon.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {PRICE_HOLD_MOMENTS.map((m) => (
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
        The reply that holds your price is short: same price for everyone, what is included, a simpler set or a small perk instead — then two real openings. Every discount dollar comes out of the owner&apos;s share, so a kind no is pure margin.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha keeps your prices and your clients.{" "}
        <Link href={freeToolSignupHref("price-hold", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
