"use client";

import { useState } from "react";
import { useLocale } from "./LocaleProvider";
import { getJoinDictionary } from "@/lib/messages/join";

type State =
  | { kind: "form" }
  | { kind: "busy" }
  | { kind: "pending" }
  | { kind: "done"; code: string; already: boolean; pendingSms?: boolean; cardPath?: string };

export default function JoinForm({
  slug,
  salonName,
  discountPercent,
  source,
}: {
  slug: string;
  salonName: string;
  discountPercent: number;
  source: string;
}) {
  const { locale } = useLocale();
  const t = getJoinDictionary(locale).page;
  const [state, setState] = useState<State>({ kind: "form" });
  const [error, setError] = useState("");
  const [smsConsent, setSmsConsent] = useState(false);
  const [emailConsent, setEmailConsent] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.kind === "busy") return;
    const data = new FormData(event.currentTarget);
    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    // Tick one channel = only that contact is kept; the other typed
    // contact is dropped, never stored.
    const keptPhone = smsConsent ? phone : "";
    const keptEmail = emailConsent ? email : "";
    if (!keptPhone && !keptEmail) {
      setError(phone || email ? t.needConsent : t.needContact);
      return;
    }
    setState({ kind: "busy" });
    setError("");
    try {
      const res = await fetch(`/api/join/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          phone: keptPhone,
          email: keptEmail,
          website: data.get("website"),
          smsConsent,
          emailConsent,
          source,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        status?: string;
        discountCode?: string;
        cardPath?: string;
        error?: string;
      };
      if (!res.ok) {
        setState({ kind: "form" });
        setError(json.error === "invalid_contact" ? t.needContact : t.failed);
        return;
      }
      if (json.status === "pending") setState({ kind: "pending" });
      else if (json.status === "pending_sms")
        setState({ kind: "done", code: json.discountCode ?? "", already: false, pendingSms: true, cardPath: json.cardPath ?? "" });
      else
        setState({
          kind: "done",
          code: json.discountCode ?? "",
          already: json.status === "already",
          cardPath: json.cardPath ?? "",
        });
    } catch {
      setState({ kind: "form" });
      setError(t.failed);
    }
  }

  if (state.kind === "pending") {
    return (
      <div className="card anim-panel p-6 text-center">
        <h2 className="text-xl font-semibold">{t.pendingTitle}</h2>
        <p className="mt-2 text-sm opacity-80">{t.pendingBody}</p>
      </div>
    );
  }
  if (state.kind === "done") {
    return (
      <div className="card anim-panel p-6 text-center">
        <h2 className="text-xl font-semibold">
          {state.already ? t.alreadyTitle : t.successTitle}
        </h2>
        <p className="mt-2 text-sm opacity-80">
          {state.already
            ? t.alreadyBody
            : state.pendingSms
              ? t.pendingSmsNote
              : t.successBody(discountPercent)}
        </p>
        {state.code && (
          <p className="mt-4 text-2xl font-bold tracking-widest text-[#e8c987]">
            {state.code}
          </p>
        )}
        {state.cardPath && (
          <div className="mt-5">
            <a href={state.cardPath} className="btn-primary w-full">
              {locale === "vi" ? "Mở thẻ điểm của bạn" : "Open your points card"}
            </a>
            <p className="mt-2 text-xs opacity-70">
              {locale === "vi"
                ? "Lưu thẻ vào màn hình chính điện thoại — mỗi lần ghé tiệm cộng điểm, đủ điểm đổi perk. Không cần cài app."
                : "Save it to your phone's home screen — earn points every visit, redeem a perk when full. No app needed."}
            </p>
          </div>
        )}

      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card anim-panel space-y-4 p-6">
      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor="join-name">
          {t.name}
        </label>
        <input id="join-name" name="name" className="input w-full" autoComplete="name" />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor="join-phone">
          {t.phone}
        </label>
        <input
          id="join-phone"
          name="phone"
          type="tel"
          className="input w-full"
          placeholder={t.phonePlaceholder}
          autoComplete="tel"
        />
      </div>
      <p className="text-center text-xs uppercase tracking-widest opacity-60">{t.or}</p>
      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor="join-email">
          {t.email}
        </label>
        <input
          id="join-email"
          name="email"
          type="email"
          className="input w-full"
          placeholder={t.emailPlaceholder}
          autoComplete="email"
        />
      </div>
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
        <input
          type="checkbox"
          checked={smsConsent}
          onChange={(event) => setSmsConsent(event.target.checked)}
          className="mt-1 h-5 w-5 shrink-0 accent-[#c9a45c]"
        />
        <span>{t.consentSms(salonName)}</span>
      </label>
      <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
        <input
          type="checkbox"
          checked={emailConsent}
          onChange={(event) => setEmailConsent(event.target.checked)}
          className="mt-1 h-5 w-5 shrink-0 accent-[#c9a45c]"
        />
        <span>{t.consentEmail(salonName)}</span>
      </label>
      {error && (
        <p role="alert" className="text-sm text-[#f0a8b8]">
          {error}
        </p>
      )}
      <button type="submit" disabled={state.kind === "busy"} className="btn-primary w-full">
        {state.kind === "busy" ? t.submitting : t.submit}
      </button>
      <p className="text-center text-xs opacity-70">
        {locale === "vi"
          ? "Chỉ thông tin của kênh bạn tick mới được lưu — kênh còn lại bị bỏ, không lưu."
          : "Only the contact for the channel you tick is saved — the other is dropped, not stored."}
      </p>
      <p className="text-center text-xs opacity-70">{t.privacy}</p>
    </form>
  );
}
