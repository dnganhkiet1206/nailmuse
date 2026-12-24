"use client";

import CopyButton from "@/components/CopyButton";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  TET_VALENTINE_MOMENTS,
  buildTetValentineTexts,
  type TetValentineMoment,
} from "@/lib/tetValentineTexts";

export default function FreeTetValentineTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [design, setDesign] = useState("");
  const [tetTimes, setTetTimes] = useState("");
  const [valentineTimes, setValentineTimes] = useState("");
  const [perk, setPerk] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<TetValentineMoment>("two-visit-plan");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildTetValentineTexts({
        salon,
        clientName,
        design,
        tetTimes,
        valentineTimes,
        perk,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, design, tetTimes, valentineTimes, perk, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
        <input className="input" placeholder="Client first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
        <input className="input" placeholder="Tet design, optional (e.g. red cat eye + gold hoa mai)" value={design} maxLength={100}
          onChange={(e) => setDesign(e.target.value)} aria-label="Tet design in your own words" />
        <input className="input" placeholder="Two pre-Tet times (e.g. Wed 10am or Thu 2pm)" value={tetTimes} maxLength={100}
          onChange={(e) => setTetTimes(e.target.value)} aria-label="Two real pre-Tet times" />
        <input className="input" placeholder="Two Valentine times (e.g. Fri 4pm or Sat 11am)" value={valentineTimes} maxLength={100}
          onChange={(e) => setValentineTimes(e.target.value)} aria-label="Two real Valentine-week times" />
        <input className="input" placeholder="Small perk, optional (e.g. a gold accent nail on us)" value={perk} maxLength={100}
          onChange={(e) => setPerk(e.target.value)} aria-label="Small perk in your own words" />
        <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
      </div>
      {!tetTimes.trim() && !valentineTimes.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: two real times beat an open question. In 2027 Tet falls on
          Saturday, February 6 and Valentine&apos;s Day on Sunday,
          February 14 — so the rush is the days before Tet, then
          Thursday to Saturday of Valentine&apos;s week. Offer regulars
          both chairs in January, in one reply.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {TET_VALENTINE_MOMENTS.map((m) => (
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
        February is slow — except the two deadlines a week apart. A Tet
        set booked a few days before the holiday is only about a week
        old at Valentine&apos;s: too soon for a full fill, perfect for a
        short paid color-change refresh. Sell both visits in one reply
        while she is thinking about Tet, give regulars first pick in
        January, and add a small perk (a gold accent nail) instead of a
        discount — when techs are paid on the full service total, every
        discount point comes out of the owner&apos;s share. Both visits
        are paid at the salon on the day; no deposit, no prepaid plan.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha plans the whole double peak for you — Tet first-pick
        texts, the two-visit hold, and the Valentine refresh reminder —
        matched to each regular&apos;s cycle.{" "}
        <Link href={freeToolSignupHref("tet-valentine", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
