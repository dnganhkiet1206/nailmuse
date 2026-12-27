"use client";

import CopyButton from "@/components/CopyButton";
import ChoiceChips from "@/components/ChoiceChips";

import { useMemo, useState } from "react";
import Link from "next/link";
import { freeToolSignupHref } from "@/lib/freeToolActivation";
import {
  TECH_CHANGE_MOMENTS,
  buildTechChangeTexts,
  type TechChangeMoment,
} from "@/lib/techChangeTexts";

export default function FreeTechChangeTool() {
  const [salon, setSalon] = useState("");
  const [leavingTech, setLeavingTech] = useState("");
  const [newTech, setNewTech] = useState("");
  const [newTechStrength, setNewTechStrength] = useState("");
  const [openings, setOpenings] = useState("");
  const [welcomePerk, setWelcomePerk] = useState("");
  const [notesSaved, setNotesSaved] = useState(true);
  const [contact, setContact] = useState("");
  const [moment, setMoment] = useState<TechChangeMoment>("tell-regulars");
  const [seed, setSeed] = useState(0);
  const results = useMemo(
    () =>
      buildTechChangeTexts({
        salon,
        leavingTech,
        newTech,
        newTechStrength,
        openings,
        welcomePerk,
        notesSaved,
        contact,
        moment,
        seed,
      }),
    [salon, leavingTech, newTech, newTechStrength, openings, welcomePerk, notesSaved, contact, moment, seed],
  );

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips field="newTechStrength" hint="Her real strength (e.g. gentle, loves French)" value={newTechStrength} onChange={setNewTechStrength} className="sm:col-span-2" />
        <ChoiceChips field="openings" hint="Two real openings (e.g. Thu 2pm or Sat 11am)" value={openings} onChange={setOpenings} className="sm:col-span-2" />
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            More choices (optional)
          </summary>
          <div className="mt-3 space-y-4">
          <ChoiceChips field="welcomePerk" hint="Welcome perk, optional (e.g. a free accent nail)" value={welcomePerk} onChange={setWelcomePerk} className="sm:col-span-2" />
          </div>
        </details>
        <details className="sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
            Add names &amp; contact (optional)
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Salon name" value={salon} maxLength={60}
          onChange={(e) => setSalon(e.target.value)} aria-label="Salon name" />
          <input className="input" placeholder="Tech who left (e.g. Mai)" value={leavingTech} maxLength={40}
          onChange={(e) => setLeavingTech(e.target.value)} aria-label="Tech who left" />
          <input className="input" placeholder="Tech taking over (e.g. Linh)" value={newTech} maxLength={40}
          onChange={(e) => setNewTech(e.target.value)} aria-label="Tech taking over" />
          <input className="input sm:col-span-2" placeholder="Booking link or phone (optional)" value={contact} maxLength={100}
          onChange={(e) => setContact(e.target.value)} aria-label="Booking link or phone" />
          </div>
        </details>
      </div>
      <label className="mt-4 flex min-h-12 cursor-pointer items-center gap-3 text-sm font-semibold">
        <input type="checkbox" checked={notesSaved}
          onChange={(e) => setNotesSaved(e.target.checked)}
          className="h-5 w-5 shrink-0 accent-plum" />
        We have each client&apos;s colors, shapes and preferences saved at the salon
      </label>
      {!newTech.trim() && (
        <p className="mt-3 text-sm font-semibold text-rose-dark">
          Tip: clients stay for a person, not a building — name the tech
          taking over and one real strength. &ldquo;Another member of our
          team&rdquo; is what makes regulars quietly drift away.
        </p>
      )}
      <p className="mt-4 text-sm font-semibold">Which message do you need?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which message do you need">
        {TECH_CHANGE_MOMENTS.map((m) => (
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
        How a departure actually goes: her regulars will hear about it —
        the only question is whether they hear it from you first, with a
        warm hand-off, or from her, with a new address. Text her regulars
        the same week, wish her well (never say a bad word — clients
        repeat it), remind them their colors and shapes are saved here,
        introduce the tech taking over by name, and offer two real
        openings. Then one gentle follow-up for anyone who goes quiet —
        and stop. Respect any non-solicitation agreement you have, and
        keep client records on the salon&apos;s system, not on personal
        phones, so the next hand-off starts from strength.
      </p>
      <p className="mt-4 text-sm text-muted">
        One hand-off message saves this book — keeping every chair full
        after it is the weekly work. Polisha introduces your new tech,
        writes the rebook reminders and the whole week of posts.{" "}
        <Link href={freeToolSignupHref("tech-change", salon)} className="font-semibold text-rose-dark hover:underline">
          Start free with Polisha AI
        </Link>.
      </p>
    </div>
  );
}
