"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  RUNNING_BEHIND_MOMENTS,
  buildRunningBehindTexts,
  type RunningBehindMoment,
} from "@/lib/runningBehindTexts";

export default function FreeRunningBehindTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [delay, setDelay] = useState("");
  const [appointment, setAppointment] = useState("");
  const [newTime, setNewTime] = useState("");
  const [rebookTime, setRebookTime] = useState("");
  const [perk, setPerk] = useState("");
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<RunningBehindMoment>("heads-up");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildRunningBehindTexts({
        salon,
        clientName,
        service,
        delay,
        appointment,
        newTime,
        rebookTime,
        perk,
        contact,
        moment,
        seed,
      }),
    [salon, clientName, service, delay, appointment, newTime, rebookTime, perk, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="waitTime" hint="How far behind you are (e.g. about 20 minutes)" value={delay} onChange={setDelay} />
        <ChoiceChips field="service" hint="Her service, optional (e.g. gel fill)" value={service} onChange={setService} />
        <ChoiceChips field="appointment" hint="Her booked time (e.g. today 3pm)" value={appointment} onChange={setAppointment} />
        <ChoiceChips field="timeA" hint="New arrival time, so she skips the wait" value={newTime} onChange={setNewTime} />
        <ChoiceChips field="timeB" hint="A real alternative if she would rather move" value={rebookTime} onChange={setRebookTime} />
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
      {!newTime.trim() && moment !== "thank-you" && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: give a concrete new arrival time, not just the
          delay — &ldquo;come at 3:20 instead of 3:00&rdquo; is
          what turns a lobby wait into time she gets back.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which moment">
        {RUNNING_BEHIND_MOMENTS.map((m) => (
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
        The delay is not what loses the client — the ambush is.
        Send the moment you know, give a concrete new time,
        apologize once, and past 30 minutes offer the choice to
        move. That is how a slow day keeps its regulars and its
        reviews.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha writes the running-behind rescue campaign for the
        day it happens.{" "}
        <Link href={freeToolSignupHref("running-behind", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
