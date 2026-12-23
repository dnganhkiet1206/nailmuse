"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { CheckIcon } from "@/components/icons";
import {
  FIRST_VISIT_MOMENTS,
  buildFirstVisitTexts,
  type FirstVisitMoment,
} from "@/lib/firstVisitTexts";

export default function FreeFirstVisitTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [openTimes, setOpenTimes] = useState("");
  const [bookingLink, setBookingLink] = useState("");
  const [moment, setMoment] = useState<FirstVisitMoment>("day-after");
  const [seed, setSeed] = useState(0);
  const [copied, setCopied] = useState(-1);
  const results = useMemo(
    () =>
      buildFirstVisitTexts({
        salon,
        clientName,
        service,
        openTimes,
        bookingLink,
        moment,
        seed,
      }),
    [salon, clientName, service, openTimes, bookingLink, moment, seed],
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
        <input className="input" placeholder="What she had done (e.g. gel manicure)" value={service} maxLength={60}
          onChange={(e) => setService(e.target.value)} aria-label="Service she had" />
        <input className="input" placeholder="Two open times (e.g. Thu 2pm or Sat 11am)" value={openTimes} maxLength={60}
          onChange={(e) => setOpenTimes(e.target.value)} aria-label="Open times" />
        <input className="input sm:col-span-2" placeholder="Booking link (optional)" value={bookingLink} maxLength={200}
          onChange={(e) => setBookingLink(e.target.value)} aria-label="Booking link" />
      </div>
      <p className="mt-4 text-sm font-semibold">Where is she in the journey?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Where is she in the journey">
        {FIRST_VISIT_MOMENTS.map((m) => (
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
        How first-visit follow-up actually works: only about 45% of new
        clients come back for a second visit at an average salon, while top
        salons reach around 70% — and a client who visits twice usually
        becomes a regular. Thank her the day after and ask how her nails are
        holding up; that one text catches a chip or a worry before it turns
        into a bad review. When her service cycle comes due, invite her back
        with two real open times. No discount needed — she already chose you
        once. Only text clients who agreed to hear from you, and stop the
        moment they ask.
      </p>
      <p className="mt-4 text-sm text-muted">
        Want Polisha to write the whole week for you — posts, rebook
        reminders, win-back texts and review replies?{" "}
        <Link href={freeToolSignupHref("first-visit", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
