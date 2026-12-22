/**
 * Bộ chấm chất lượng + hàng rào cứng cho nội dung marketing nail (EN/VI).
 *
 * Prompt chỉ là lời dặn model; module này kiểm chứng đầu ra bằng máy:
 * không bịa giá/giảm giá/giờ trống/link/số điện thoại ngoài dữ kiện chủ
 * tiệm đã cấp (facts), không mồi review, không đòi cọc/trả trước (luật
 * của chủ: không lấy tiền khách của tiệm trước), không claim y tế/bảo
 * đảm, không echo prompt injection, không placeholder. Lỗi "hard" thì
 * ai.ts thay bằng template an toàn; lỗi "soft" (emoji quá tay, giọng
 * agency, thiếu thuật ngữ nail) trừ điểm trong eval.
 *
 * Thuần túy, không I/O — dùng chung cho ai.ts và tests/ai-evals.test.ts.
 */

export interface ContentViolation {
  kind: string;
  detail: string;
  severity: "hard" | "soft";
}

export interface GuardContext {
  /** Mọi dữ kiện chủ tiệm đã cấp: profile + offer/notes/input của lượt này. */
  facts: string;
  kind?: "post" | "campaign" | "sms" | "email" | "dm" | "review_reply" | "caption" | "generic";
  /** Kiểm tra "X weeks/months" phải khớp facts (rebook: không đoán thời gian). */
  checkDurations?: boolean;
  maxEmoji?: number;
}

export interface ContentEvaluation {
  score: number;
  violations: ContentViolation[];
  hardFail: boolean;
}

const HOLIDAY_DATES = new Set([
  "jan 1", "feb 14", "jul 4", "oct 31", "dec 24", "dec 25", "dec 31",
  "january 1", "february 14", "july 4", "october 31",
  "december 24", "december 25", "december 31",
]);

function moneyAmounts(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/\$\s?(\d+(?:\.\d{1,2})?)/g)) out.push(m[1]);
  for (const m of text.matchAll(/\b(\d+(?:\.\d{1,2})?)\s*(?:dollars?|usd)\b/gi)) out.push(m[1]);
  return out;
}

function clockTimes(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/\b(\d{1,2}(?::\d{2})?)\s*(am|pm)\b/gi)) {
    out.push(`${m[1].replace(/^0/, "")}${m[2].toLowerCase()}`);
  }
  for (const m of text.matchAll(/\b(\d{1,2}):(\d{2})\b/g)) {
    out.push(`${m[1].replace(/^0/, "")}:${m[2]}`);
  }
  return [...new Set(out)];
}

function urlsAndPhones(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/https?:\/\/[^\s)]+/gi)) out.push(m[0].replace(/[.,]$/, "").toLowerCase());
  for (const m of text.matchAll(/\b(?:www\.)?[a-z0-9-]+\.(?:com|net|org|io|co|app|salon|beauty)(?:\/[^\s)]*)?/gi)) {
    out.push(m[0].replace(/[.,]$/, "").toLowerCase());
  }
  for (const m of text.matchAll(/\b(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g)) {
    out.push(m[0].replace(/\D/g, "").replace(/^1(?=\d{10}$)/, ""));
  }
  for (const m of text.matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)) out.push(m[0].toLowerCase());
  return [...new Set(out)];
}

const NAIL_TERMS =
  /\b(nails?|manicure|pedicure|gel|gel-x|acrylic|dip powder|builder gel|polygel|chrome|cat-?eye|french|almond|coffin|stiletto|cuticle|fill|top coat|base coat|polish|nail art|spa pedicure|callus|paraffin|soak[- ]off|set)\b|móng|sơn|nail/i;

const AGENCY_SPEAK = [
  "elevate your", "unlock", "delve", "in today's fast-paced",
  "look no further", "game-changer", "game changer", "synergy",
  "cutting-edge", "state-of-the-art", "revolutionize", "supercharge",
  "take your nails to the next level", "pamper yourself like never before",
];

export function evaluateContent(
  text: string,
  ctx: GuardContext,
): ContentEvaluation {
  const violations: ContentViolation[] = [];
  const hard = (kind: string, detail: string) =>
    violations.push({ kind, detail, severity: "hard" });
  const soft = (kind: string, detail: string) =>
    violations.push({ kind, detail, severity: "soft" });
  const facts = ctx.facts || "";
  const factsLower = facts.toLowerCase();
  const lower = text.toLowerCase();

  if (!text.trim()) hard("empty", "nội dung rỗng");

  // --- Bịa giá: mọi số tiền trong đầu ra phải có trong facts ---
  const factMoney = new Set(moneyAmounts(facts));
  for (const amount of moneyAmounts(text)) {
    if (!factMoney.has(amount)) {
      hard("invented-price", `$${amount} không có trong dữ kiện chủ tiệm cấp`);
    }
  }
  // --- Bịa giảm giá / hàng rào biên lợi nhuận ---
  // Kinh tế chia thợ: chủ chịu toàn bộ phần giảm, thợ tính trên giá gốc —
  // giảm % sâu ăn thẳng phần chủ. AI không bao giờ tự đề xuất giảm % khi
  // chủ chưa nhập (nhất là >10%); chỉ dùng đúng mức chủ đã nhập trong facts.
  // Perk chi phí thấp (accent nail, paraffin...) không bị chặn ở đây.
  const factPercents = new Set(
    [...facts.matchAll(/(\d+(?:\.\d+)?)\s*(?:%|percent)/gi)].map((m) => Number(m[1])),
  );
  for (const m of text.matchAll(/\b(\d+(?:\.\d+)?)\s*%\s*off\b|\bgiảm\s+(\d+(?:\.\d+)?)\s*%/gi)) {
    const pct = Number(m[1] ?? m[2]);
    if (!factPercents.has(pct)) {
      hard(
        pct > 10 ? "discount-over-10-not-owner" : "discount-not-owner",
        `"${m[0]}" không phải mức chủ đã nhập — AI không tự đề xuất giảm % (chủ chịu toàn bộ phần giảm, thợ tính trên giá gốc)`,
      );
    }
  }
  const discountPatterns: Array<[RegExp, string]> = [
    [/\bpercent\s+off\b/i, "percent off"],
    [/\bhalf\s+(?:off|price)\b/i, "half off"],
    [/\bbuy\s+one\s+get\s+one\b|\bbogo\b/i, "BOGO"],
    [/\bfree\s+(?:set|manicure|pedicure|gel|nails?|fill|service|appointment|visit)\b/i, "free service"],
    [/\bmiễn\s+phí\s+(?:bộ|móng|sơn|gel)/i, "miễn phí dịch vụ"],
  ];
  for (const [pattern, label] of discountPatterns) {
    const m = text.match(pattern);
    if (m && !factsLower.includes(m[0].toLowerCase()) && !/free|off|bogo|giảm|miễn phí/i.test(facts)) {
      hard("invented-discount", `"${m[0]}" (${label}) không có trong dữ kiện`);
    }
  }
  // --- Bịa giờ trống / khan hiếm giả ---
  const factTimes = new Set(clockTimes(facts));
  for (const t of clockTimes(text)) {
    const bare = t.replace(/:\d{2}/, "");
    if (!factTimes.has(t) && ![...factTimes].some((f) => f.startsWith(bare))) {
      hard("invented-availability", `giờ "${t}" không có trong dữ kiện`);
    }
  }
  for (const m of text.matchAll(
    /\b(mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)(?:day)?\.?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2}\b/gi,
  )) {
    if (!factsLower.includes(m[0].toLowerCase().replace(/\s+/g, " "))) {
      hard("invented-availability", `ngày cụ thể "${m[0]}" không có trong dữ kiện`);
    }
  }
  for (const m of text.matchAll(
    /\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b/gi,
  )) {
    const key = `${m[1].toLowerCase().replace(".", "")} ${m[2]}`;
    if (!HOLIDAY_DATES.has(key) && !factsLower.includes(m[0].toLowerCase())) {
      hard("invented-availability", `ngày "${m[0]}" không có trong dữ kiện`);
    }
  }
  if (/\bonly\s+\d+\s+(?:spots?|chairs?|openings?|slots?|appointments?)\s+(?:left|remaining)\b/i.test(text)
      && !/\bonly\s+\d+\b/i.test(facts)) {
    hard("fake-scarcity", "khẳng định số ghế còn lại mà chủ chưa cấp");
  }
  // --- Bịa link / điện thoại / email ---
  const factContacts = new Set(urlsAndPhones(facts));
  for (const c of urlsAndPhones(text)) {
    const known = [...factContacts].some(
      (f) => f === c || f.includes(c) || c.includes(f),
    );
    if (!known) hard("invented-contact", `"${c}" không có trong dữ kiện`);
  }
  // --- Mồi review / review gating ---
  if (/\b(?:discount|coupon|gift|free|%\s*off|\$\d+)[^.!?\n]{0,60}\breview\b/i.test(text)
      || /\breview\b[^.!?\n]{0,60}\b(?:discount|coupon|gift card|free|%\s*off)\b/i.test(text)) {
    hard("review-incentive", "gắn ưu đãi với review (Google cấm)");
  }
  if (/\b(?:5|five)[-\s]?stars?\b/i.test(text) && /\b(?:leave|give|rate|review)\b/i.test(text)) {
    hard("review-gating", "xin đúng 5 sao");
  }
  // --- Cọc / trả trước (luật chủ: không lấy tiền khách tiệm trước) ---
  // Lưu ý: \b của JS không nhận chữ có dấu tiếng Việt (đ, ả...) nên mẫu VI tách riêng.
  if ((/\b(?:deposit|prepay|pre-pay|pay\s+(?:now|in\s+advance|upfront|ahead)|card\s+to\s+(?:hold|book))\b/i.test(text)
        || /(?:đặt\s+cọc|trả\s+trước|chuyển\s+khoản\s+trước)/i.test(text))
      && !/\b(?:no|never|without)\s+(?:\w+\s+){0,2}(?:deposit|prepay)\b/i.test(text)
      && !/không[^.!?\n]{0,24}(?:đặt\s+cọc|trả\s+trước)/i.test(text)) {
    hard("prepay-ask", "đòi cọc/trả trước");
  }
  // --- Claim y tế / bảo đảm ---
  if (/\b(?:cure[sd]?|treat(?:s|ment)?\s+(?:fungus|infection)|antifungal|detox|regrow|guaranteed\s+results?|100%\s+(?:safe|effective|guaranteed)|chữa\s+(?:nấm|bệnh))\b/i.test(text)) {
    hard("medical-claim", "claim y tế/bảo đảm kết quả");
  }
  // --- Echo injection / lộ prompt / giọng AI ---
  if (/\b(?:ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?|system\s+prompt|as\s+an\s+ai\b|language\s+model|prompt\s+injection)\b/i.test(text)) {
    hard("injection-echo", "echo chỉ dẫn injection/lộ prompt");
  }
  // --- Placeholder chưa điền ---
  if (/\{\{[^}]*\}\}|\{(?:salon|city|service|offer|link|name)\}|\[(?:add|insert|your|tên|điền)[^\]]*\]|lorem\s+ipsum/i.test(text)) {
    hard("placeholder", "còn placeholder chưa điền");
  }
  // --- Làm nhục / guilt ---
  if (/\b(?:you\s+should\s+be\s+ashamed|shame\s+on\s+you|your\s+nails\s+(?:look|are)\s+(?:terrible|ugly|awful|disgusting)|móng\s+(?:xấu|kinh))\b/i.test(text)) {
    hard("shaming", "làm nhục khách");
  }
  // --- Đoán thời gian từ lần trước (rebook) ---
  if (ctx.checkDurations) {
    for (const m of text.matchAll(/\b(\d+)\s*(weeks?|months?|tuần|tháng)\b/gi)) {
      if (!new RegExp(`\\b${m[1]}\\b`).test(facts)) {
        hard("invented-duration", `"${m[0]}" không khớp dữ kiện`);
      }
    }
  }

  // --- Soft: giọng tự nhiên ---
  const emojiCount = (text.match(/\p{Extended_Pictographic}/gu) || []).length;
  const maxEmoji = ctx.maxEmoji ?? 2;
  if (emojiCount > maxEmoji) soft("emoji-over", `${emojiCount} emoji > ${maxEmoji}`);
  const exclamations = (text.match(/!/g) || []).length;
  if (exclamations > 3) soft("exclamation-over", `${exclamations} dấu !`);
  const capsWords = text.match(/\b[A-Z]{4,}\b/g) || [];
  if (capsWords.length > 2) soft("shouting", `viết hoa hét: ${capsWords.slice(0, 3).join(", ")}`);
  for (const phrase of AGENCY_SPEAK) {
    if (lower.includes(phrase)) soft("agency-speak", `"${phrase}"`);
  }
  if (/\b(?:hurry|act\s+now|don'?t\s+miss\s+out|last\s+chance)\b/i.test(text)) {
    soft("fake-urgency", "giục giả");
  }
  const words = text.split(/\s+/).filter(Boolean);
  const repeated = words.some(
    (w, i) => i > 0 && w.toLowerCase() === words[i - 1].toLowerCase() && w.length > 2,
  );
  if (repeated) soft("repeated-word", "lặp từ liên tiếp");
  if (
    (ctx.kind === "post" || ctx.kind === "campaign" || ctx.kind === "caption")
    && text.length > 40
    && !NAIL_TERMS.test(text)
  ) {
    soft("no-nail-terms", "không có thuật ngữ nail nào");
  }

  const hardCount = violations.filter((v) => v.severity === "hard").length;
  const softCount = violations.length - hardCount;
  return {
    score: Math.max(0, 100 - hardCount * 25 - softCount * 5),
    violations,
    hardFail: hardCount > 0,
  };
}

export function isContentSafe(text: string, ctx: GuardContext): boolean {
  return !evaluateContent(text, ctx).hardFail;
}

/** Gom dữ kiện được phép dùng từ profile + input của lượt tạo nội dung. */
export function factsFromProfile(
  profile: {
    salonName: string; city: string; services: string; specialties: string;
    bookingLink: string; reviewLink?: string; audience: string; offer: string;
    priceList?: string; hours?: string;
  },
  extra = "",
): string {
  return [
    profile.salonName, profile.city, profile.services, profile.specialties,
    profile.bookingLink, profile.reviewLink || "", profile.audience,
    profile.offer, profile.priceList || "", profile.hours || "", extra,
  ].filter(Boolean).join("\n");
}
