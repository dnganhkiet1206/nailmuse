"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import {
  US_STATES,
  type AddressSuggestion,
  type SalonAddress,
} from "@/lib/address";
import type { Locale } from "@/lib/i18n";
import { CheckIcon, LoaderIcon } from "./icons";

export interface AddressValue extends SalonAddress {
  suggestionId?: string;
}

interface IssuedSuggestion extends AddressSuggestion {
  suggestionId: string;
}

type SearchStatus = "idle" | "loading" | "none" | "unavailable" | "rate";

const TEXT = {
  en: {
    searchLabel: "Find your salon address",
    searchPlaceholder: "Street, city, state or ZIP — e.g. 1200 Congress Ave, Austin",
    searchHelp: "Start typing and pick the real address. You can fix every field by hand.",
    searching: "Searching real addresses…",
    noResults: "No matching US address found. Check the spelling or type it below.",
    unavailable: "Address search is unavailable right now. Type the address below — nothing is lost.",
    rate: "Too many searches in a row. Wait a moment, or type the address below.",
    street: "Street address",
    streetPlaceholder: "1200 Congress Ave, Suite 100",
    city: "City",
    cityPlaceholder: "Austin",
    state: "State",
    statePlaceholder: "Pick state",
    zip: "ZIP code",
    zipPlaceholder: "78701",
    fromOsm: "Picked from OpenStreetMap — please check it before saving.",
    manual: "Entered by hand — Polisha does not mark hand-typed addresses as verified.",
    attribution: "Address data © OpenStreetMap contributors",
  },
  vi: {
    searchLabel: "Tìm địa chỉ thật của tiệm",
    searchPlaceholder: "Đường, thành phố, bang hoặc ZIP — VD: 1200 Congress Ave, Austin",
    searchHelp: "Gõ vài chữ rồi chọn địa chỉ thật. Mọi ô bên dưới đều sửa tay được.",
    searching: "Đang tìm địa chỉ thật…",
    noResults: "Không thấy địa chỉ Mỹ nào khớp. Kiểm tra chính tả hoặc nhập tay bên dưới.",
    unavailable: "Tìm địa chỉ tạm thời không khả dụng. Nhập tay bên dưới — không mất gì cả.",
    rate: "Tìm quá nhiều lần liên tiếp. Chờ một chút, hoặc nhập tay bên dưới.",
    street: "Địa chỉ đường",
    streetPlaceholder: "1200 Congress Ave, Suite 100",
    city: "Thành phố",
    cityPlaceholder: "Austin",
    state: "Bang",
    statePlaceholder: "Chọn bang",
    zip: "Mã ZIP",
    zipPlaceholder: "78701",
    fromOsm: "Đã chọn từ OpenStreetMap — kiểm tra lại trước khi lưu.",
    manual: "Nhập tay — Polisha không đánh dấu địa chỉ nhập tay là đã xác minh.",
    attribution: "Dữ liệu địa chỉ © OpenStreetMap contributors",
  },
} as const;

/**
 * Smart US address search (Photon/OpenStreetMap via our authenticated
 * proxy): 300 ms debounce, in-flight requests aborted, full listbox
 * keyboard support, 44px touch targets, and manual fields that always
 * stay editable. Editing a picked suggestion downgrades the source to
 * "manual" and clears the pin — never fake-verified.
 */
export default function AddressSearch({
  value,
  onChange,
  locale,
  compact = false,
  idPrefix,
}: {
  value: AddressValue;
  onChange: (next: AddressValue) => void;
  locale: Locale;
  compact?: boolean;
  idPrefix?: string;
}) {
  const t = TEXT[locale === "vi" ? "vi" : "en"];
  const reactId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const prefix = idPrefix ?? `addr-${reactId}`;
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<IssuedSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const abortRef = useRef<AbortController | null>(null);
  const suppressRef = useRef(false);
  const listboxId = `${prefix}-listbox`;

  useEffect(() => {
    if (suppressRef.current) {
      suppressRef.current = false;
      return;
    }
    const q = query.trim();
    if (q.length < 3) return;
    const timer = window.setTimeout(() => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setStatus("loading");
      setOpen(true);
      fetch(`/api/address-search?q=${encodeURIComponent(q)}`, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      })
        .then(async (res) => {
          if (controller.signal.aborted) return;
          if (res.status === 429) {
            setResults([]);
            setStatus("rate");
            setOpen(true);
            return;
          }
          if (!res.ok) {
            setResults([]);
            setStatus("unavailable");
            setOpen(true);
            return;
          }
          const data = (await res.json().catch(() => null)) as {
            results?: IssuedSuggestion[];
          } | null;
          if (controller.signal.aborted) return;
          const found = Array.isArray(data?.results) ? data.results : [];
          setResults(found);
          setActive(found.length ? 0 : -1);
          setStatus(found.length ? "idle" : "none");
          setOpen(true);
        })
        .catch(() => {
          if (controller.signal.aborted) return;
          setResults([]);
          setStatus("unavailable");
          setOpen(true);
        });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => () => abortRef.current?.abort(), []);

  function pick(suggestion: IssuedSuggestion) {
    suppressRef.current = true;
    setQuery(
      [suggestion.label, suggestion.detail].filter(Boolean).join(", "),
    );
    setOpen(false);
    setStatus("idle");
    onChange({
      addressLine: suggestion.addressLine,
      cityName: suggestion.cityName,
      stateCode: suggestion.stateCode,
      postalCode: suggestion.postalCode,
      countryCode: "US",
      latitude: suggestion.latitude,
      longitude: suggestion.longitude,
      addressSource: "osm",
      suggestionId: suggestion.suggestionId,
    });
  }

  function editField(patch: Partial<SalonAddress>) {
    const next: AddressValue = { ...value, ...patch };
    const hasAny = Boolean(
      next.addressLine.trim() || next.cityName.trim() ||
      next.stateCode || next.postalCode.trim(),
    );
    // Any hand edit after picking a suggestion: source becomes manual and
    // the OSM pin is dropped so a stale coordinate never follows new text.
    onChange({
      ...next,
      countryCode: hasAny ? "US" : "",
      latitude: null,
      longitude: null,
      addressSource: hasAny ? "manual" : "",
      suggestionId: undefined,
    });
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!results.length) return;
      event.preventDefault();
      setOpen(true);
      setActive((current) => {
        const delta = event.key === "ArrowDown" ? 1 : -1;
        const next = current + delta;
        return next < 0 ? results.length - 1 : next % results.length;
      });
    } else if (event.key === "Enter") {
      if (open && active >= 0 && results[active]) {
        event.preventDefault();
        pick(results[active]);
      }
    } else if (event.key === "Escape") {
      setOpen(false);
    } else if (event.key === "Home" && open && results.length) {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End" && open && results.length) {
      event.preventDefault();
      setActive(results.length - 1);
    }
  }

  const statusText =
    status === "loading" ? t.searching
    : status === "none" ? t.noResults
    : status === "unavailable" ? t.unavailable
    : status === "rate" ? t.rate
    : "";

  return (
    <div className="space-y-3">
      <div className="relative">
        <label htmlFor={`${prefix}-search`} className="label">
          {t.searchLabel}
        </label>
        <input
          id={`${prefix}-search`}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={
            open && active >= 0 ? `${prefix}-option-${active}` : undefined
          }
          aria-autocomplete="list"
          autoComplete="street-address"
          className="input min-h-11"
          maxLength={120}
          placeholder={t.searchPlaceholder}
          value={query}
          onChange={(e) => {
            const next = e.target.value;
            setQuery(next);
            if (next.trim().length < 3) {
              abortRef.current?.abort();
              setResults([]);
              setOpen(false);
              setStatus("idle");
            }
          }}
          onFocus={() => {
            if (results.length || statusText) setOpen(true);
          }}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          onKeyDown={onKeyDown}
        />
        {!compact && <p className="mt-1.5 text-xs text-muted">{t.searchHelp}</p>}
        {open && (results.length > 0 || statusText) && (
          <div className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-xl border border-line bg-white shadow-[0_18px_44px_-18px_rgba(0,0,0,0.55)]">
            {statusText && (
              <p
                role="status"
                className="flex min-h-11 items-center gap-2 px-3.5 py-2.5 text-sm text-muted"
              >
                {status === "loading" && (
                  <LoaderIcon className="h-4 w-4 shrink-0 animate-spin" />
                )}
                {statusText}
              </p>
            )}
            {results.length > 0 && (
              <ul id={listboxId} role="listbox" aria-label={t.searchLabel} className="max-h-80 overflow-y-auto">
                {results.map((result, index) => (
                  <li
                    key={result.suggestionId}
                    id={`${prefix}-option-${index}`}
                    role="option"
                    aria-selected={index === active}
                    className={`flex min-h-11 cursor-pointer flex-col justify-center px-3.5 py-2.5 ${
                      index === active ? "bg-sand" : ""
                    }`}
                    onMouseEnter={() => setActive(index)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      pick(result);
                    }}
                  >
                    <span className="text-sm font-semibold text-ink">{result.label}</span>
                    {result.detail && (
                      <span className="text-xs text-muted">{result.detail}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <p className="border-t border-line px-3.5 py-2 text-[11px] text-muted">
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                {t.attribution}
              </a>{" "}
              (ODbL)
            </p>
          </div>
        )}
      </div>

      <details>
        <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold">
          {value.addressLine || value.cityName
            ? [value.addressLine, value.cityName, value.stateCode, value.postalCode].filter(Boolean).join(", ")
            : locale === "vi" ? "Nhập tay / sửa địa chỉ" : "Type or fix address by hand"}
        </summary>
      <div className={`mt-3 grid gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-[1fr_1fr]"}`}>
        <div className={compact ? "sm:col-span-2" : "sm:col-span-2"}>
          <label htmlFor={`${prefix}-street`} className="label">{t.street}</label>
          <input
            id={`${prefix}-street`}
            type="text"
            autoComplete="address-line1"
            className="input min-h-11"
            maxLength={160}
            placeholder={t.streetPlaceholder}
            value={value.addressLine}
            onChange={(e) => editField({ addressLine: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor={`${prefix}-city`} className="label">{t.city}</label>
          <input
            id={`${prefix}-city`}
            type="text"
            autoComplete="address-level2"
            className="input min-h-11"
            maxLength={80}
            placeholder={t.cityPlaceholder}
            value={value.cityName}
            onChange={(e) => editField({ cityName: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-[1fr_1fr] gap-3">
          <div>
            <label htmlFor={`${prefix}-state`} className="label">{t.state}</label>
            <select
              id={`${prefix}-state`}
              autoComplete="address-level1"
              className="input min-h-11"
              value={value.stateCode}
              onChange={(e) => editField({ stateCode: e.target.value })}
            >
              <option value="">{t.statePlaceholder}</option>
              {US_STATES.map(([code, name]) => (
                <option key={code} value={code}>
                  {code} — {name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${prefix}-zip`} className="label">{t.zip}</label>
            <input
              id={`${prefix}-zip`}
              type="text"
              autoComplete="postal-code"
              inputMode="numeric"
              className="input min-h-11"
              maxLength={10}
              placeholder={t.zipPlaceholder}
              value={value.postalCode}
              onChange={(e) => editField({ postalCode: e.target.value })}
            />
          </div>
        </div>
      </div>
      </details>

      {value.addressSource && (
        <p role="status" className="flex items-start gap-1.5 text-xs text-muted">
          {value.addressSource === "osm" && (
            <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-dark" />
          )}
          <span>
            {value.addressSource === "osm" ? t.fromOsm : t.manual}{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
            >
              {t.attribution}
            </a>
          </span>
        </p>
      )}
    </div>
  );
}
