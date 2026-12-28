"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  SALON_MOVE_MOMENTS,
  buildSalonMoveTexts,
  type SalonMoveMoment,
} from "@/lib/salonMoveTexts";

export default function FreeSalonMoveTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [movePlan, setMovePlan] = useState("");
  const [distancePlan, setDistancePlan] = useState("");
  const [parkingPlan, setParkingPlan] = useState("");
  const [service, setService] = useState("");
  const [times, setTimes] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<SalonMoveMoment>("heads-up");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildSalonMoveTexts({
        salon,
        clientName,
        newAddress,
        movePlan,
        distancePlan,
        parkingPlan,
        service,
        times,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, newAddress, movePlan, distancePlan, parkingPlan, service, times, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="movePlan" hint="When the move happens, optional" value={movePlan} onChange={setMovePlan} />
        <ChoiceChips field="distancePlan" hint="How far the new place is, optional" value={distancePlan} onChange={setDistancePlan} />
        <ChoiceChips field="parkingPlan" hint="Parking or entrance, optional" value={parkingPlan} onChange={setParkingPlan} />
        <ChoiceChips field="service" hint="Her service, optional (e.g. gel fill)" value={service} onChange={setService} />
        <ChoiceChips field="times" hint="Two real times at the new place" value={times} onChange={setTimes} />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names, new address &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="New address, optional" value={newAddress} maxLength={120}
          onChange={(e) => setNewAddress(e.target.value)} aria-label="New address" />
          <input className="input" placeholder="Client's first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
          <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
          </div>
        </details>
      </div>
      {!times.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: pick two real times at the new place before you send — a move notice that ends with a chair to book keeps regulars; one that only announces loses them to the salon next door.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {SALON_MOVE_MOMENTS.map((m) => (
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
        Regulars who hear about the move from you — early, with the new address, parking and a chair to book — follow you through the new door. Regulars who find a locked door book the salon next to it.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha writes the salon-move campaign for the whole
        book.{" "}
        <Link href={freeToolSignupHref("salon-move", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
