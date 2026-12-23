"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { CheckIcon } from "@/components/icons";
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
  const [copied, setCopied] = useState(-1);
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

  async function copy(text: string, i: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(i);
    } catch {
      setCopied(-1);
    }
  }

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
        <input className="input" placeholder="Her first name (optional)" value={clientName} maxLength={30}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
        <input className="input" placeholder="Appointment (e.g. tomorrow Tue 10am)" value={appointment} maxLength={40}
          onChange={(e) => setAppointment(e.target.value)} aria-label="Appointment time" />
        <input className="input" placeholder="Service (e.g. gel fill)" value={service} maxLength={40}
          onChange={(e) => setService(e.target.value)} aria-label="Service" />
        <input className="input sm:col-span-2" placeholder="Booking link for rescheduling (optional)" value={bookingLink} maxLength={200}
          onChange={(e) => setBookingLink(e.target.value)} aria-label="Booking link" />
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
            <button type="button" className="btn-primary min-h-12 mt-4 w-full sm:w-auto"
              onClick={() => copy(text, i)}>
              {copied === i ? (<><CheckIcon className="h-4 w-4" /> Copied</>) : "Copy text"}
            </button>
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
