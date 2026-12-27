"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { NO_SHOW_MOMENTS, buildNoShowTexts, type NoShowMoment } from "@/lib/noShowTexts";

export default function FreeNoShowTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [appointment, setAppointment] = useState("");
  const [timeA, setTimeA] = useState("");
  const [timeB, setTimeB] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<NoShowMoment>("same-day");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () => buildNoShowTexts({ salon, clientName, service, appointment, timeA, timeB, contact, moment, seed }),
    [salon, clientName, service, appointment, timeA, timeB, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="service" hint="Her missed service, optional (e.g. gel fill)" value={service} onChange={setService} className="sm:col-span-2" />
        <ChoiceChips field="appointment" hint="The time she missed (e.g. today 2pm)" value={appointment} onChange={setAppointment} />
        <ChoiceChips field="timeA" hint="First real rebook time, optional" value={timeA} onChange={setTimeA} />
        <ChoiceChips field="timeB" hint="Second real rebook time, optional" value={timeB} onChange={setTimeB} />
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
      {!timeA.trim() && !timeB.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: offer two real times, not &ldquo;when works for
          you?&rdquo; — replying 1 or 2 is how a missed chair
          becomes a rebooked one the same day.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {NO_SHOW_MOMENTS.map((m) => (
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
        Check she is okay first, never guilt or lecture, and make
        rebooking one reply. One same-day text, one gentle
        follow-up, then stop — that is how a no-show becomes a
        regular again instead of a silent loss.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha writes the no-show rescue campaign for the day it
        happens.{" "}
        <Link href={freeToolSignupHref("no-show", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
