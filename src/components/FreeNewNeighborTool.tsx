"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  NEW_NEIGHBOR_MOMENTS,
  buildNewNeighborTexts,
  type NewNeighborMoment,
} from "@/lib/newNeighborTexts";

export default function FreeNewNeighborTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [partnerPlan, setPartnerPlan] = useState("");
  const [servicePlan, setServicePlan] = useState("");
  const [perkPlan, setPerkPlan] = useState("");
  const [findUsPlan, setFindUsPlan] = useState("");
  const [timesPlan, setTimesPlan] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<NewNeighborMoment>("partner-pitch");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildNewNeighborTexts({
        salon,
        clientName,
        partnerPlan,
        servicePlan,
        perkPlan,
        findUsPlan,
        timesPlan,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, partnerPlan, servicePlan, perkPlan, findUsPlan, timesPlan, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="neighborPartner" hint="Who hands out your cards, optional" value={partnerPlan} onChange={setPartnerPlan} />
        <ChoiceChips field="service" hint="First service to start with, optional" value={servicePlan} onChange={setServicePlan} />
        <ChoiceChips field="perk" hint="Small welcome perk, optional" value={perkPlan} onChange={setPerkPlan} />
        <ChoiceChips field="neighborFindUs" hint="How she finds you, optional" value={findUsPlan} onChange={setFindUsPlan} />
        <ChoiceChips field="openings" hint="Two real openings, optional" value={timesPlan} onChange={setTimesPlan} />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Neighbor's first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Neighbor first name" />
          <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
          </div>
        </details>
      </div>
      {!partnerPlan.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: start with three partners within a short drive — a leasing office, a realtor, the hair salon nearby. One good partner sends steadier clients than months of posts.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {NEW_NEIGHBOR_MOMENTS.map((m) => (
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
        The partner hands the card over — never ask for anyone&apos;s contact details, and only follow up with neighbors who asked to hear from you. A small welcome perk beats a discount, and she pays at the salon on the day.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha turns that first visit into a regular: welcome, second visit booked before she leaves, then her usual rhythm.{" "}
        <Link href={freeToolSignupHref("new-neighbor", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
