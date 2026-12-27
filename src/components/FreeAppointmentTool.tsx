"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  APPOINTMENT_MOMENTS,
  buildAppointmentTexts,
  type AppointmentMoment,
} from "@/lib/appointmentTexts";

export default function FreeAppointmentTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [appointment, setAppointment] = useState("");
  const [service, setService] = useState("");
  const [bookingLink, setBookingLink] = useState("");
  const [moment, setMoment] = useState<AppointmentMoment>("day-before");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildAppointmentTexts({
        salon,
        clientName,
        appointment,
        service,
        bookingLink,
        moment,
        seed,
      }),
    [salon, clientName, appointment, service, bookingLink, moment, seed],
  );


  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="appointment" hint="Appointment (e.g. tomorrow Tue 10am)" value={appointment} onChange={setAppointment} className="sm:col-span-2" />
        <ChoiceChips field="service" hint="Service (e.g. gel fill)" value={service} onChange={setService} className="sm:col-span-2" />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Her first name (optional)" value={clientName} maxLength={30}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
          <input className="input sm:col-span-2" placeholder="Booking link for rescheduling (optional)" value={bookingLink} maxLength={200}
          onChange={(e) => setBookingLink(e.target.value)} aria-label="Booking link" />
          </div>
        </details>
      </div>
      <p className="mt-4 text-sm font-semibold">When are you texting her?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="When are you texting her">
        {APPOINTMENT_MOMENTS.map((m) => (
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
        How confirmation actually works: text the day before so she can move
        the appointment while the chair can still be refilled, nudge gently
        the morning of, and always make rescheduling one reply — clients skip
        silently when moving feels like a phone call and an apology. No
        deposit, no no-show fee: a warm text protects the chair and the
        relationship at the same time. Only text clients who booked with you,
        and stop the moment they ask.
      </p>
      <p className="mt-4 text-sm text-muted">
        Want Polisha to write the whole week for you — posts, rebook
        reminders, win-back texts and review replies?{" "}
        <Link href={freeToolSignupHref("appointment", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
