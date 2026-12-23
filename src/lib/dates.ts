export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

/** Today as YYYY-MM-DD in the server's local timezone. */
export function todayIso(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** ISO date n days after the given ISO date (pure calendar math, no TZ drift). */
export function addDaysIso(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/**
 * Validate a client-sent local calendar day: must be a real ISO date
 * within one day of the server's UTC day (every real timezone is), so a
 * salon's local "today" is honoured but outcomes cannot be backdated.
 */
export function plausibleLocalToday(value: string, now = new Date()): string | null {
  if (!isIsoDate(value)) return null;
  const utcToday = now.toISOString().slice(0, 10);
  return value >= addDaysIso(utcToday, -1) && value <= addDaysIso(utcToday, 1)
    ? value
    : null;
}

/** Builds a calendar day label such as "Day 1 · Monday" or "Mon, Dec 21". */
export function dayLabelFor(index: number, startDate?: string): string {  if (!startDate || !isIsoDate(startDate)) {
    return `Day ${index + 1} · ${WEEKDAYS[index % 7]}`;
  }
  const date = new Date(`${startDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + index);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}
