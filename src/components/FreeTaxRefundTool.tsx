"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  TAX_REFUND_MOMENTS,
  buildTaxRefundTexts,
  type TaxRefundMoment,
} from "@/lib/taxRefundTexts";

export default function FreeTaxRefundTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [upgrade, setUpgrade] = useState("");
  const [priceDifference, setPriceDifference] = useState("");
  const [times, setTimes] = useState("");
  const [perk, setPerk] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<TaxRefundMoment>("regular-upgrade");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildTaxRefundTexts({
        salon,
        clientName,
        upgrade,
        priceDifference,
        times,
        perk,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, upgrade, priceDifference, times, perk, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="upgrade" hint="Upgrade, optional (e.g. a full set instead of a fill)" value={upgrade} onChange={setUpgrade} className="sm:col-span-2" />
        <ChoiceChips field="priceDifference" hint="Price difference, optional (e.g. $15 more than a fill)" value={priceDifference} onChange={setPriceDifference} className="sm:col-span-2" />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            More choices (optional)
          </summary>
          <div className="mt-3 space-y-4">
          <ChoiceChips field="times" hint="Two real times (e.g. Thu 2pm or Sat 11am)" value={times} onChange={setTimes} className="sm:col-span-2" />
          <ChoiceChips field="perk" hint="Small perk, optional (e.g. a free nail-art accent)" value={perk} onChange={setPerk} className="sm:col-span-2" />
          </div>
        </details>
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Client first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
          <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
          </div>
        </details>
      </div>
      {!times.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: two real times beat an open question. Send late February
          into March, when refunds land — sell the upgrade, not a
          discount.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {TAX_REFUND_MOMENTS.map((m) => (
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
        Raise the ticket instead of discounting: a % off comes straight
        out of the owner&apos;s share when techs are paid on the full
        service total. A small perk plus the upgrade she already wants
        keeps the margin — paid at the salon on the day, no deposit, no
        prepaid plan. Keep it tasteful: treat-yourself season, never a
        promise about anyone&apos;s refund.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha times the whole season for you — upgrade texts to
        regulars, two-chair invites, matched to each client&apos;s
        cycle.{" "}
        <Link href={freeToolSignupHref("tax-refund", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
