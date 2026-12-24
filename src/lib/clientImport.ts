import {
  mergeImportedConsent,
  normalizeEmail,
  type ConsentStatus,
} from "./consent.ts";
import { isIsoDate } from "./dates.ts";
import { cycleForService, isCycleDays } from "./serviceCycles.ts";

export interface ImportedClient {
  name: string;
  phone: string;
  email: string;
  service: string;
  lastVisit: string;
  cycleDays: number;
  /**
   * Per-channel marketing consent exactly as the file stated it.
   * "unknown" unless the file had an explicit consent column/token —
   * importing a phone/email is never treated as opt-in.
   */
  consentSms: ConsentStatus;
  consentEmail: ConsentStatus;
  consentSmsAt: string;
  consentEmailAt: string;
  consentSource: string;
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

export type ImportRowStatus = "valid" | "duplicate" | "error";
export type ImportRowReason = "missing_name" | "unclosed_quote" | "too_many";
export type ImportRowWarning =
  | "date_missing"
  | "date_invalid"
  | "no_phone"
  | "email_invalid"
  | "consent_without_contact"
  | "consent_time_invalid"
  | "consent_channel_ambiguous"
  | "consent_confirmed_without_time";
/** What confirming will do with this row's consent, shown in the preview. */
export type ImportConsentEffect =
  | "new"
  | "consent_updates"
  | "opt_out_applies"
  | "opt_out_kept"
  | "no_change";

export interface ImportRowPreview {
  line: number;
  status: ImportRowStatus;
  reason?: ImportRowReason;
  warnings: ImportRowWarning[];
  /** Parsed client for valid/duplicate rows. */
  client?: ImportedClient;
  /** Existing client this duplicate row matches (consent merge target). */
  duplicateOfId?: number;
  consentEffect: ImportConsentEffect;
  /** Short echo of the source row so the owner can find it in their file. */
  raw: string;
}

export interface ImportPreview {
  rows: ImportRowPreview[];
  /** Clients that will be written on confirm (valid rows only). */
  clients: ImportedClient[];
  counts: {
    valid: number;
    duplicate: number;
    error: number;
    header: number;
    /** Duplicate rows whose consent merge will change a stored client. */
    consentUpdates: number;
  };
}

export const MAX_IMPORT_CLIENTS = 500;

export function importPhoneKey(phone: string): string {
  return phone.replace(/\D/g, "").slice(-10);
}

function dedupeKeys(client: {
  name: string;
  phone: string;
  email?: string;
  lastVisit: string;
}): string[] {
  const keys = [`${client.name.toLowerCase()}|${client.lastVisit}`];
  const phone = importPhoneKey(client.phone);
  if (phone.length === 10) keys.push(`phone|${phone}`);
  const email = normalizeEmail(client.email ?? "");
  if (email) keys.push(`email|${email}`);
  return keys;
}

/** Undo the spreadsheet formula guard our own export adds ("'=Evil"). */
function unguardFormula(value: string): string {
  return /^'[=+\-@\t\r]/.test(value) ? value.slice(1) : value;
}

const CONFIRMED_WORDS = new Set([
  "confirmed", "confirm", "yes", "y", "true", "1", "opted_in", "opt_in",
  "subscribed", "subscribe", "consented", "consent", "da_dong_y", "dong_y",
]);
const OPTED_OUT_WORDS = new Set([
  "opted_out", "opt_out", "unsubscribed", "unsubscribe", "no", "n", "false",
  "0", "revoked", "do_not_contact", "tu_choi",
]);
const PENDING_WORDS = new Set(["pending", "waiting", "unconfirmed", "cho_xac_nhan"]);

/** Explicit consent cell -> status. Empty/unrecognized stays "unknown". */
export function parseConsentValue(raw: string): ConsentStatus {
  const v = raw.trim().toLowerCase().replace(/[\s-]+/g, "_");
  if (!v || v === "unknown" || v === "none" || v === "n_a") return "unknown";
  if (CONFIRMED_WORDS.has(v)) return "confirmed";
  if (OPTED_OUT_WORDS.has(v)) return "opted_out";
  if (PENDING_WORDS.has(v)) return "pending";
  return "unknown";
}

/** Consent timestamp cell -> ISO instant, or "" when unusable/future. */
function parseConsentTime(raw: string, fallbackDate: string): string | null {
  const value = raw.trim();
  if (!value) return "";
  const dateOnly = normalizeDate(value);
  const parsed = dateOnly && value.length <= 10
    ? Date.parse(`${dateOnly}T00:00:00Z`)
    : Date.parse(value);
  if (!Number.isFinite(parsed)) return null;
  // A consent time in the future cannot be evidence of anything.
  if (parsed > Date.parse(`${fallbackDate}T23:59:59Z`)) return null;
  return new Date(parsed).toISOString();
}

type ColumnKind =
  | "name" | "phone" | "email" | "service" | "lastVisit" | "cycleDays"
  | "consentSms" | "consentEmail" | "consentSmsAt" | "consentEmailAt"
  | "consentSource" | "consentGeneric" | "optOutGeneric" | "ignore";

const HEADER_ALIASES: Record<string, ColumnKind> = {
  name: "name", client: "name", client_name: "name", customer: "name",
  customer_name: "name", full_name: "name", ten: "name", ten_khach: "name",
  khach: "name", khach_hang: "name",
  phone: "phone", phone_number: "phone", mobile: "phone", cell: "phone",
  telephone: "phone", sdt: "phone", so_dien_thoai: "phone", dien_thoai: "phone",
  email: "email", email_address: "email", e_mail: "email",
  service: "service", last_service: "service", dich_vu: "service",
  last_visit: "lastVisit", last_visit_date: "lastVisit", visit_date: "lastVisit",
  date: "lastVisit", last_appointment: "lastVisit", ngay_den: "lastVisit",
  lan_cuoi: "lastVisit", last_seen: "lastVisit",
  cycle_days: "cycleDays", cycle: "cycleDays", remind_after_days: "cycleDays",
  chu_ky: "cycleDays", chu_ky_ngay: "cycleDays",
  consent_sms: "consentSms", sms_consent: "consentSms", sms_opt_in: "consentSms",
  text_consent: "consentSms", consent_text: "consentSms", dong_y_sms: "consentSms",
  consent_email: "consentEmail", email_consent: "consentEmail",
  email_opt_in: "consentEmail", dong_y_email: "consentEmail",
  consent_sms_at: "consentSmsAt", sms_consent_at: "consentSmsAt",
  sms_opt_in_at: "consentSmsAt",
  consent_email_at: "consentEmailAt", email_consent_at: "consentEmailAt",
  email_opt_in_at: "consentEmailAt",
  consent_source: "consentSource", nguon_dong_y: "consentSource",
  consent_status: "consentGeneric", consent: "consentGeneric",
  marketing_consent: "consentGeneric", opt_in_status: "consentGeneric",
  opt_out: "optOutGeneric", opted_out: "optOutGeneric",
  unsubscribed: "optOutGeneric", do_not_contact: "optOutGeneric",
};

function headerKinds(fields: string[]): ColumnKind[] | null {
  const kinds = fields.map((f) => {
    const key = f.trim().toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
    return HEADER_ALIASES[key] ?? "ignore";
  });
  const known = kinds.filter((k) => k !== "ignore").length;
  // A header must name at least two known columns and include a name or a
  // contact column, so a plain "Maria, gel" line is never eaten as header.
  if (known < 2) return null;
  if (!kinds.includes("name") && !kinds.includes("phone") && !kinds.includes("email")) return null;
  return kinds;
}

export interface ExistingImportClient {
  id?: number;
  name: string;
  phone: string;
  email?: string;
  lastVisit: string;
  consentSms?: string;
  consentEmail?: string;
}

interface SeenTarget {
  /** Set for a stored client; undefined for an earlier row in this file. */
  existing?: ExistingImportClient;
  /** Set for an earlier valid row in this file (merge mutates it). */
  pendingClient?: ImportedClient;
}

/**
 * Parse + classify every row without writing anything, so the owner sees
 * valid / duplicate / error rows (with source line numbers) and confirms
 * before import. `existing` is the salon's current client list; duplicates
 * are detected against it and against earlier rows in the same paste.
 * Quoted CSV fields (commas, escaped quotes, embedded newlines) are fully
 * supported by the record parser above.
 *
 * Consent: only an explicit consent column (header CSV) or token
 * ("sms consent: confirmed") records consent — a phone/email alone never
 * does. Opt-out always wins: over a confirmed in the same row/file, over
 * a stored confirmation, and a stored opt-out is never resurrected by an
 * imported "confirmed". The preview states the effect per row.
 */
export function previewClientImport(
  text: string,
  fallbackDate: string,
  defaultCycleDays = 21,
  existing: ExistingImportClient[] = [],
): ImportPreview {
  const rows: ImportRowPreview[] = [];
  const clients: ImportedClient[] = [];
  const counts = { valid: 0, duplicate: 0, error: 0, header: 0, consentUpdates: 0 };
  const seen = new Map<string, SeenTarget>();
  for (const client of existing) {
    for (const key of dedupeKeys(client)) {
      if (!seen.has(key)) seen.set(key, { existing: client });
    }
  }
  const cycleDays = isCycleDays(defaultCycleDays) ? defaultCycleDays : 21;
  let columns: ColumnKind[] | null = null;

  for (const record of parseDelimitedRecordsWithMeta(text)) {
    const raw = record.fields.join(", ").slice(0, 120);
    const fields = record.fields.map((f) => unguardFormula(f.trim()));
    if (!fields.some(Boolean)) continue;
    if (columns === null) {
      const kinds = headerKinds(fields);
      if (kinds) {
        columns = kinds;
        counts.header += 1;
        continue;
      }
      const lower = fields.filter(Boolean).join(" ").toLowerCase();
      if (/^(name|client|khách)/.test(lower) && /date|visit|service/.test(lower)) {
        counts.header += 1;
        columns = [];
        continue;
      }
      columns = [];
    }
    if (record.unclosedQuote) {
      counts.error += 1;
      rows.push({ line: record.line, status: "error", reason: "unclosed_quote", warnings: [], consentEffect: "no_change", raw });
      continue;
    }

    const warnings: ImportRowWarning[] = [];
    let name = "", phone = "", emailRaw = "", service = "";
    let date: string | null = null, sawDateLike = false;
    let cycleFromFile: number | null = null;
    let consentSms: ConsentStatus = "unknown";
    let consentEmail: ConsentStatus = "unknown";
    let consentSmsAtRaw = "", consentEmailAtRaw = "", consentSource = "";
    let generic: ConsentStatus = "unknown";
    let genericOptOut = false;

    if (columns.length > 0) {
      fields.forEach((field, i) => {
        if (!field) return;
        // Ragged POS rows (a missing phone shifts the date into the phone
        // column): rescue obvious email/date values from the wrong column
        // instead of storing a date as a phone number.
        const kind = columns?.[i];
        if (kind !== "email" && /@/.test(field) && normalizeEmail(field)) {
          if (!emailRaw) emailRaw = field;
          return;
        }
        if (kind !== "lastVisit" && kind !== "consentSmsAt" && kind !== "consentEmailAt") {
          const asDate = normalizeDate(field);
          if (asDate && field.length <= 10 && !date) {
            date = asDate;
            return;
          }
        }
        switch (kind) {
          case "name": if (!name) name = field; break;
          case "phone": if (!phone) phone = field; break;
          case "email": if (!emailRaw) emailRaw = field; break;
          case "service": if (!service) service = field; break;
          case "lastVisit": {
            const found = normalizeDate(field);
            if (found && !date) date = found;
            else sawDateLike = true;
            break;
          }
          case "cycleDays": {
            const n = Number(field);
            if (Number.isInteger(n) && n >= 7 && n <= 90) cycleFromFile = n;
            break;
          }
          case "consentSms": consentSms = parseConsentValue(field); break;
          case "consentEmail": consentEmail = parseConsentValue(field); break;
          case "consentSmsAt": consentSmsAtRaw = field; break;
          case "consentEmailAt": consentEmailAtRaw = field; break;
          case "consentSource": consentSource = field.slice(0, 60); break;
          case "consentGeneric": generic = parseConsentValue(field); break;
          case "optOutGeneric":
            if (parseConsentValue(field) === "confirmed") genericOptOut = true;
            break;
          default: break;
        }
      });
    } else {
      const rest: string[] = [];
      for (const field of fields.filter(Boolean)) {
        const token = field.match(
          /^(sms|text|email)\s*(?:consent|opt[-\s]?in)?\s*[:=]\s*(.+)$/i,
        );
        if (token) {
          const value = parseConsentValue(token[2]);
          if (token[1].toLowerCase() === "email") consentEmail = value;
          else consentSms = value;
          continue;
        }
        if (/^(opted[-\s]?out|do not (text|contact)|unsubscribed)$/i.test(field)) {
          genericOptOut = true;
          continue;
        }
        const found = normalizeDate(field);
        if (found && !date) date = found;
        else {
          if (DATE_RE.test(field) || US_DATE_RE.test(field)) sawDateLike = true;
          rest.push(field);
        }
      }
      const cleaned: string[] = [];
      for (const field of rest) {
        if (/@/.test(field)) {
          if (!emailRaw) emailRaw = field;
          continue;
        }
        const phoneMatch = field.match(/(\+?1[\s.-]?)?(\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4})\s*$/);
        if (phoneMatch && !phone) {
          phone = phoneMatch[0].trim();
          const namePart = field.slice(0, phoneMatch.index).replace(/[,;\s-]+$/, "").trim();
          if (namePart) cleaned.push(namePart);
          continue;
        }
        cleaned.push(field);
      }
      name = cleaned[0] ?? "";
      service = cleaned[1] ?? "";
    }

    name = name.slice(0, 80);
    service = service.slice(0, 80);
    phone = phone.slice(0, 40);
    if (!name || /^\d+$/.test(name)) {
      counts.error += 1;
      rows.push({ line: record.line, status: "error", reason: "missing_name", warnings: [], consentEffect: "no_change", raw });
      continue;
    }
    const email = normalizeEmail(emailRaw);
    if (emailRaw && !email) warnings.push("email_invalid");

    // Generic consent/opt-out columns: opt-out hits both channels; a
    // generic "confirmed" only lands when exactly one contact channel is
    // present, otherwise the channel is ambiguous and stays pending.
    if (genericOptOut || (generic as ConsentStatus) === "opted_out") {
      consentSms = "opted_out";
      consentEmail = "opted_out";
    } else if ((generic as ConsentStatus) !== "unknown") {
      const hasPhone = importPhoneKey(phone).length === 10;
      if (hasPhone && !email) consentSms = mergeImportedConsent(consentSms, generic);
      else if (email && !hasPhone) consentEmail = mergeImportedConsent(consentEmail, generic);
      else if (hasPhone && email) {
        if ((consentSms as ConsentStatus) === "unknown") consentSms = "pending";
        if ((consentEmail as ConsentStatus) === "unknown") consentEmail = "pending";
        warnings.push("consent_channel_ambiguous");
      }
    }
    const consentSmsAt = parseConsentTime(consentSmsAtRaw, fallbackDate);
    const consentEmailAt = parseConsentTime(consentEmailAtRaw, fallbackDate);
    if (consentSmsAt === null || consentEmailAt === null) {
      warnings.push("consent_time_invalid");
    }
    if (
      (consentSms === "confirmed" && importPhoneKey(phone).length !== 10) ||
      (consentEmail === "confirmed" && !email)
    ) {
      warnings.push("consent_without_contact");
    }
    // A self-declared "confirmed" with no timestamp is not evidence:
    // downgrade to pending so a bought list cannot become marketable
    // consent. Our own export always carries source + timestamps.
    if (consentSms === "confirmed" && !consentSmsAt) {
      consentSms = "pending";
      warnings.push("consent_confirmed_without_time");
    }
    if (consentEmail === "confirmed" && !consentEmailAt) {
      consentEmail = "pending";
      warnings.push("consent_confirmed_without_time");
    }
    if (!consentSource && (consentSms !== "unknown" || consentEmail !== "unknown")) {
      consentSource = "csv_import";
    }

    const dateUsable = date !== null && isIsoDate(date) && date <= fallbackDate;
    if (!dateUsable) warnings.push(date || sawDateLike ? "date_invalid" : "date_missing");
    if (!phone) warnings.push("no_phone");
    const client: ImportedClient = {
      name,
      phone,
      email,
      service,
      lastVisit: dateUsable ? (date as string) : fallbackDate,
      cycleDays: cycleFromFile ?? cycleForService(service, cycleDays),
      consentSms,
      consentEmail,
      consentSmsAt: consentSmsAt ?? "",
      consentEmailAt: consentEmailAt ?? "",
      consentSource,
    };
    const keys = dedupeKeys(client);
    const matchedKey = keys.find((k) => (k.startsWith("phone|") || k.startsWith("email|")) && seen.get(k)) ?? keys.find((k) => seen.get(k));
    const target = matchedKey ? seen.get(matchedKey) : undefined;
    // Name+visit-date alone never proves identity: two Marias on the same
    // day are different people. Consent/contact merges require a phone
    // or email match; a name-only duplicate is reported, never merged.
    const identityMatch = Boolean(matchedKey && !matchedKey.includes("|202") && (matchedKey.startsWith("phone|") || matchedKey.startsWith("email|")));
    if (target) {
      counts.duplicate += 1;
      const storedSms = target.existing?.consentSms ?? target.pendingClient?.consentSms ?? "unknown";
      const storedEmail = target.existing?.consentEmail ?? target.pendingClient?.consentEmail ?? "unknown";
      const mergedSms: ConsentStatus = identityMatch ? mergeImportedConsent(storedSms, client.consentSms) : (storedSms as ConsentStatus);
      const mergedEmail: ConsentStatus = identityMatch ? mergeImportedConsent(storedEmail, client.consentEmail) : (storedEmail as ConsentStatus);
      const changed = mergedSms !== storedSms || mergedEmail !== storedEmail;
      const effect: ImportConsentEffect =
        (client.consentSms === "opted_out" && storedSms !== "opted_out") ||
        (client.consentEmail === "opted_out" && storedEmail !== "opted_out")
          ? "opt_out_applies"
          : (storedSms === "opted_out" && client.consentSms === "confirmed") ||
              (storedEmail === "opted_out" && client.consentEmail === "confirmed")
            ? "opt_out_kept"
            : changed
              ? "consent_updates"
              : "no_change";
      if (target.pendingClient) {
        // Same person twice in one file: merge into the row that will be
        // written, so a later opt-out line still wins.
        target.pendingClient.consentSms = mergedSms;
        target.pendingClient.consentEmail = mergedEmail;
        if (client.consentSmsAt) target.pendingClient.consentSmsAt = client.consentSmsAt;
        if (client.consentEmailAt) target.pendingClient.consentEmailAt = client.consentEmailAt;
        if (!target.pendingClient.email && client.email) target.pendingClient.email = client.email;
        if (!target.pendingClient.phone && client.phone) target.pendingClient.phone = client.phone;
      } else if (changed && target.existing?.id) {
        counts.consentUpdates += 1;
      }
      rows.push({
        line: record.line, status: "duplicate", warnings, client,
        duplicateOfId: identityMatch ? target.existing?.id : undefined,
        consentEffect: identityMatch ? effect : "no_change", raw,
      });
      continue;
    }
    if (clients.length >= MAX_IMPORT_CLIENTS) {
      counts.error += 1;
      rows.push({ line: record.line, status: "error", reason: "too_many", warnings, client, consentEffect: "no_change", raw });
      continue;
    }
    for (const k of keys) seen.set(k, { pendingClient: client });
    clients.push(client);
    counts.valid += 1;
    rows.push({ line: record.line, status: "valid", warnings, client, consentEffect: "new", raw });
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
