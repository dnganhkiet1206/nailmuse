"use client";

import CopyButton from "@/components/CopyButton";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { FOURTH_OF_JULY_MOMENTS, buildFourthOfJulyTexts, type FourthOfJulyMoment } from "@/lib/fourthOfJulyTexts";

export default function FreeFourthOfJulyTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [price, setPrice] = useState("");
  const [partyTiming, setPartyTiming] = useState("");
  const [holidayHours, setHolidayHours] = useState("");
  const [times, setTimes] = useState("");
  const [perk, setPerk] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<FourthOfJulyMoment>("regular-text");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildFourthOfJulyTexts({
        salon,
        clientName,
        service,
        price,
        partyTiming,
        holidayHours,
        times,
        perk,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, service, price, partyTiming, holidayHours, times, perk, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
        <input className="input" placeholder="Regular's first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Regular first name" />
        <input className="input" placeholder="Designs, optional (e.g. red chrome, star accent, clean summer neutral)" value={service} maxLength={100}
          onChange={(e) => setService(e.target.value)} aria-label="Service in your own words" />
        <input className="input" placeholder="Price, optional (e.g. holiday art from $55)" value={price} maxLength={100}
          onChange={(e) => setPrice(e.target.value)} aria-label="Price in your own words" />
        <input className="input" placeholder="Holiday timing, optional (e.g. before the long weekend)" value={partyTiming} maxLength={100}
          onChange={(e) => setPartyTiming(e.target.value)} aria-label="Holiday timing in your own words" />
        <input className="input" placeholder="Holiday hours, optional (e.g. open July 4, 10am-2pm)" value={holidayHours} maxLength={100}
          onChange={(e) => setHolidayHours(e.target.value)} aria-label="Holiday hours in your own words" />
        <input className="input" placeholder="Two real times (e.g. Wed 5pm or Thu 4:30pm)" value={times} maxLength={100}
          onChange={(e) => setTimes(e.target.value)} aria-label="Two real open times" />
        <input className="input" placeholder="Small perk, optional (e.g. free accent nail)" value={perk} maxLength={100}
          onChange={(e) => setPerk(e.target.value)} aria-label="Small perk in your own words" />
        <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
      </div>
      {!times.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: give two real times, state your holiday hours plainly and text
          regulars first — the mid-July refresh locks in the same reply.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {FOURTH_OF_JULY_MOMENTS.map((m) => (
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
        The Fourth wins with two lanes — red, white and blue, clean summer neutral — plus a design-vote post that starts the conversation, your holiday hours stated plainly, and the mid-July refresh locked in one reply, so the holiday set becomes a returning chair. Add value instead of a % discount, which comes straight out of the owner&apos;s share. Paid at the salon on the day, no deposit.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha times the Fourth for you — late-June book open, regulars first, refresh locked.{" "}
        <Link href={freeToolSignupHref("fourth-of-july", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
