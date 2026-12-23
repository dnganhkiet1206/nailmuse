import { isIsoDate } from "./dates.ts";
import { cycleForService, isCycleDays } from "./serviceCycles.ts";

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

export interface DelimitedRecord {
  fields: string[];
  /** 1-based source line where the record starts (quoted newlines count). */
  line: number;
  /** True when a quoted field was never closed before end of input. */
  unclosedQuote: boolean;
}

/** RFC4180-style record parser: quoted commas, escaped quotes, CRLF and
 * newlines inside quoted fields. Delimiters , ; and tab outside quotes. */
export function parseDelimitedRecordsWithMeta(text: string): DelimitedRecord[] {
  const records: DelimitedRecord[] = [];
  let record: string[] = [], field = "", quoted = false;
  let line = 1, recordLine = 1;
  const pushRecord = (unclosedQuote: boolean) => {
    record.push(field);
    field = "";
    if (record.some((f) => f.trim())) {
      records.push({ fields: record, line: recordLine, unclosedQuote });
    }
    record = [];
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else quoted = false;
      } else {
        if (c === "\n") line++;
        field += c;
      }
    } else if (c === '"' && field.trim() === "") {
      quoted = true; field = "";
    } else if (c === "," || c === ";" || c === "\t") {
      record.push(field); field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      pushRecord(false);
      line++;
      recordLine = line;
    } else field += c;
  }
  pushRecord(quoted);
  return records;
}

export function parseDelimitedRecords(text: string): string[][] {
  return parseDelimitedRecordsWithMeta(text).map((r) => r.fields);
}

export type ImportRowStatus = "valid" | "duplicate" | "error";
export type ImportRowReason = "missing_name" | "unclosed_quote" | "too_many";
export type ImportRowWarning = "date_missing" | "date_invalid" | "no_phone";

export interface ImportRowPreview {
  line: number;
  status: ImportRowStatus;
  reason?: ImportRowReason;
  warnings: ImportRowWarning[];
  /** Parsed client for valid/duplicate rows. */
  client?: ImportedClient;
  /** Short echo of the source row so the owner can find it in their file. */
  raw: string;
}

export interface ImportPreview {
  rows: ImportRowPreview[];
  /** Clients that will be written on confirm (valid rows only). */
  clients: ImportedClient[];
  counts: { valid: number; duplicate: number; error: number; header: number };
}

export const MAX_IMPORT_CLIENTS = 500;

export function importPhoneKey(phone: string): string {
  return phone.replace(/\D/g, "").slice(-10);
}

function dedupeKeys(client: { name: string; phone: string; lastVisit: string }): string[] {
  const keys = [`${client.name.toLowerCase()}|${client.lastVisit}`];
  const phone = importPhoneKey(client.phone);
  if (phone.length === 10) keys.push(`phone|${phone}`);
  return keys;
}

/**
 * Parse + classify every row without writing anything, so the owner sees
 * valid / duplicate / error rows (with source line numbers) and confirms
 * before import. `existing` is the salon's current client list; duplicates
 * are detected against it and against earlier rows in the same paste.
 * Quoted CSV fields (commas, escaped quotes, embedded newlines) are fully
 * supported by the record parser above.
 */
export function previewClientImport(
  text: string,
  fallbackDate: string,
  defaultCycleDays = 21,
  existing: { name: string; phone: string; lastVisit: string }[] = [],
): ImportPreview {
  const rows: ImportRowPreview[] = [];
  const clients: ImportedClient[] = [];
  const counts = { valid: 0, duplicate: 0, error: 0, header: 0 };
  const seen = new Set(existing.flatMap(dedupeKeys));
  const cycleDays = isCycleDays(defaultCycleDays) ? defaultCycleDays : 21;

  for (const record of parseDelimitedRecordsWithMeta(text)) {
    const fields = record.fields.map((f) => f.trim()).filter(Boolean);
    const raw = record.fields.join(", ").slice(0, 120);
    if (fields.length === 0) continue;
    const lower = fields.join(" ").toLowerCase();
    if (/^(name|client|khách)/.test(lower) && /date|visit|service/.test(lower)) {
      counts.header += 1;
      continue; // header row
    }
    if (record.unclosedQuote) {
      counts.error += 1;
      rows.push({ line: record.line, status: "error", reason: "unclosed_quote", warnings: [], raw });
      continue;
    }
    let date: string | null = null;
    let sawDateLike = false;
    const rest: string[] = [];
    for (const field of fields) {
      const found = normalizeDate(field);
      if (found && !date) date = found;
      else {
        if (DATE_RE.test(field) || US_DATE_RE.test(field)) sawDateLike = true;
        rest.push(field);
      }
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
      counts.error += 1;
      rows.push({ line: record.line, status: "error", reason: "missing_name", warnings: [], raw });
      continue;
    }
    const warnings: ImportRowWarning[] = [];
    const dateUsable = date !== null && isIsoDate(date) && date <= fallbackDate;
    if (!dateUsable) warnings.push(date || sawDateLike ? "date_invalid" : "date_missing");
    if (!phone) warnings.push("no_phone");
    const service = (cleaned[1] ?? "").slice(0, 80);
    const client: ImportedClient = {
      name,
      phone,
      service,
      lastVisit: dateUsable ? (date as string) : fallbackDate,
      // Chu kỳ theo dịch vụ từng dòng (gel 18d, dip 25d...); dịch vụ lạ
      // mới dùng mặc định chủ chọn — nhắc đúng lúc mới ra tiền.
      cycleDays: cycleForService(service, cycleDays),
    };
    const keys = dedupeKeys(client);
    if (keys.some((k) => seen.has(k))) {
      counts.duplicate += 1;
      rows.push({ line: record.line, status: "duplicate", warnings, client, raw });
      continue;
    }
    if (clients.length >= MAX_IMPORT_CLIENTS) {
      counts.error += 1;
      rows.push({ line: record.line, status: "error", reason: "too_many", warnings, client, raw });
      continue;
    }
    for (const k of keys) seen.add(k);
    clients.push(client);
    counts.valid += 1;
    rows.push({ line: record.line, status: "valid", warnings, client, raw });
  }
  return { rows, clients, counts };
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
  const preview = previewClientImport(text, fallbackDate, defaultCycleDays);
  const clients = preview.rows
    .filter((r) => r.status !== "error" && r.client)
    .map((r) => r.client as ImportedClient)
    .slice(0, MAX_IMPORT_CLIENTS);
  return { clients, skipped: preview.counts.error };
}
