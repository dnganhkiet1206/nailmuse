"use client";

import { useState } from "react";
import type { ContentFeedback } from "@/lib/types";
import type { FeedbackValue } from "@/lib/options";

const OPTIONS: { value: FeedbackValue; label: string }[] = [
  { value: "yes", label: "Yes, I'd use it" },
  { value: "edit", label: "Needs big edits" },
  { value: "no", label: "No" },
];

/**
 * Tiny feedback loop on every generated card: one tap saves how useful the
 * draft was. Stored on the item and fed back into future prompts so the
 * writer learns which angles to keep or avoid.
 */
export default function FeedbackPrompt({
  item,
  onFeedback,
}: {
  item: { id: number; feedback: ContentFeedback };
  onFeedback?: (id: number, feedback: FeedbackValue) => void;
}) {
  const [value, setValue] = useState<ContentFeedback>(item.feedback);
  const [saving, setSaving] = useState<FeedbackValue | null>(null);
  const [error, setError] = useState("");

  async function send(next: FeedbackValue) {
    if (saving) return;
    const previous = value;
    setSaving(next);
    setError("");
    setValue(next);
    try {
      const res = await fetch(`/api/content/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feedback: next }),
      });
      if (!res.ok) throw new Error("request failed");
      onFeedback?.(item.id, next);
    } catch {
      setValue(previous);
      setError("Couldn't save feedback. Please try again.");
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="mt-3 border-t border-line pt-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          Would you use this?
        </span>
        {OPTIONS.map((option) => {
          const active = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => send(option.value)}
              disabled={saving !== null}
              aria-pressed={active}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition disabled:opacity-60 ${
                active
                  ? "border-plum bg-plum text-white"
                  : "border-line bg-white text-ink hover:border-rose"
              }`}
            >
              {saving === option.value ? "Saving…" : option.label}
            </button>
          );
        })}
      </div>
      {error ? (
        <p role="alert" className="mt-1.5 text-[11px] text-rose-dark">
          {error}
        </p>
      ) : value ? (
        <p role="status" className="mt-1.5 text-[11px] text-muted">
          Saved — thanks, this helps tune your future drafts.
        </p>
      ) : null}
    </div>
  );
}
