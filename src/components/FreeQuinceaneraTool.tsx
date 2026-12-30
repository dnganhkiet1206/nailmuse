"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  QUINCEANERA_MOMENTS,
  buildQuinceaneraTexts,
  type QuinceaneraMoment,
} from "@/lib/quinceaneraTexts";

export default function FreeQuinceaneraTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [lookPlan, setLookPlan] = useState("");
  const [courtPlan, setCourtPlan] = useState("");
  const [servicePlan, setServicePlan] = useState("");
  const [perkPlan, setPerkPlan] = useState("");
    const [timesPlan, setTimesPlan] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<QuinceaneraMoment>("planning-invite");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildQuinceaneraTexts({
        salon,
        clientName,
        lookPlan,
        courtPlan,
        servicePlan,
        perkPlan,
        timesPlan,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, lookPlan, courtPlan, servicePlan, perkPlan, timesPlan, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="quinceLook" hint="Her dress-matched look, optional" value={lookPlan} onChange={setLookPlan} />
        <ChoiceChips field="quinceCourt" hint="Who sits side by side, optional" value={courtPlan} onChange={setCourtPlan} />
        <ChoiceChips field="service" hint="Service to offer, optional" value={servicePlan} onChange={setServicePlan} />
        <ChoiceChips field="perk" hint="Small family perk, optional" value={perkPlan} onChange={setPerkPlan} />
        <ChoiceChips field="openings" hint="Two real openings, optional" value={timesPlan} onChange={setTimesPlan} />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Mom / family contact first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Mom or family contact first name" />
          <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
          </div>
        </details>
      </div>
      {!lookPlan.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: families plan the quinceañera look months ahead — post one dress-matched set now and invite a dress photo. The salon picked in planning season seats the whole court in celebration week.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {QUINCEANERA_MOMENTS.map((m) => (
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
        Speak to the family planning the day — only message a family who shared their news with you or asked to hear from the salon. A small family perk beats a discount, and everyone pays at the salon on the day.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha keeps the whole court together: planning invite, side-by-side chairs, then the fresh set in celebration week.{" "}
        <Link href={freeToolSignupHref("quinceanera", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
