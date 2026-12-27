"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  REVIEW_REQUEST_MOMENTS,
  buildReviewRequestTexts,
  type ReviewRequestMoment,
} from "@/lib/reviewRequestTexts";

export default function FreeReviewRequestTool() {
  const [salon, setSalon] = useState("");
  const [clientName, setClientName] = useState("");
  const [service, setService] = useState("");
  const [reviewLink, setReviewLink] = useState("");
  const [moment, setMoment] = useState<ReviewRequestMoment>("same-day");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildReviewRequestTexts({
        salon,
        clientName,
        service,
        reviewLink,
        moment,
        seed,
      }),
    [salon, clientName, service, reviewLink, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="service" hint="What she had done (e.g. gel-X set)" value={service} onChange={setService} className="sm:col-span-2" />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Her first name (optional)" value={clientName} maxLength={30}
          onChange={(e) => setClientName(e.target.value)} aria-label="Client first name" />
          <input className="input" placeholder="Your Google review link (optional)" value={reviewLink} maxLength={200}
          onChange={(e) => setReviewLink(e.target.value)} aria-label="Google review link" />
          </div>
        </details>
      </div>
      <p className="mt-4 text-sm font-semibold">Who are you asking?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Who are you asking">
        {REVIEW_REQUEST_MOMENTS.map((m) => (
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
        How reviews actually grow: ask every client the same way, a few
        hours after her visit while it is fresh, with your direct Google
        review link (in your Google Business Profile: Read reviews → Get
        more reviews → Copy). One gentle reminder a few days later, then
        stop. Never offer a discount or gift for a review and never ask
        only happy clients — Google and the FTC ban both, and an honest
        ask is what new clients trust. Leave the link blank and the text
        asks her to search your salon on Google instead. Only message
        people who agreed to hear from you, and stop the moment they ask.
      </p>
      <p className="mt-4 text-sm text-muted">
        Want Polisha to time the ask for you — review kit, replies, rebook
        reminders and the whole week of posts?{" "}
        <Link href={freeToolSignupHref("review-request", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
