"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  CHECKOUT_SERVICES,
  buildCheckoutRebookScript,
  type CheckoutService,
} from "@/lib/checkoutRebook";

export default function FreeCheckoutRebookTool() {
  const [salon, setSalon] = useState("");
  const [service, setService] = useState<CheckoutService>("gel");
  const [techName, setTechName] = useState("");
  const [times, setTimes] = useState("");
  const script = useMemo(
    () => buildCheckoutRebookScript({ service, techName, times }),
    [service, techName, times],
  );

  return (
    <div>
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Service just done"
      >
        {CHECKOUT_SERVICES.map((preset) => (
          <button
            key={preset.value}
            type="button"
            aria-pressed={service === preset.value}
            onClick={() => setService(preset.value)}
            className={`min-h-12 rounded-full border px-4 text-sm font-semibold transition active:scale-[0.97] ${
              service === preset.value
                ? "border-plum bg-plum text-white"
                : "border-line bg-white"
            }`}
          >
            {preset.labelEn}
          </button>
        ))}
      </div>
      <ChoiceChips
        label="Two real open times"
        value={times}
        onChange={setTimes}
        className="mt-4"
        options={[
          { value: "", label: "Let them reply with a day" },
          { value: `${script.dueLabel} 11am or ${script.altLabel} 2pm`, label: `${script.dueLabel} 11am or ${script.altLabel} 2pm` },
          { value: `${script.dueLabel} 10am or ${script.altLabel} 5pm`, label: `${script.dueLabel} 10am or ${script.altLabel} 5pm` },
          { value: `${script.dueLabel} 2pm or ${script.altLabel} 11am`, label: `${script.dueLabel} 2pm or ${script.altLabel} 11am` },
        ]}
      />
      <details className="mt-3">
        <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
          Add names (optional)
        </summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
            onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Tech name, optional" value={techName} maxLength={40}
            onChange={(e) => setTechName(e.target.value)} aria-label="Tech name" />
        </div>
      </details>
      <p className="mt-3 text-sm font-semibold text-rose-dark">
        Refresh lands around {script.dueLabel}. Name the timing in the
        chair, offer two choices at the desk — ask when, not if.
      </p>
      <ol className="mt-5 space-y-4">
        {script.lines.map((line) => (
          <li key={line.key} className="card p-5">
            <p className="text-sm font-semibold">{line.labelEn}</p>
            <p className="mt-1 leading-relaxed">“{line.say}”</p>
            <CopyButton text={line.say} label="Copy line" className="btn-primary min-h-12 mt-3 w-full sm:w-auto" />
          </li>
        ))}
      </ol>
      <CopyButton
        text={script.cardText}
        label="Copy the whole card for the front desk"
        className="btn-secondary min-h-12 mt-4 w-full sm:w-auto"
      />
      <p className="mt-6 text-sm text-muted">
        The cheapest booking is the one made before she leaves: no
        discount, no deposit — just the right timing and two real
        choices. If she says “I&apos;ll call”, ask permission to remind
        her once, then actually remind her.
      </p>
      <p className="mt-4 text-sm text-muted">
        Polisha tracks every client&apos;s cycle and lines up who to
        remind, so the “I&apos;ll call” clients come back too.{" "}
        <Link href={freeToolSignupHref("checkout-rebook", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
