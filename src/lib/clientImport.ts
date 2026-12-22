import { isIsoDate } from "./dates.ts";

export interface ImportedClient {
  name: string;
  phone: string;
  service: string;
  lastVisit: string;
  cycleDays: number;
}

const DATE_RE = /(\d{4})[-/](\d{1,2})[-/](\d{1,2})/;
const US_DATE_RE = /(\d{1,2})[-/](\d{1,2})[-/](\d{4}|\d{2})(?!\d)/;

function normalizeDate(raw: string): string | null {
  const iso = raw.match(DATE_RE);
  if (iso) {
    const [, y, m, d] = iso;
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  const us = raw.match(US_DATE_RE);
  if (us) {
    const [, m, d, yRaw] = us;
    const y = yRaw.length === 2 ? `20${yRaw}` : yRaw;
    const isoDate = `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
    return isIsoDate(isoDate) ? isoDate : null;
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
    // Keep the phone (rebook needs it); drop emails/ids. Also pull a
    // trailing phone out of a plain "Jane Doe 5551234567" line.
    let phone = "";
    const cleaned: string[] = [];
    for (const field of rest) {
      if (/@/.test(field)) continue;
      const phoneMatch = field.match(/(\+?1[\s.-]?)?(\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4})\s*$/);
      if (phoneMatch && !phone) {
        phone = phoneMatch[0].trim();
        const namePart = field.slice(0, phoneMatch.index).replace(/[,;\s-]+$/, "").trim();
        if (namePart) cleaned.push(namePart);
        continue;
      }
      cleaned.push(field);
    }
    const name = (cleaned[0] ?? "").slice(0, 80);
    if (!name || /^\d+$/.test(name)) {
      skipped += 1;
      continue;
    }
    clients.push({
      name,
      phone,
      service: (cleaned[1] ?? "").slice(0, 80),
      lastVisit: date && isIsoDate(date) && date <= fallbackDate ? date : fallbackDate,
      cycleDays: [14, 21, 28].includes(defaultCycleDays) ? defaultCycleDays : 21,
    });
    if (clients.length >= 500) break;
  }
  return { clients, skipped };
}
