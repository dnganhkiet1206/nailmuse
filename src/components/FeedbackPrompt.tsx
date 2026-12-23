"use client";

import { useState } from "react";
import type { ContentFeedback } from "@/lib/types";
import type { FeedbackValue } from "@/lib/options";
import { useLocale } from "./LocaleProvider";
import { feedbackText } from "@/lib/messages/common";
import { getContentDictionary } from "@/lib/messages/content";

const OPTIONS: FeedbackValue[] = ["yes", "edit", "no"];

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
  const { locale } = useLocale();
  const t = getContentDictionary(locale);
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
      setError(t.feedback.saveError);
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="mt-3 border-t border-line pt-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          {t.feedback.question}
        </span>
        {OPTIONS.map((option) => {
          const active = value === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => send(option)}
              disabled={saving !== null}
              aria-pressed={active}
              className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-xs font-medium transition disabled:opacity-60 ${
                active
                  ? "border-plum bg-plum text-white"
                  : "border-line bg-white text-ink hover:border-rose"
              }`}
            >
              {saving === option ? t.feedback.saving : feedbackText(locale, option)}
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
          {t.feedback.saved}
        </p>
      ) : null}
    </div>
  );
}
