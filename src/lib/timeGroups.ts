// Group library items into friendly time sections (Today / Yesterday /
// This week / Earlier) using the viewer's local calendar, Apple-style.
// Pure and clock-injectable so it can be unit tested.

export type TimeGroupLabel = "Today" | "Yesterday" | "This week" | "Earlier";

export interface TimeGroup<T> {
  label: TimeGroupLabel;
  items: T[];
}

const ORDER: TimeGroupLabel[] = ["Today", "Yesterday", "This week", "Earlier"];

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Monday 00:00 local of the week containing `d`. */
function startOfWeek(d: Date): number {
  const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const offset = (day.getDay() + 6) % 7; // Mon=0 … Sun=6
  day.setDate(day.getDate() - offset);
  return day.getTime();
}

export function timeGroupLabel(createdAt: string, now: Date): TimeGroupLabel {
  const t = Date.parse(createdAt);
  if (Number.isNaN(t)) return "Earlier";
  const today = startOfDay(now);
  if (t >= today) return "Today"; // includes future timestamps (clock skew)
  const yesterday = today - 24 * 60 * 60 * 1000;
  if (t >= yesterday) return "Yesterday";
  if (t >= startOfWeek(now)) return "This week";
  return "Earlier";
}

/**
 * Bucket items (already sorted newest-first) into non-empty groups,
 * preserving the input order inside each group.
 */
export function groupByTime<T extends { createdAt: string }>(
  items: T[],
  now: Date = new Date(),
): TimeGroup<T>[] {
  const buckets = new Map<TimeGroupLabel, T[]>();
  for (const item of items) {
    const label = timeGroupLabel(item.createdAt, now);
    const bucket = buckets.get(label);
    if (bucket) bucket.push(item);
    else buckets.set(label, [item]);
  }
  return ORDER.filter((label) => buckets.has(label)).map((label) => ({
    label,
    items: buckets.get(label) as T[],
  }));
}
