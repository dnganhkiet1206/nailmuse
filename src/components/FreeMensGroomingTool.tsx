"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  MENS_GROOMING_MOMENTS,
  buildMensGroomingTexts,
  type MensGroomingMoment,
} from "@/lib/mensGroomingTexts";

export default function FreeMensGroomingTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [occasionPlan, setOccasionPlan] = useState("");
  const [lookPlan, setLookPlan] = useState("");
  const [servicePlan, setServicePlan] = useState("");
  const [perkPlan, setPerkPlan] = useState("");
    const [timesPlan, setTimesPlan] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<MensGroomingMoment>("first-visit");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildMensGroomingTexts({
        salon,
        clientName,
        occasionPlan,
        lookPlan,
        servicePlan,
        perkPlan,
        timesPlan,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, occasionPlan, lookPlan, servicePlan, perkPlan, timesPlan, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="mensOccasion" hint="Occasion, optional" value={occasionPlan} onChange={setOccasionPlan} />
        <ChoiceChips field="mensLook" hint="Finish, optional" value={lookPlan} onChange={setLookPlan} />
        <ChoiceChips field="mensService" hint="Service to offer, optional" value={servicePlan} onChange={setServicePlan} />
        <ChoiceChips field="perk" hint="Small thank-you perk, optional" value={perkPlan} onChange={setPerkPlan} />
        <ChoiceChips field="openings" hint="Two real openings, optional" value={timesPlan} onChange={setTimesPlan} />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Client first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
          <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
          </div>
        </details>
      </div>
      {!occasionPlan.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: the barrier is not price, it is not knowing what to ask for. Name the service plainly, say no polish is needed, and offer a quiet weekday chair at lunch or after work — an easy first visit becomes a standing rhythm.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {MENS_GROOMING_MOMENTS.map((m) => (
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
        Welcome first — never mock, never assume color is wanted or unwanted, and never promise to treat a nail or skin condition. Only message a client who asked to hear from you, or invite through a regular who asked to bring him. A small perk beats a discount, and he pays at the salon on the day.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha keeps the whole rhythm together: an easy first visit, a weekday maintenance chair, and event-ready grooming that rebooks itself.{" "}
        <Link href={freeToolSignupHref("mens-manicure", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
