import type { WaitlistEntry } from "./db.ts";

/**
 * One CSV cell, always quoted. Values starting with =, +, -, @ (or a tab /
 * carriage return before them) get a leading apostrophe so spreadsheet apps
 * treat them as text, not formulas — waitlist fields are attacker-controlled
 * (anyone can sign up with a salon name like "=HYPERLINK(...)").
 */
export function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** Waitlist CSV with a header row; one line per entry, oldest first. */
export function buildWaitlistCsv(rows: WaitlistEntry[]): string {
  return [
    "email,salon_name,city,created_at",
    ...rows.map((r) =>
      [r.email, r.salonName, r.city, r.createdAt].map(escapeCsvCell).join(","),
    ),
  ].join("\n");
}
