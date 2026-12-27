"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  WINBACK_SEGMENTS,
  buildWinbackTexts,
  type WinbackSegment,
} from "@/lib/winbackTexts";

export default function FreeWinBackTool() {
  const [salon, setSalon] = useState("");
  const [service, setService] = useState("");
  const [clientName, setClientName] = useState("");
  const [timeA, setTimeA] = useState("");
  const [timeB, setTimeB] = useState("");
  const [bookingLink, setBookingLink] = useState("");
  const [segment, setSegment] = useState<WinbackSegment>("just-past-cycle");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildWinbackTexts({
        salon,
        service,
        clientName,
        timeA,
        timeB,
        bookingLink,
        segment,
        seed,
      }),
    [salon, service, clientName, timeA, timeB, bookingLink, segment, seed],
  );


  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="service" hint="Her usual service (e.g. gel fill)" value={service} onChange={setService} className="sm:col-span-2" />
        <ChoiceChips field="timeA" hint="Open time 1 (e.g. Tue 10am)" value={timeA} onChange={setTimeA} className="sm:col-span-2" />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            More choices (optional)
          </summary>
          <div className="mt-3 space-y-4">
          <ChoiceChips field="timeB" hint="Open time 2 (e.g. Thu 2pm)" value={timeB} onChange={setTimeB} className="sm:col-span-2" />
          </div>
        </details>
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Her first name (optional)" value={clientName} maxLength={30}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
          <input className="input" placeholder="Booking link (optional)" value={bookingLink} maxLength={200}
          onChange={(e) => setBookingLink(e.target.value)} aria-label="Booking link" />
          </div>
        </details>
      </div>
      <p className="mt-4 text-sm font-semibold">How long since her last visit?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="How long since her last visit">
        {WINBACK_SEGMENTS.map((s) => (
          <button key={s.value} type="button" aria-pressed={segment === s.value}
            onClick={() => setSegment(s.value)}
            className={`min-h-12 rounded-full border px-4 text-sm font-semibold transition active:scale-[0.97] ${
              segment === s.value ? "border-plum bg-plum text-white" : "border-line bg-white"
            }`}>
            {s.label}
          </button>
        ))}
      </div>
      <button type="button" className="btn-secondary mt-4" onClick={() => setSeed((s) => s + 1)}>
        Shuffle texts
      </button>
      <div className="mt-6 space-y-4">
        {results.map((text, i) => (
          <div key={`${seed}-${segment}-${i}`} className="card p-5">
            <p className="text-sm leading-relaxed">{text}</p>
            <p className="meta-line mt-3">{text.length} characters</p>
            <CopyButton text={text} label="Copy text" className="btn-primary min-h-12 mt-4 w-full sm:w-auto" />
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">
        How win-back actually works: text her just past her usual cycle, not
        months later; offer two real times, not a blanket discount; and keep
        the tone warm, never guilty. The longer she has been away, the softer
        the hello. Only text clients who opted in, and stop the moment they
        ask.
      </p>
      <p className="mt-4 text-sm text-muted">
        Want Polisha to keep your whole client list on cycle — rebook
        reminders, win-back texts and review replies written for you?{" "}
        <Link href={freeToolSignupHref("win-back", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
