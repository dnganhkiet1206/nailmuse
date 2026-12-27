"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { TECH_CALLOUT_MOMENTS, buildTechCallOutTexts, type TechCallOutMoment } from "@/lib/techCallOutTexts";

export default function FreeTechCallOutTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [usualTech, setUsualTech] = useState("");
  const [coverTech, setCoverTech] = useState("");
  const [service, setService] = useState("");
  const [appointment, setAppointment] = useState("");
  const [timeA, setTimeA] = useState("");
  const [timeB, setTimeB] = useState("");
  const [perk, setPerk] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<TechCallOutMoment>("today-choice");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () => buildTechCallOutTexts({ salon, clientName, usualTech, coverTech, service, appointment, timeA, timeB, perk, contact, moment, seed }),
    [salon, clientName, usualTech, coverTech, service, appointment, timeA, timeB, perk, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="service" hint="Her booked service, optional (e.g. gel fill)" value={service} onChange={setService} className="sm:col-span-2" />
        <ChoiceChips field="appointment" hint="Her original time (e.g. today 2pm)" value={appointment} onChange={setAppointment} />
        <ChoiceChips field="perk" hint="Thank-you perk, optional" value={perk} onChange={setPerk} />
        <ChoiceChips field="timeA" hint="Option 1: cover tech today (e.g. today 3pm)" value={timeA} onChange={setTimeA} />
        <ChoiceChips field="timeB" hint="Option 2: her tech's next opening (e.g. Thu 2pm)" value={timeB} onChange={setTimeB} />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Client's first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
          <input className="input" placeholder="Her usual tech's name, optional" value={usualTech} maxLength={40}
          onChange={(e) => setUsualTech(e.target.value)} aria-label="Usual tech name" />
          <input className="input" placeholder="Cover tech's name, optional" value={coverTech} maxLength={40}
          onChange={(e) => setCoverTech(e.target.value)} aria-label="Cover tech name" />
          <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
          </div>
        </details>
      </div>
      {(!timeA.trim() || !timeB.trim()) && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: never text until you can offer two real times in the
          same message — another tech today, or her tech&apos;s next
          opening. Reply 1 or 2 saves the whole book.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {TECH_CALLOUT_MOMENTS.map((m) => (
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
        Apologize once, never share why she is out, and never move
        anyone without their reply. One text per client, two real
        choices — that is how a call-out morning keeps its book
        instead of feeding the salon down the street.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha writes the tech call-out rescue campaign for the
        morning it happens.{" "}
        <Link href={freeToolSignupHref("tech-callout", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
