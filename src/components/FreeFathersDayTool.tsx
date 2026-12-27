"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { FATHERS_DAY_MOMENTS, buildFathersDayTexts, type FathersDayMoment } from "@/lib/fathersDayTexts";

export default function FreeFathersDayTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [price, setPrice] = useState("");
  const [partyTiming, setPartyTiming] = useState("");
  const [times, setTimes] = useState("");
  const [perk, setPerk] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<FathersDayMoment>("regular-text");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildFathersDayTexts({
        salon,
        clientName,
        service,
        price,
        partyTiming,
        times,
        perk,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, service, price, partyTiming, times, perk, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="service" hint="Dad's service, optional (e.g. dad-and-me pedicures, clean buffed manicure)" value={service} onChange={setService} className="sm:col-span-2" />
        <ChoiceChips field="price" hint="Price, optional (e.g. dad-and-me pedicures $70 for two)" value={price} onChange={setPrice} className="sm:col-span-2" />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            More choices (optional)
          </summary>
          <div className="mt-3 space-y-4">
          <ChoiceChips field="partyTiming" hint="Father's Day timing, optional (e.g. Father's Day weekend)" value={partyTiming} onChange={setPartyTiming} className="sm:col-span-2" />
          <ChoiceChips field="times" hint="Two real times (e.g. Sat 11am or Sun 10am)" value={times} onChange={setTimes} className="sm:col-span-2" />
          <ChoiceChips field="perk" hint="Small perk, optional (e.g. free longer massage for dad)" value={perk} onChange={setPerk} className="sm:col-span-2" />
          </div>
        </details>
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Regular's first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Regular first name" />
          <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
          </div>
        </details>
      </div>
      {!times.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: give two real times and text regulars first — the buyer is
          usually a wife or daughter who already sits in your chairs, and
          dad&apos;s next visit locks in the same reply.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {FATHERS_DAY_MOMENTS.map((m) => (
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
        Father&apos;s Day wins with two chairs side by side — dad plus daughter, wife or son — or a dad-solo lane for his first pedicure: clean buffed nails, a longer massage, no polish unless he asks. Open the book in early June with a post aimed at regulars buying for dad, give regulars first pick of the weekend, and lock dad&apos;s next visit in one reply so his first pedicure becomes a summer routine. Add value instead of a % discount, which comes straight out of the owner&apos;s share. Both chairs paid at the salon on the day, no deposit.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha times Father&apos;s Day for you — early-June book open, regulars first, dad&apos;s next visit locked.{" "}
        <Link href={freeToolSignupHref("fathers-day", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
