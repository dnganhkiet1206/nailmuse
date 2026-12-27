"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { AFTERCARE_MOMENTS, buildAftercareTexts, type AftercareMoment } from "@/lib/aftercareTexts";

export default function FreeAftercareTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [fixWindow, setFixWindow] = useState("");
  const [returnIn, setReturnIn] = useState("");
  const [oil, setOil] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<AftercareMoment>("text-today");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildAftercareTexts({
        salon,
        clientName,
        service,
        fixWindow,
        returnIn,
        oil,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, service, fixWindow, returnIn, oil, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="service" hint="Her service today, optional (e.g. Gel-X set)" value={service} onChange={setService} className="sm:col-span-2" />
        <ChoiceChips field="fixWindow" hint="Your free fix window (e.g. 7 days)" value={fixWindow} onChange={setFixWindow} />
        <ChoiceChips field="returnIn" hint="When she should come back (e.g. in about 3 weeks)" value={returnIn} onChange={setReturnIn} />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add oil, names &amp; contact (optional)
          </summary>
          <div className="mt-3 space-y-4">
          <ChoiceChips field="aftercareOil" hint="Your oil (e.g. cuticle oil pen)" value={oil} onChange={setOil} className="sm:col-span-2" />
          <div className="grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Client's first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
          <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
          </div>
          </div>
        </details>
      </div>
      {!fixWindow.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: pick your free fix window — a named window with a photo
          first turns an argument into a short fix, and the return date
          in the same text is your next booking.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {AFTERCARE_MOMENTS.map((m) => (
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
        Send it in writing the same day: oil every day, gloves for wet
        work, never peel — plus your fix window and return date in your
        own words. A set that lasts is a client who comes back on
        rhythm instead of a free fix eating a paying chair.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha writes the aftercare campaign for every client.{" "}
        <Link href={freeToolSignupHref("aftercare", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
