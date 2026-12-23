"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import { CheckIcon } from "@/components/icons";
import {
  REFERRAL_MOMENTS,
  buildReferralTexts,
  type ReferralMoment,
} from "@/lib/referralTexts";

export default function FreeReferralTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [perk, setPerk] = useState("");
  const [friendName, setFriendName] = useState("");
  const [openTimes, setOpenTimes] = useState("");
  const [bookingLink, setBookingLink] = useState("");
  const [moment, setMoment] = useState<ReferralMoment>("compliment-window");
  const [seed, setSeed] = useState(0);
  const [copied, setCopied] = useState(-1);
  const results = useMemo(
    () =>
      buildReferralTexts({
        salon,
        clientName,
        perk,
        friendName,
        openTimes,
        bookingLink,
        moment,
        seed,
      }),
    [salon, clientName, perk, friendName, openTimes, bookingLink, moment, seed],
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
        <input className="input" placeholder="Thank-you for both (e.g. a free accent nail)" value={perk} maxLength={60}
          onChange={(e) => setPerk(e.target.value)} aria-label="Referral thank-you perk" />
        <input className="input" placeholder="Her friend's name (thank-you text)" value={friendName} maxLength={30}
          onChange={(e) => setFriendName(e.target.value)} aria-label="Friend first name" />
        <input className="input" placeholder="Two open times (e.g. Thu 2pm or Fri 11am)" value={openTimes} maxLength={60}
          onChange={(e) => setOpenTimes(e.target.value)} aria-label="Open times" />
        <input className="input" placeholder="Booking link (optional)" value={bookingLink} maxLength={200}
          onChange={(e) => setBookingLink(e.target.value)} aria-label="Booking link" />
      </div>
      <p className="mt-4 text-sm font-semibold">Which referral moment?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which referral moment">
        {REFERRAL_MOMENTS.map((m) => (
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
        How referral texts actually work: ask the day after her visit, while
        friends are complimenting the new set — not in a blast months later.
        Thank both sides, keep it small enough to say in one breath, and have
        the friend mention her name when she books: that one habit is your
        tracking system. When the friend books, text the thank-you the same
        day — a client who feels thanked refers again. Only text clients who
        agreed to hear from you, and stop the moment they ask.
      </p>
      <p className="mt-4 text-sm text-muted">
        Want Polisha to time the ask after every visit and write the whole
        week — posts, rebook reminders, win-back texts and review replies?{" "}
        <Link href={freeToolSignupHref("referral", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
