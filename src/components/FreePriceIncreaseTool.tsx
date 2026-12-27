"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  PRICE_UPDATE_MOMENTS,
  buildPriceIncreaseTexts,
  type PriceUpdateMoment,
} from "@/lib/priceIncreaseTexts";

export default function FreePriceIncreaseTool() {
  const [salon, setSalon] = useState("");
  const [effectiveDate, setEffectiveDate] = useState("");
  const [newPrices, setNewPrices] = useState("");
  const [reason, setReason] = useState("");
  const [honorBooked, setHonorBooked] = useState(true);
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<PriceUpdateMoment>("regulars-first");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildPriceIncreaseTexts({
        salon,
        effectiveDate,
        newPrices,
        reason,
        honorBooked,
        contact,
        moment,
        seed,
      }),
    [salon, effectiveDate, newPrices, reason, honorBooked, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="effectiveDate" hint="New prices start (e.g. January 5)" value={effectiveDate} onChange={setEffectiveDate} className="sm:col-span-2" />
        <ChoiceChips field="newPrices" hint="New prices, your words (e.g. gel manicure $45, fill $40, pedicure $50)" value={newPrices} onChange={setNewPrices} className="sm:col-span-2" />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            More choices (optional)
          </summary>
          <div className="mt-3 space-y-4">
          <ChoiceChips field="reason" hint="One honest reason (e.g. rising product costs)" value={reason} onChange={setReason} className="sm:col-span-2" />
          </div>
        </details>
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Booking link or phone (optional)" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Booking link or phone" />
          </div>
        </details>
      </div>
      <label className="mt-4 flex min-h-12 cursor-pointer items-center gap-3 text-sm font-semibold">
        <input type="checkbox" checked={honorBooked}
          onChange={(e) => setHonorBooked(e.target.checked)}
          className="h-5 w-5 shrink-0 accent-plum" />
        Appointments already booked keep the price they booked at
      </label>
      {!effectiveDate.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: a real start date is what makes this feel fair — announce
          about four weeks ahead, and let regulars hear it from you before
          any public post. Add your date above.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which message do you need?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which message do you need">
        {PRICE_UPDATE_MOMENTS.map((m) => (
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
        How a price update actually goes: most regulars say nothing, a few
        grumble once, very few leave — what costs clients is a surprise at
        the register, not the number. Announce about four weeks ahead (more
        for a bigger jump), text your regulars first, then post it and put
        the new menu at the front desk. Keep it short: thanks, the date, the
        new prices, one honest reason, and what happens to appointments
        already booked. Do not over-apologize, do not negotiate one client
        at a time, and make sure every tech gives the same answer and date.
      </p>
      <p className="mt-4 text-sm text-muted">
        Announcing is one message — keeping every chair full after it is the
        weekly work. Polisha writes the price-update campaign, the rebook
        reminders and the whole week of posts.{" "}
        <Link href={freeToolSignupHref("price-update", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
