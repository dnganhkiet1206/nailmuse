"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import {
  SERVICE_TEMPLATES,
  applyChipSet,
  applyServiceTemplate,
  chipIsActive,
  hasServiceData,
  parseChipList,
  toggleChip,
  type ChipSet,
  type ServiceRow,
  type ServiceTemplate,
  type TemplateApplyMode,
} from "@/lib/profileTemplates";
import { CheckIcon, CloseIcon, PlusIcon } from "./icons";

const TEXT = {
  en: {
    templates: "Start from a menu template — one tap",
    sampleNote:
      "Sample prices only, for a typical US salon. Adjust every price to your own menu before saving — these are not your real prices yet.",
    servicesCount: (n: number) => `${n} services`,
    confirmTitle: (label: string) =>
      `You already have services entered. Use “${label}” how?`,
    replace: "Replace mine",
    addMissing: "Add missing only",
    cancel: "Cancel",
    serviceName: "Service",
    price: "Price",
    servicePlaceholder: "Gel Manicure",
    pricePlaceholder: "$45",
    remove: (name: string) => `Remove ${name || "service"}`,
    addRow: "Add a service",
    sets: "One-tap sets",
    chips: "Tap to add or remove",
    confirmSetTitle: (label: string) =>
      `You already have text entered. Use “${label}” how?`,
  },
  vi: {
    templates: "Bắt đầu từ mẫu menu — một chạm",
    sampleNote:
      "Giá mẫu tham khảo cho tiệm phổ biến ở Mỹ. Hãy chỉnh lại từng giá theo menu của tiệm trước khi lưu — đây chưa phải giá thật của tiệm bạn.",
    servicesCount: (n: number) => `${n} dịch vụ`,
    confirmTitle: (label: string) =>
      `Bạn đã có dịch vụ đã nhập. Dùng mẫu “${label}” thế nào?`,
    replace: "Thay thế của tôi",
    addMissing: "Chỉ thêm phần thiếu",
    cancel: "Huỷ",
    serviceName: "Dịch vụ",
    price: "Giá",
    servicePlaceholder: "Gel Manicure",
    pricePlaceholder: "$45",
    remove: (name: string) => `Xoá ${name || "dịch vụ"}`,
    addRow: "Thêm dịch vụ",
    sets: "Bộ mẫu một chạm",
    chips: "Bấm để thêm hoặc bỏ",
    confirmSetTitle: (label: string) =>
      `Bạn đã có nội dung đã nhập. Dùng bộ “${label}” thế nào?`,
  },
} as const;

function ConfirmApply({
  title,
  locale,
  onPick,
  onCancel,
}: {
  title: string;
  locale: Locale;
  onPick: (mode: TemplateApplyMode) => void;
  onCancel: () => void;
}) {
  const t = TEXT[locale === "vi" ? "vi" : "en"];
  return (
    <div
      role="alertdialog"
      aria-label={title}
      className="rounded-xl border border-gold/60 bg-sand/70 p-3.5"
    >
      <p className="text-sm font-semibold text-ink">{title}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          autoFocus
          onClick={() => onPick("add")}
          className="btn-primary min-h-11 px-4 text-sm"
        >
          {t.addMissing}
        </button>
        <button
          type="button"
          onClick={() => onPick("replace")}
          className="btn-secondary min-h-11 px-4 text-sm"
        >
          {t.replace}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="btn-ghost min-h-11 px-4 text-sm"
        >
          {t.cancel}
        </button>
      </div>
    </div>
  );
}

/**
 * Services & prices: one-tap menu templates (sample prices, clearly
 * labeled), then simple editable rows — add/remove in one tap, full
 * keyboard/touch support. Existing data is never overwritten without the
 * owner choosing replace vs add-missing.
 */
export function ServiceRowsEditor({
  rows,
  onChange,
  locale,
}: {
  rows: ServiceRow[];
  onChange: (rows: ServiceRow[]) => void;
  locale: Locale;
}) {
  const vi = locale === "vi";
  const t = TEXT[vi ? "vi" : "en"];
  const [pending, setPending] = useState<ServiceTemplate | null>(null);

  function chooseTemplate(template: ServiceTemplate) {
    if (!hasServiceData(rows)) {
      onChange(applyServiceTemplate(rows, template, "replace"));
      setPending(null);
      return;
    }
    setPending(template);
  }

  function updateRow(index: number, patch: Partial<ServiceRow>) {
    onChange(rows.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }

  function addRow() {
    const next = [...rows, { name: "", price: "" }];
    onChange(next);
  }

  return (
    <div className="space-y-4">
      <details open={!hasServiceData(rows)}>
        <summary className="min-h-11 cursor-pointer text-sm font-semibold">{t.templates}</summary>
        <div className="mt-2">
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
          {SERVICE_TEMPLATES.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => chooseTemplate(template)}
              className="min-h-11 rounded-xl border border-line bg-white px-3.5 py-3 text-left transition hover:border-rose focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose/50 active:scale-[0.98]"
            >
              <span className="block text-sm font-bold text-ink">
                {vi ? template.labelVi : template.labelEn}
              </span>
              <span className="mt-0.5 block text-xs text-muted">
                {vi ? template.hintVi : template.hintEn} ·{" "}
                {t.servicesCount(template.rows.length)}
              </span>
            </button>
          ))}
        </div>
        <p role="note" className="mt-2 text-xs font-medium text-muted">
          {t.sampleNote}
        </p>
        </div>
      </details>

      {pending && (
        <ConfirmApply
          title={t.confirmTitle(vi ? pending.labelVi : pending.labelEn)}
          locale={locale}
          onPick={(mode) => {
            onChange(applyServiceTemplate(rows, pending, mode));
            setPending(null);
          }}
          onCancel={() => setPending(null)}
        />
      )}

      <div className="space-y-2">
        {rows.map((row, index) => (
          <div key={index} className="flex items-center gap-2">
            <label className="sr-only" htmlFor={`service-name-${index}`}>
              {t.serviceName} {index + 1}
            </label>
            <select
              id={`service-name-${index}`}
              className="input min-h-11 min-w-0 flex-1"
              value={row.name}
              onChange={(e) => updateRow(index, { name: e.target.value })}
            >
              <option value="">{vi ? "Chọn dịch vụ" : "Choose service"}</option>
              {[...new Set([row.name, "Gel Manicure", "Gel Fill", "Gel-X Set", "Acrylic Set", "Dip Powder", "Spa Pedicure", "French Manicure", "Chrome Nails", "Nail Art", "Builder Gel", "Kids Manicure"].filter(Boolean))].map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
            <label className="sr-only" htmlFor={`service-price-${index}`}>
              {t.price} {index + 1}
            </label>
            <select
              id={`service-price-${index}`}
              className="input min-h-11 w-28 shrink-0 text-center"
              value={row.price}
              onChange={(e) => updateRow(index, { price: e.target.value })}
            >
              <option value="">{vi ? "Chọn giá" : "Price"}</option>
              {[...new Set([row.price, ...[25,30,35,40,45,50,55,60,65,70,75,80,90,100].map((n) => `$${n}`)].filter(Boolean))].map((price) => (
                <option key={price} value={price}>{price}</option>
              ))}
            </select>
            <button
              type="button"
              aria-label={t.remove(row.name)}
              onClick={() => onChange(rows.filter((_, i) => i !== index))}
              className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-line bg-white text-muted transition hover:border-rose hover:text-rose-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose/50 active:scale-[0.97]"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        ))}
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.addRow}>
          {["Gel Manicure", "Gel Fill", "Gel-X Set", "Acrylic Set", "Dip Powder", "Spa Pedicure", "French Manicure", "Nail Art"]
            .filter((name) => !rows.some((r) => r.name.toLowerCase() === name.toLowerCase()))
            .map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => onChange([...rows.filter((r) => r.name.trim() || r.price.trim()), { name, price: "" }])}
                className="chip min-h-11 px-4 text-sm font-semibold"
              >
                + {name}
              </button>
            ))}
          <button
            type="button"
            onClick={addRow}
            className="btn-secondary min-h-11 px-4 text-sm"
          >
            <PlusIcon className="h-4 w-4" />
            {t.addRow}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Specialty / target-client picker: one-tap sets + toggle chips over a
 * comma-list value. Manual text in the field below always survives —
 * sets ask replace vs add-missing when something is already entered.
 */
export function ChipSetPicker({
  value,
  onChange,
  locale,
  sets,
  chips,
  idPrefix,
}: {
  value: string;
  onChange: (next: string) => void;
  locale: Locale;
  sets: ChipSet[];
  chips: string[];
  idPrefix: string;
}) {
  const vi = locale === "vi";
  const t = TEXT[vi ? "vi" : "en"];
  const [pending, setPending] = useState<ChipSet | null>(null);
  const hasData = parseChipList(value).length > 0;

  function chooseSet(set: ChipSet) {
    if (!hasData) {
      onChange(applyChipSet(value, set, "replace"));
      setPending(null);
      return;
    }
    setPending(set);
  }

  return (
    <details open={!hasData} className="space-y-3">
      <summary className="min-h-11 cursor-pointer text-sm font-semibold">
        {vi ? "Mẫu chọn nhanh" : "Quick-pick templates"}
      </summary>
      <div>
        <p className="mb-1.5 text-xs font-semibold text-muted">{t.sets}</p>
        <div className="flex flex-wrap gap-2">
          {sets.map((set) => (
            <button
              key={set.id}
              type="button"
              onClick={() => chooseSet(set)}
              className="chip min-h-11 px-3.5 text-sm font-semibold"
            >
              {vi ? set.labelVi : set.labelEn}
            </button>
          ))}
        </div>
      </div>
      {pending && (
        <ConfirmApply
          title={t.confirmSetTitle(vi ? pending.labelVi : pending.labelEn)}
          locale={locale}
          onPick={(mode) => {
            onChange(applyChipSet(value, pending, mode));
            setPending(null);
          }}
          onCancel={() => setPending(null)}
        />
      )}
      <div>
        <p className="mb-1.5 text-xs font-semibold text-muted" id={`${idPrefix}-chips-label`}>
          {t.chips}
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby={`${idPrefix}-chips-label`}>
          {chips.map((chip) => {
            const active = chipIsActive(value, chip);
            return (
              <button
                key={chip}
                type="button"
                aria-pressed={active}
                onClick={() => onChange(toggleChip(value, chip))}
                className={`chip min-h-11 px-3.5 text-sm ${active ? "chip-active" : ""}`}
              >
                {active && <CheckIcon className="h-3.5 w-3.5" />}
                {chip}
              </button>
            );
          })}
        </div>
      </div>
    </details>
  );
}
