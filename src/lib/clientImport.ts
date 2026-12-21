import { isIsoDate } from "./dates.ts";

export interface ImportedClient {
  name: string;
  service: string;
  lastVisit: string;
  cycleDays: number;
}

const DATE_RE = /(\d{4})[-/](\d{1,2})[-/](\d{1,2})/;
const US_DATE_RE = /(\d{1,2})[-/](\d{1,2})[-/](\d{4})/;

function normalizeDate(raw: string): string | null {
  const iso = raw.match(DATE_RE);
  if (iso) {
    const [, y, m, d] = iso;
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  const us = raw.match(US_DATE_RE);
  if (us) {
    const [, m, d, y] = us;
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  return null;
}

/**
 * Parses pasted lines or CSV rows: "Name, Service, 2026-12-01" in any
 * column order that includes a date; name is the first non-date field,
 * service is the next one. Header rows and blank lines are skipped.
 * Lines without a date use `fallbackDate` (today) so a plain name list
 * from contacts still imports.
 */
export function parseClientLines(
  text: string,
  fallbackDate: string,
  defaultCycleDays = 21,
): { clients: ImportedClient[]; skipped: number } {
  const clients: ImportedClient[] = [];
  let skipped = 0;
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const fields = trimmed
      .split(/[,;\t]/)
      .map((f) => f.replace(/^"|"$/g, "").trim())
      .filter(Boolean);
    if (fields.length === 0) continue;
    const lower = fields.join(" ").toLowerCase();
    if (/^(name|client|khách)/.test(lower) && /date|visit|service/.test(lower)) {
      continue; // header row
    }
    let date: string | null = null;
    const rest: string[] = [];
    for (const field of fields) {
      const found = normalizeDate(field);
      if (found && !date) date = found;
      else rest.push(field);
    }
    // Drop phone numbers / ids so POS exports (Name, Phone, Service, Date)
    // still map to name + service.
    const cleaned = rest.filter(
      (f) => !/^[+()\d][\d\s().-]{6,}$/.test(f) && !/@/.test(f),
    );
    const name = (cleaned[0] ?? "").slice(0, 80);
    if (!name || /^\d+$/.test(name)) {
      skipped += 1;
      continue;
    }
    clients.push({
      name,
      service: (cleaned[1] ?? "").slice(0, 80),
      lastVisit: date && isIsoDate(date) && date <= fallbackDate ? date : fallbackDate,
      cycleDays: [14, 21, 28].includes(defaultCycleDays) ? defaultCycleDays : 21,
    });
    if (clients.length >= 500) break;
  }
  return { clients, skipped };
}
