"use client";

import { useMemo, useState } from "react";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import Link from "next/link";
import { CheckIcon } from "@/components/icons";
import {
  MISSED_CALL_MOMENTS,
  buildMissedCallTexts,
  type MissedCallMoment,
} from "@/lib/missedCallTexts";

export default function FreeMissedCallTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [nextOpening, setNextOpening] = useState("");
  const [bookingLink, setBookingLink] = useState("");
  const [moment, setMoment] = useState<MissedCallMoment>("just-missed");
  const [seed, setSeed] = useState(0);
  const [copied, setCopied] = useState(-1);
  const results = useMemo(
    () =>
      buildMissedCallTexts({
        salon,
        clientName,
        nextOpening,
        bookingLink,
        moment,
        seed,
      }),
    [salon, clientName, nextOpening, bookingLink, moment, seed],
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
        <input className="input" placeholder="Her first name (optional)" value={clientName} maxLength={30}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
        <input className="input" placeholder="Next opening (e.g. today 3:30pm)" value={nextOpening} maxLength={40}
          onChange={(e) => setNextOpening(e.target.value)} aria-label="Next opening" />
        <input className="input" placeholder="Booking link (optional)" value={bookingLink} maxLength={200}
          onChange={(e) => setBookingLink(e.target.value)} aria-label="Booking link" />
      </div>
      <p className="mt-4 text-sm font-semibold">When did she call?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="When did she call">
        {MISSED_CALL_MOMENTS.map((m) => (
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
            <button type="button" className="btn-primary min-h-12 mt-4 w-full sm:w-auto"
              onClick={() => copy(text, i)}>
              {copied === i ? (<><CheckIcon className="h-4 w-4" /> Copied</>) : "Copy text"}
            </button>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">
        How text-back actually works: reply within minutes, while she is still
        deciding; apologize once and say why (you were with a client); then
        make booking one reply or one tap. Save your favorite as a saved
        reply on your phone so the next missed call takes ten seconds, not a
        trip away from the chair. Only text numbers that called you, and stop
        the moment they ask.
      </p>
      <p className="mt-4 text-sm text-muted">
        Want Polisha to write the whole week for you — posts, rebook
        reminders, win-back texts and review replies?{" "}
        <Link href={freeToolSignupHref("missed-call", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
