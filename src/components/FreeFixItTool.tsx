"use client";

import CopyButton from "@/components/CopyButton";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  FIX_IT_MOMENTS,
  buildFixItTexts,
  type FixItMoment,
} from "@/lib/fixItTexts";

export default function FreeFixItTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [fixWindow, setFixWindow] = useState("");
  const [repairPrice, setRepairPrice] = useState("");
  const [openTimes, setOpenTimes] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<FixItMoment>("just-told-us");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildFixItTexts({
        salon,
        clientName,
        service,
        fixWindow,
        repairPrice,
        openTimes,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, service, fixWindow, repairPrice, openTimes, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
        <input className="input" placeholder="Client first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
        <input className="input" placeholder="Service, optional (e.g. gel manicure)" value={service} maxLength={80}
          onChange={(e) => setService(e.target.value)} aria-label="Service in your own words" />
        <input className="input" placeholder="Your free fix window (e.g. 7 days)" value={fixWindow} maxLength={60}
          onChange={(e) => setFixWindow(e.target.value)} aria-label="Free fix window in your own words" />
        <input className="input" placeholder="Repair price after that (e.g. $10 per nail)" value={repairPrice} maxLength={80}
          onChange={(e) => setRepairPrice(e.target.value)} aria-label="Repair price in your own words" />
        <input className="input" placeholder="Two open times (e.g. tomorrow 10am or Thu 2pm)" value={openTimes} maxLength={100}
          onChange={(e) => setOpenTimes(e.target.value)} aria-label="Two real open times" />
        <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
      </div>
      {!fixWindow.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: pick one number and post it — salons commonly guarantee
          gel, dip and enhancements for 5–7 days. A clear window turns
          an awkward complaint into a quick free fix, and a breakage
          weeks later into a priced repair instead of an argument.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">What just happened?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="What just happened">
        {FIX_IT_MOMENTS.map((m) => (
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
        How a complaint becomes a regular instead of a one-star review:
        reply the same day, thank her for telling you, ask for a photo
        before you decide anything, and offer the fix before any refund
        talk. Early lifting is usually application, so fixing it free in
        the original color inside your posted window costs one short
        chair slot and keeps the client for years. Breakage weeks later
        is wear, not failure — price it kindly per nail, confirm the
        number before you start, and fold it into her next fill. Never
        blame her hands, and never make a fix depend on a review. One
        exception: pain, redness, swelling or itching is not a text
        template — remove the product and send her to a doctor.
      </p>
      <p className="mt-4 text-sm text-muted">
        The fix saves today&apos;s client; the follow-up saves the next
        visit. Polisha writes the recovery text, the rebook reminder and
        the review ask as one calm sequence, so a bad week never becomes
        a lost regular.{" "}
        <Link href={freeToolSignupHref("fix-it", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
