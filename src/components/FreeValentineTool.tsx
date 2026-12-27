"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import Link from "next/link";
import {
  VALENTINE_SEGMENTS,
  buildValentineTexts,
  type ValentineSegment,
} from "@/lib/valentineTexts";

export default function FreeValentineTool() {
  const [salon, setSalon] = useState("");
  const [service, setService] = useState("");
  const [timeA, setTimeA] = useState("");
  const [timeB, setTimeB] = useState("");
  const [bookingLink, setBookingLink] = useState("");
  const [segment, setSegment] = useState<ValentineSegment>("regular-first-pick");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildValentineTexts({
        salon,
        service,
        timeA,
        timeB,
        bookingLink,
        segment,
        seed,
      }),
    [salon, service, timeA, timeB, bookingLink, segment, seed],
  );


  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="service" hint="Service (e.g. gel fill)" value={service} onChange={setService} className="sm:col-span-2" />
        <ChoiceChips field="timeA" hint="Open time 1 (e.g. Tue Feb 10, 10am)" value={timeA} onChange={setTimeA} className="sm:col-span-2" />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            More choices (optional)
          </summary>
          <div className="mt-3 space-y-4">
          <ChoiceChips field="timeB" hint="Open time 2 (e.g. Wed Feb 11, 2pm)" value={timeB} onChange={setTimeB} className="sm:col-span-2" />
          </div>
        </details>
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input sm:col-span-2" placeholder="Booking link (optional)" value={bookingLink} maxLength={200}
          onChange={(e) => setBookingLink(e.target.value)} aria-label="Booking link" />
          </div>
        </details>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Who are you texting">
        {VALENTINE_SEGMENTS.map((s) => (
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
        How Valentine&rsquo;s week gets filled: offer regulars first pick in late
        January, invite friends to book two chairs together, and pre-book
        the March refresh at the chair before they leave. Two real times and an honest Feb 14
        deadline beat a blanket discount — and only text clients who opted in.
      </p>
      <p className="mt-4 text-sm text-muted">
        Want Polisha to write your Valentine&rsquo;s posts, rebook texts and review
        replies for you?{" "}
        <Link href={freeToolSignupHref("valentine", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
