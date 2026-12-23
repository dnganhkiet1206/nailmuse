"use client";

import { useMemo, useState } from "react";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import Link from "next/link";
import { CheckIcon } from "@/components/icons";
import {
  CANCELLATION_MOMENTS,
  buildCancellationTexts,
  type CancellationMoment,
} from "@/lib/cancellationTexts";

export default function FreeCancellationTool() {
  const [salon, setSalon] = useState("");
  const [service, setService] = useState("");
  const [clientName, setClientName] = useState("");
  const [slot, setSlot] = useState("");
  const [bookingLink, setBookingLink] = useState("");
  const [moment, setMoment] = useState<CancellationMoment>("just-opened");
  const [seed, setSeed] = useState(0);
  const [copied, setCopied] = useState(-1);
  const results = useMemo(
    () =>
      buildCancellationTexts({
        salon,
        service,
        clientName,
        slot,
        bookingLink,
        moment,
        seed,
      }),
    [salon, service, clientName, slot, bookingLink, moment, seed],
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
        <input className="input" placeholder="Her first name (optional)" value={clientName} maxLength={30}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
        <input className="input" placeholder="Booking link (optional)" value={bookingLink} maxLength={200}
          onChange={(e) => setBookingLink(e.target.value)} aria-label="Booking link" />
        <input className="input" placeholder="The opening (e.g. today 3pm)" value={slot} maxLength={40}
          onChange={(e) => setSlot(e.target.value)} aria-label="The opening" />
      </div>
      <p className="mt-4 text-sm font-semibold">Which moment are you in?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment are you in">
        {CANCELLATION_MOMENTS.map((s) => (
          <button key={s.value} type="button" aria-pressed={moment === s.value}
            onClick={() => setMoment(s.value)}
            className={`min-h-12 rounded-full border px-4 text-sm font-semibold transition active:scale-[0.97] ${
              moment === s.value ? "border-plum bg-plum text-white" : "border-line bg-white"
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
        How waitlists actually fill chairs: text a short list of regulars
        first, never your whole client list, so you never get more yeses
        than chairs; name the one specific opening; and ask for a quick
        reply so the chair does not sit empty while you wait. Only text
        clients who opted in, and stop the moment they ask.
      </p>
      <p className="mt-4 text-sm text-muted">
        Want Polisha to write your cancellation fills, rebook reminders and
        review replies for you every week?{" "}
        <Link href={freeToolSignupHref("cancellation", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
