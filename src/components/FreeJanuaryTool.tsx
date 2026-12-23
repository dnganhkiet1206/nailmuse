"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { CheckIcon } from "@/components/icons";
import {
  JANUARY_SEGMENTS,
  buildJanuaryTexts,
  type JanuarySegment,
} from "@/lib/januaryTexts";

export default function FreeJanuaryTool() {
  const [salon, setSalon] = useState("");
  const [service, setService] = useState("");
  const [timeA, setTimeA] = useState("");
  const [timeB, setTimeB] = useState("");
  const [bookingLink, setBookingLink] = useState("");
  const [segment, setSegment] = useState<JanuarySegment>("december-client");
  const [seed, setSeed] = useState(0);
  const [copied, setCopied] = useState(-1);
  const results = useMemo(
    () =>
      buildJanuaryTexts({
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

  async function copy(text: string, i: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(i);
    } catch {
      setCopied(-1);
    }
  }

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
        <input className="input" placeholder="Service (e.g. gel fill)" value={service} maxLength={60}
          onChange={(e) => setService(e.target.value)} aria-label="Service" />
        <input className="input" placeholder="Open time 1 (e.g. Thu Jan 8, 10am)" value={timeA} maxLength={40}
          onChange={(e) => setTimeA(e.target.value)} aria-label="First open time" />
        <input className="input" placeholder="Open time 2 (e.g. Fri Jan 9, 2pm)" value={timeB} maxLength={40}
          onChange={(e) => setTimeB(e.target.value)} aria-label="Second open time" />
        <input className="input sm:col-span-2" placeholder="Booking link (optional)" value={bookingLink} maxLength={200}
          onChange={(e) => setBookingLink(e.target.value)} aria-label="Booking link" />
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Who are you texting">
        {JANUARY_SEGMENTS.map((s) => (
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
            <button type="button" className="btn-primary min-h-12 mt-4 w-full sm:w-auto"
              onClick={() => copy(text, i)}>
              {copied === i ? (<><CheckIcon className="h-4 w-4" /> Copied</>) : "Copy text"}
            </button>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">
        How January gets filled: pre-book every December client before they
        leave the chair, text overdue regulars personally in the first two
        weeks of January, then invite quiet-weekday regulars. Two real times beat
        a blanket discount — and only text clients who opted in.
      </p>
      <p className="mt-4 text-sm text-muted">
        Want Polisha to write your January posts, rebook texts and review
        replies for you?{" "}
        <Link href={freeToolSignupHref("january", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
