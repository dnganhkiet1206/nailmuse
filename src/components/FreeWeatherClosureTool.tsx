"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  WEATHER_CLOSURE_MOMENTS,
  buildWeatherClosureTexts,
  type WeatherClosureMoment,
} from "@/lib/weatherClosureTexts";

export default function FreeWeatherClosureTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [appointment, setAppointment] = useState("");
  const [condition, setCondition] = useState("");
  const [times, setTimes] = useState("");
  const [perk, setPerk] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<WeatherClosureMoment>("heads-up");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildWeatherClosureTexts({
        salon,
        clientName,
        service,
        appointment,
        condition,
        times,
        perk,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, service, appointment, condition, times, perk, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="weatherCondition" hint="What is coming, optional" value={condition} onChange={setCondition} />
        <ChoiceChips field="service" hint="Her service, optional (e.g. gel fill)" value={service} onChange={setService} />
        <ChoiceChips field="appointment" hint="Her booked time (e.g. tomorrow 10am)" value={appointment} onChange={setAppointment} />
        <ChoiceChips field="times" hint="Two real makeup times, storm clients first" value={times} onChange={setTimes} />
        <ChoiceChips field="perk" hint="Small thank-you, optional" value={perk} onChange={setPerk} />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Client's first name, optional" value={clientName} maxLength={40}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
          <input className="input" placeholder="Phone or booking link, optional" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Phone or booking link" />
          </div>
        </details>
      </div>
      {!times.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: pick two real makeup times before you send —
          &ldquo;reply 1 for Thu 2pm, or 2 for Sat 11am&rdquo;
          keeps the whole storm day in your book. A vague
          &ldquo;let me know what works&rdquo; loses it.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {WEATHER_CLOSURE_MOMENTS.map((m) => (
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
        One storm can put a whole day of chairs at risk, and
        displaced fills that slip past their window quietly
        never rebook. Heads-up tonight, one clear call in the
        morning, safety first — and two real makeup times in
        the same text, reply 1 or 2. That is how a snow day
        stays a moved day, not a lost week.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha writes the weather-closure rescue campaign for
        the morning it happens.{" "}
        <Link href={freeToolSignupHref("weather-closure", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
