"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  PRICE_INQUIRY_MOMENTS,
  buildPriceInquiryTexts,
  type PriceInquiryMoment,
} from "@/lib/priceInquiryTexts";

export default function FreePriceInquiryTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [price, setPrice] = useState("");
  const [openTimes, setOpenTimes] = useState("");
  const [bookingLink, setBookingLink] = useState("");
  const [moment, setMoment] = useState<PriceInquiryMoment>("just-asked");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildPriceInquiryTexts({
        salon,
        clientName,
        service,
        price,
        openTimes,
        bookingLink,
        moment,
        seed,
      }),
    [salon, clientName, service, price, openTimes, bookingLink, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="service" hint="What she asked about (e.g. gel-X set)" value={service} onChange={setService} className="sm:col-span-2" />
        <ChoiceChips field="price" hint="Your price (e.g. $55) — only what you type" value={price} onChange={setPrice} className="sm:col-span-2" />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            More choices (optional)
          </summary>
          <div className="mt-3 space-y-4">
          <ChoiceChips field="openTimes" hint="Two open times (e.g. Thu 2pm or Sat 11am)" value={openTimes} onChange={setOpenTimes} className="sm:col-span-2" />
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
      <p className="mt-4 text-sm font-semibold">Where did she go quiet?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Where did she go quiet">
        {PRICE_INQUIRY_MOMENTS.map((m) => (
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
        How price inquiries actually convert: she already chose to ask you —
        the booking is lost in the hours before you reply, or in a price with
        no next step. Answer fast with your real price and two real open
        times, nudge once tomorrow, say one warm last hello a week later,
        then stop. No discount needed, and never a price you didn&apos;t
        type: leave it blank and the text asks for a photo instead. Only
        message people who contacted you or agreed to hear from you, and
        stop the moment they ask.
      </p>
      <p className="mt-4 text-sm text-muted">
        Want Polisha to write the whole week for you — posts, rebook
        reminders, win-back texts and review replies?{" "}
        <Link href={freeToolSignupHref("price-inquiry", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
