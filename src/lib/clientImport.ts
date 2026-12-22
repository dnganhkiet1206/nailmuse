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


/** RFC4180-style record parser: quoted commas, escaped quotes, CRLF and
 * newlines inside quoted fields. Delimiters , ; and tab outside quotes. */
export function parseDelimitedRecords(text: string): string[][] {
  const records: string[][] = [];
  let record: string[] = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else quoted = false;
      } else field += c;
    } else if (c === '"' && field.trim() === "") {
      quoted = true; field = "";
    } else if (c === "," || c === ";" || c === "\t") {
      record.push(field); field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      record.push(field); field = "";
      if (record.some((f) => f.trim())) records.push(record);
      record = [];
    } else field += c;
  }
  record.push(field);
  if (record.some((f) => f.trim())) records.push(record);
  return records;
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
  for (const rawFields of parseDelimitedRecords(text)) {
    const fields = rawFields.map((f) => f.trim()).filter(Boolean);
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
