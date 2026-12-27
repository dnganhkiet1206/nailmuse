"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { WALKIN_MOMENTS, buildWalkInTexts, type WalkInMoment } from "@/lib/walkInTexts";

export default function FreeWalkInTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [waitTime, setWaitTime] = useState("");
  const [holdFor, setHoldFor] = useState("");
  const [openTimes, setOpenTimes] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<WalkInMoment>("counter");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildWalkInTexts({
        salon,
        clientName,
        service,
        waitTime,
        holdFor,
        openTimes,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, service, waitTime, holdFor, openTimes, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="service" hint="Service she asked for, optional (e.g. gel fill)" value={service} onChange={setService} className="sm:col-span-2" />
        <ChoiceChips field="waitTime" hint="Your honest wait right now (e.g. about 30 minutes)" value={waitTime} onChange={setWaitTime} />
        <ChoiceChips field="holdFor" hint="Hold the opened chair for (e.g. 10 minutes)" value={holdFor} onChange={setHoldFor} />
        <ChoiceChips field="openTimes" hint="Tomorrow times if today never opens (e.g. tomorrow 10am or 2pm)" value={openTimes} onChange={setOpenTimes} className="sm:col-span-2" />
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
      {!waitTime.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: pick your honest wait — a straight quote plus one
          promised text keeps her nearby instead of sending her to
          the next salon on Google.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {WALKIN_MOMENTS.map((m) => (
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
        Quote the wait honestly, take her number for one text only,
        and let her use the time nearby. A walk-in you text back is a
        chair filled today — or a booking tomorrow — instead of a
        regular for the salon down the street.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha writes the walk-in wait campaign for every busy day.{" "}
        <Link href={freeToolSignupHref("walk-in", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
