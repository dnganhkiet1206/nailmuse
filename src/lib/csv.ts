import type { WaitlistEntry } from "./db.ts";

/**
 * One CSV cell, always quoted. Values starting with =, +, -, @ (or a tab /
 * carriage return before them) get a leading apostrophe so spreadsheet apps
 * treat them as text, not formulas — waitlist fields are attacker-controlled
 * (anyone can sign up with a salon name like "=HYPERLINK(...)").
 */
export function escapeCsvCell(value: string): string {
  const safe = /^\s*[=+\-@]/.test(value) || /^[\t\r]/.test(value) ? `'${value}` : value;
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

export interface ClientCsvRow {
  name: string;
  phone: string;
  email: string;
  service: string;
  lastVisit: string;
  cycleDays: number;
  consentSms: string;
  consentEmail: string;
  consentSmsAt: string;
  consentEmailAt: string;
  consentSource: string;
}

export const CLIENT_CSV_HEADER =
  "name,phone,email,service,last_visit,cycle_days,consent_sms,consent_email,consent_sms_at,consent_email_at,consent_source";

/**
 * Clients CSV that re-imports losslessly through previewClientImport:
 * same header names the importer maps, every cell formula-guarded via
 * escapeCsvCell (the importer strips that guard back off). No tokens,
 * discount codes or internal ids ever leave in this file.
 */
export function buildClientsCsv(rows: ClientCsvRow[]): string {
  return [
    CLIENT_CSV_HEADER,
    ...rows.map((r) =>
      [
        r.name, r.phone, r.email, r.service, r.lastVisit, String(r.cycleDays),
        r.consentSms, r.consentEmail, r.consentSmsAt, r.consentEmailAt,
        r.consentSource,
      ].map(escapeCsvCell).join(","),
    ),
  ].join("\n");
}

export interface LeadCsvRow {
  name: string;
  channel: string;
  contact: string;
  service: string;
  priceText: string;
  openTimes: string;
  status: string;
  touches: number;
  askedDate: string;
  nextDueDate: string;
}

/** Leads CSV for the owner's records; every cell formula-guarded. */
export function buildLeadsCsv(rows: LeadCsvRow[]): string {
  return [
    "name,channel,contact,service,price,open_times,status,touches,asked_date,next_due_date",
    ...rows.map((r) =>
      [
        r.name, r.channel, r.contact, r.service, r.priceText, r.openTimes,
        r.status, String(r.touches), r.askedDate, r.nextDueDate,
      ].map(escapeCsvCell).join(","),
    ),
  ].join("\n");
}
