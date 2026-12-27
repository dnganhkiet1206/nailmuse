"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { STANDING_MOMENTS, buildStandingTexts, type StandingMoment } from "@/lib/standingTexts";

export default function FreeStandingTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [cadence, setCadence] = useState("");
  const [slot, setSlot] = useState("");
  const [perk, setPerk] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<StandingMoment>("offer-regular");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildStandingTexts({
        salon,
        clientName,
        service,
        cadence,
        slot,
        perk,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, service, cadence, slot, perk, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="service" hint="Her usual service, optional (e.g. gel fill)" value={service} onChange={setService} className="sm:col-span-2" />
        <ChoiceChips field="cadence" hint="Her rhythm, optional (e.g. every 3 weeks)" value={cadence} onChange={setCadence} className="sm:col-span-2" />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            More choices (optional)
          </summary>
          <div className="mt-3 space-y-4">
          <ChoiceChips field="slot" hint="The standing time you can really hold (e.g. Sat 11am)" value={slot} onChange={setSlot} className="sm:col-span-2" />
          <ChoiceChips field="perk" hint="Small perk, optional (e.g. a free accent nail on us)" value={perk} onChange={setPerk} className="sm:col-span-2" />
          </div>
        </details>
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Regular's first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Regular first name" />
          <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
          </div>
        </details>
      </div>
      {!slot.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: name the exact standing time you can hold and offer it at
          checkout first — a regular who rebooks one visit at a time drifts
          in slow months, a standing chair is already decided.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {STANDING_MOMENTS.map((m) => (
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
        A standing chair turns one rebooked visit into a rhythm: same day,
        same time, her usual service, held before the weekend book fills.
        Sell the easy exit out loud — a reminder before every visit, move or
        skip with one reply, no lock-in — and each visit is paid at the salon
        like always. No prepaid plan, no membership, no % discount: the held
        chair is the perk.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha writes the standing-appointment campaign for your regulars.{" "}
        <Link href={freeToolSignupHref("standing-appointment", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
