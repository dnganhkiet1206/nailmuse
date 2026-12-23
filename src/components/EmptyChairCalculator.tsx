"use client";

import { useMemo, useState } from "react";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import Link from "next/link";

export default function EmptyChairCalculator() {
  const [chairs, setChairs] = useState(6);
  const [emptyHours, setEmptyHours] = useState(3);
  const [ticket, setTicket] = useState(55);
  const [days, setDays] = useState(3);

  const { weekly, monthly, yearly, clientsToCover } = useMemo(() => {
    // ~1 client per chair-hour; 70% realistic fill rate
    const w = chairs * emptyHours * days * ticket * 0.7;
    return {
      weekly: w,
      monthly: w * 4.33,
      yearly: w * 52,
      clientsToCover: Math.max(1, Math.ceil(19 / ticket)),
    };
  }, [chairs, emptyHours, ticket, days]);

  const money = (n: number) =>
    n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  const field = (
    label: string,
    value: number,
    set: (n: number) => void,
    min: number,
    max: number,
  ) => (
    <label className="block text-sm font-semibold">
      {label}: <span className="text-rose-dark">{value}</span>
      <input type="range" min={min} max={max} value={value}
        onChange={(e) => set(Number(e.target.value))}
        className="mt-2 w-full accent-[#7c4356]" />
    </label>
  );

  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-2">
        {field("Chairs / stations", chairs, setChairs, 1, 20)}
        {field("Empty hours per chair each slow day", emptyHours, setEmptyHours, 1, 10)}
        {field("Average ticket ($)", ticket, setTicket, 25, 120)}
        {field("Slow days per week", days, setDays, 1, 6)}
      </div>
      <div className="card mt-8 bg-plum p-6 text-white">
        <p className="text-sm uppercase tracking-wide text-blush">Empty chairs are costing you about</p>
        <p className="mt-2 font-display text-4xl font-semibold">{money(monthly)}<span className="text-base font-normal text-blush"> / month</span></p>
        <p className="mt-2 text-sm text-blush">
          ≈ {money(weekly)} a week · {money(yearly)} a year. Polisha AI Starter is
          $19/month — it pays for itself if it brings back just {clientsToCover}{" "}
          client{clientsToCover > 1 ? "s" : ""} a month.
        </p>
      </div>
      <p className="mt-6 text-sm text-muted">
        Fill those hours with weekday posts, rebook reminders and Google review
        requests — written for you in one tap.{" "}
        <Link href={freeToolSignupHref("empty-chair")} className="font-semibold text-rose-dark hover:underline">
          Start free
        </Link>{" "}
        or try the{" "}
        <Link href="/free-nail-caption-generator" className="font-semibold text-rose-dark hover:underline">
          free caption generator
        </Link>.
      </p>
    </div>
  );
}
