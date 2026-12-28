"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  FULLY_BOOKED_MOMENTS,
  buildFullyBookedTexts,
  type FullyBookedMoment,
} from "@/lib/fullyBookedTexts";

export default function FreeFullyBookedTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [fullPeriod, setFullPeriod] = useState("");
  const [times, setTimes] = useState("");
  const [hold, setHold] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<FullyBookedMoment>("full-today");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildFullyBookedTexts({
        salon,
        clientName,
        service,
        fullPeriod,
        times,
        hold,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, service, fullPeriod, times, hold, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="fullPeriod" hint="What is full, optional" value={fullPeriod} onChange={setFullPeriod} />
        <ChoiceChips field="service" hint="Her service, optional (e.g. gel fill)" value={service} onChange={setService} />
        <ChoiceChips field="times" hint="Two real next openings" value={times} onChange={setTimes} />
        <ChoiceChips field="holdUntil" hint="How long you hold her pick, optional" value={hold} onChange={setHold} />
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
          Tip: pick two real next openings before you send —
          &ldquo;reply 1 for tomorrow 10am, or 2 for Thu 2pm&rdquo;
          keeps her from calling the next salon. A vague
          &ldquo;sorry, we&rsquo;re full&rdquo; loses her.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {FULLY_BOOKED_MOMENTS.map((m) => (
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
        Every busy Saturday, turned-away clients walk to the
        next salon on Google — unless the &ldquo;we&rsquo;re
        full&rdquo; text carries two real openings she can claim
        in one reply. Thank her, name the full stretch plainly,
        hold her pick, and book the sure thing now. That is how
        a full book grows tomorrow&rsquo;s book.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha writes the fully-booked capture campaign for
        the day it happens.{" "}
        <Link href={freeToolSignupHref("fully-booked", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
