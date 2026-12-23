"use client";

import { useMemo, useState } from "react";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import Link from "next/link";
import { CheckIcon } from "@/components/icons";

const SERVICES = ["Gel-X set", "acrylic fill", "spa pedicure", "chrome nails", "French manicure", "dip powder set"];
const GOALS = [
  { id: "fill", label: "Fill open chairs today" },
  { id: "showcase", label: "Show off a fresh set" },
  { id: "rebook", label: "Remind clients to rebook" },
  { id: "offer", label: "Promote a weekday offer" },
] as const;

function captions(salon: string, city: string, service: string, goal: string, seed: number): string[] {
  const name = salon.trim() || "our salon";
  const place = city.trim() ? ` in ${city.trim()}` : "";
  const tag = `#nails${city.trim() ? ` #${city.trim().replace(/[^a-zA-Z0-9]/g, "")}nails` : ""} #nailsalon #gelnails #nailsofinstagram`;
  const banks: Record<string, string[]> = {
    fill: [
      `A few chairs just opened up today at ${name}${place} 💅 Perfect for a ${service}. First to DM gets the spot — book through the link in bio.`,
      `Slow day = your lucky day ✨ We have same-day openings for ${service} at ${name}. Tap the booking link before they're gone.`,
      `Last-minute openings alert 🚨 ${name}${place} can fit you in today for ${service}. DM "TODAY" and we'll hold your chair.`,
    ],
    showcase: [
      `Fresh ${service}, fresh confidence 💅 Done today at ${name}${place}. Save this for your next appointment inspo.`,
      `This ${service} walked out of ${name} today and we can't stop staring ✨ Book yours through the link in bio.`,
      `POV: you finally booked the ${service} you kept saving screenshots of 💅 ${name}${place} — link in bio to book.`,
    ],
    rebook: [
      `It's been 2–3 weeks… your nails are telling you something 💅 Time for your ${service} refresh at ${name}${place}. Book before the weekend rush.`,
      `Grow-out check 👀 If your set is lifting or looking tired, ${name} has fill spots this week. Link in bio to grab yours.`,
      `Friendly reminder from ${name}: a ${service} every 2–3 weeks keeps them strong and pretty ✨ Book your next visit today.`,
    ],
    offer: [
      `Weekday treat at ${name}${place} 🎁 Book a ${service} Mon–Wed and ask about this week's in-salon perk. Link in bio.`,
      `Midweek glow-up, anyone? 💅 ${service} appointments are open at ${name} — quieter salon, same beautiful result.`,
      `Your sign to book the ${service} ✨ Weekday spots at ${name}${place} fill fast. Tap the booking link in bio.`,
    ],
  };
  const bank = banks[goal] ?? banks.showcase;
  return [0, 1, 2].map((i) => `${bank[(seed + i) % bank.length]}\n\n${tag}`);
}

export default function FreeCaptionTool() {
  const [salon, setSalon] = useState("");
  const [city, setCity] = useState("");
  const [service, setService] = useState(SERVICES[0]);
  const [goal, setGoal] = useState<string>("fill");
  const [seed, setSeed] = useState(0);
  const [copied, setCopied] = useState(-1);
  const results = useMemo(
    () => captions(salon, city, service, goal, seed),
    [salon, city, service, goal, seed],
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
        <input className="input" placeholder="Salon name" value={salon}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
        <input className="input" placeholder="City (e.g. Houston)" value={city}
          onChange={(e) => setCity(e.target.value)} aria-label="City" />
        <select className="input" value={service} onChange={(e) => setService(e.target.value)} aria-label="Service">
          {SERVICES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="input" value={goal} onChange={(e) => setGoal(e.target.value)} aria-label="Goal">
          {GOALS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
        </select>
      </div>
      <button type="button" className="btn-secondary mt-4" onClick={() => setSeed((s) => s + 1)}>
        Shuffle captions
      </button>
      <div className="mt-6 space-y-4">
        {results.map((text, i) => (
          <div key={`${seed}-${i}`} className="card p-5">
            <p className="whitespace-pre-line text-sm leading-relaxed">{text}</p>
            <button type="button" className="btn-primary btn-sm mt-4" onClick={() => copy(text, i)}>
              {copied === i ? (<><CheckIcon className="h-4 w-4" /> Copied</>) : "Copy caption"}
            </button>
          </div>
        ))}
      </div>
      <p className="mt-8 text-sm text-muted">
        Want a whole week of posts, client reminders and review requests written for
        your salon automatically?{" "}
        <Link href={freeToolSignupHref("caption", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>{" "}
        — 14-day trial on paid plans, cancel anytime.
      </p>
    </div>
  );
}
