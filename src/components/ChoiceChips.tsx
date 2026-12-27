"use client";

import { useId } from "react";
import {
  labelForChoiceField,
  optionsForChoiceField,
  type ChoiceOption,
} from "@/lib/choiceOptions";

/**
 * One-tap choice group replacing a typed content field.
 * Radio semantics, 44px targets, visible selected state; the empty
 * option (no price / no time / no perk) is the safe default.
 */
export default function ChoiceChips({
  field,
  hint = "",
  label,
  value,
  onChange,
  options,
  className = "",
}: {
  field?: string;
  hint?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options?: ChoiceOption[];
  className?: string;
}) {
  const labelId = useId();
  const opts = options ?? optionsForChoiceField(field ?? "", hint);
  const text = label ?? labelForChoiceField(hint);
  // A saved/profile value that is not in the bank stays selectable so
  // existing data is never silently dropped.
  const all =
    value && !opts.some((o) => o.value === value)
      ? [...opts, { value, label: value }]
      : opts;
  return (
    <div className={className}>
      <p id={labelId} className="label">
        {text}
      </p>
      <div role="radiogroup" aria-labelledby={labelId} className="flex flex-wrap gap-2">
        {all.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value || "__empty"}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.value)}
              className={`chip min-h-11 px-4 text-sm font-semibold transition active:scale-[0.97] ${
                selected ? "chip-active" : ""
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
