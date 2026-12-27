"use client";

import { useMemo, useState } from "react";
import ChoiceChips from "@/components/ChoiceChips";
import CopyButton from "@/components/CopyButton";
import { useLocale } from "./LocaleProvider";
import {
  CHECKOUT_SERVICES,
  buildCheckoutRebookScript,
  type CheckoutService,
} from "@/lib/checkoutRebook";

/**
 * Thẻ kịch bản chốt lịch tại ghế: một chạm chọn dịch vụ là có câu
 * tiếng Anh cho thợ/quầy nói nguyên văn + nghĩa tiếng Việt, ngày đến
 * kỳ tính theo chu kỳ dịch vụ. Giờ trống thật là chữ chủ tự gõ.
 */
export default function CheckoutRebookPanel() {
  const { locale } = useLocale();
  const vi = locale === "vi";
  const [service, setService] = useState<CheckoutService>("gel");
  const [techName, setTechName] = useState("");
  const [times, setTimes] = useState("");
  const script = useMemo(
    () => buildCheckoutRebookScript({ service, techName, times }),
    [service, techName, times],
  );

  return (
    <section
      id="checkout-rebook"
      aria-label={vi ? "Kịch bản chốt lịch tại ghế" : "Checkout rebook script"}
      className="card scroll-mt-24 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl font-semibold tracking-tight">
          {vi ? "Chốt lịch tại ghế" : "Book the next visit at the chair"}
        </h2>
        <p className="meta-line">
          {vi
            ? `Refresh quanh ${script.dueLabel} · câu nói sẵn cho thợ`
            : `Refresh around ${script.dueLabel} · ready-to-say lines for your techs`}
        </p>
      </div>

      <div
        className="mt-4 flex flex-wrap gap-2"
        role="group"
        aria-label={vi ? "Dịch vụ vừa làm" : "Service just done"}
      >
        {CHECKOUT_SERVICES.map((preset) => (
          <button
            key={preset.value}
            type="button"
            aria-pressed={service === preset.value}
            onClick={() => setService(preset.value)}
            className={`min-h-12 rounded-full border px-4 text-sm font-semibold transition active:scale-[0.97] ${
              service === preset.value
                ? "border-plum bg-plum text-white"
                : "border-line bg-white"
            }`}
          >
            {vi ? preset.labelVi : preset.labelEn}
          </button>
        ))}
      </div>

      <ol className="mt-4 space-y-3">
        {script.lines.map((line) => (
          <li key={line.key} className="rounded-2xl border border-line bg-white p-4">
            <p className="text-sm font-semibold">{vi ? line.labelVi : line.labelEn}</p>
            <p className="mt-1 leading-relaxed">“{line.say}”</p>
            {vi && <p className="meta-line mt-1">{line.glossVi}</p>}
          </li>
        ))}
      </ol>

      <details className="mt-4 rounded-2xl border border-line bg-white p-4">
        <summary className="cursor-pointer text-sm font-semibold">
          {vi ? "Thêm tên thợ + 2 giờ trống thật" : "Add tech name + two real open times"}
        </summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input
            className="input"
            placeholder={vi ? "Tên thợ (vd Emma)" : "Tech name (e.g. Emma)"}
            value={techName}
            maxLength={40}
            onChange={(e) => setTechName(e.target.value)}
            aria-label={vi ? "Tên thợ" : "Tech name"}
          />
          <ChoiceChips
            label={vi ? "Hai giờ trống thật" : "Two real open times"}
            value={times}
            onChange={setTimes}
            options={[
              { value: "", label: vi ? "Để khách reply chọn ngày" : "Let them reply with a day" },
              { value: `${script.dueLabel} 11am or ${script.altLabel} 2pm`, label: `${script.dueLabel} 11am or ${script.altLabel} 2pm` },
              { value: `${script.dueLabel} 10am or ${script.altLabel} 5pm`, label: `${script.dueLabel} 10am or ${script.altLabel} 5pm` },
            ]}
          />
        </div>
        <p className="meta-line mt-2">
          {vi
            ? "Chỉ chào giờ thật còn trống. Không cần giảm giá — lịch kế tiếp là chăm sóc, không phải chào bán."
            : "Only offer times that are really open. No discount needed — the next visit is care, not a sale."}
        </p>
      </details>

      <CopyButton
        text={script.cardText}
        label={vi ? "Copy thẻ cho quầy" : "Copy the card for the front desk"}
        className="btn-primary min-h-12 mt-4 w-full sm:w-auto"
      />
    </section>
  );
}
