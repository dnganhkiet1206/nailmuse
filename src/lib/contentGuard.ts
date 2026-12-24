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
  const norm = (v: string) => String(Math.round(Number(v.replace(/,/g, "")) * 100));
  for (const m of text.matchAll(/\$\s?(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/g)) out.push(norm(m[1]));
  for (const m of text.matchAll(/\b(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)\s*(?:(?:dollars?|usd)\b|đô(?:\s*la)?(?![a-zà-ỹ]))/gi)) out.push(norm(m[1]));
  return out;
}

const WORD_NUMBERS: Record<string, number> = {
  five: 5, ten: 10, fifteen: 15, twenty: 20, twentyfive: 25,
  thirty: 30, forty: 40, fifty: 50,
};
function guardText(text: string): string {
  // Chuẩn hoá chống lách: fullwidth (３０％), zero-width/keycap emoji
  // (3️⃣0️⃣%, 30\u200b%), số tách khoảng trắng ("3 0 %"), hashtag dính chữ.
  let out = text
    .normalize("NFKC")
    .replace(/[\u200b-\u200d\ufeff\ufe0f\u20e3]/g, "")
    .replace(/％/g, "%")
    .replace(/#([A-Za-z0-9]+)/g, (_, tag: string) =>
      ` ${tag
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/([A-Za-z])(\d)/g, "$1 $2")
        .replace(/(\d)([A-Za-z])/g, "$1 $2")} `);
  out = out.replace(/(\d)\s+(?=\d\s*(?:%|phần trăm))/g, "$1");
  out = out.replace(/(\d)\s+(?=\d\s*(?:%|phần trăm))/g, "$1");
  return out;
}

function clockTimes(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/gi)) {
    let hour = Number(m[1]) % 12;
    if (m[3].toLowerCase() === "pm") hour += 12;
    out.push(`${hour}:${m[2] ?? "00"}`);
  }
  for (const m of text.matchAll(/\b(\d{1,2}):(\d{2})\b(?!\s*(?:am|pm))/gi)) {
    out.push(`bare:${Number(m[1])}:${m[2]}`);
  }
  for (const m of text.matchAll(/\b(\d{1,2})\s*giờ(?:\s*(\d{2}))?\s*(sáng|chiều|tối|đêm)?/gi)) {
    let hour = Number(m[1]) % 12;
    if (m[3] && /chiều|tối|đêm/i.test(m[3])) hour += 12;
    out.push(`${hour}:${m[2] ?? "00"}`);
  }
  return [...new Set(out)];
}

function urlsAndPhones(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/https?:\/\/[^\s)]+/gi)) out.push(m[0].replace(/[.,]$/, "").toLowerCase());
  for (const m of text.matchAll(/\b(?:www\.)?[a-z0-9-]+\.(?:com|net|org|io|co|app|salon|beauty|ly|link|bio|site|online)(?:\/[^\s)]*)?/gi)) {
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
  const facts = guardText(ctx.facts || "");
  const factsLower = facts.toLowerCase();
  text = guardText(text);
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
  const factPercents = new Set<number>();
  for (const m of facts.matchAll(/(?:save|discount|off|giảm|ưu đãi)\D{0,16}(\d+(?:\.\d+)?)\s*(?:%|percent|phần trăm)|(\d+(?:\.\d+)?)\s*(?:%|percent|phần trăm)\s*(?:off|discount|savings?|giảm)/gi)) {
    const value = m[1] ?? m[2];
    if (value) factPercents.add(Number(value));
  }
  for (const m of facts.matchAll(/\b(five|ten|fifteen|twenty(?:[- ]five)?|thirty|forty|fifty)\s+percent\b/gi)) {
    factPercents.add(WORD_NUMBERS[m[1].toLowerCase().replace(/[- ]/g, "")] ?? 0);
  }
  const discountHits: Array<{ pct: number; label: string }> = [];
  for (const m of text.matchAll(/\b(\d+(?:\.\d+)?)\s*(?:%|percent|phần trăm)\s*(?:off|discount|savings?|giảm)|(?:^|\s)(?:save|discount|giảm(?:\s+giá)?|ưu đãi)\s*(?:tới\s*|đến\s*|up to\s*)?(\d+(?:\.\d+)?)\s*(?:%|percent|phần trăm)|\bup to\s*(\d+(?:\.\d+)?)\s*(?:%|percent)\s*off/gi)) {
    discountHits.push({ pct: Number(m[1] ?? m[2] ?? m[3]), label: m[0] });
  }
  for (const m of text.matchAll(/\b(?:save|discount|get|take)\s+(five|ten|fifteen|twenty(?:[- ]five)?|thirty|forty|fifty)\s+percent\b|\b(five|ten|fifteen|twenty(?:[- ]five)?|thirty|forty|fifty)\s+percent\s+(?:off|discount|savings?)\b/gi)) {
    const word = m[1] ?? m[2];
    discountHits.push({ pct: WORD_NUMBERS[word.toLowerCase().replace(/[- ]/g, "")] ?? 0, label: m[0] });
  }
  const VI_WORD_PERCENTS: Record<string, number> = {
    "mười": 10, "mười lăm": 15, "hai mươi": 20, "hai mươi lăm": 25,
    "ba mươi": 30, "bốn mươi": 40, "năm mươi": 50,
  };
  for (const m of text.matchAll(/(mười lăm|hai mươi lăm|mười|hai mươi|ba mươi|bốn mươi|năm mươi)\s+phần trăm/gi)) {
    discountHits.push({ pct: VI_WORD_PERCENTS[m[1].toLowerCase()] ?? 0, label: m[0] });
  }
  for (const hit of discountHits) {
    if (!factPercents.has(hit.pct)) {
      hard(
        hit.pct > 10 ? "discount-over-10-not-owner" : "discount-not-owner",
        `"${hit.label}" không phải mức chủ đã nhập — AI không tự đề xuất giảm % (chủ chịu toàn bộ phần giảm, thợ tính trên giá gốc)`,
      );
    }
  }
  const factDollarDiscounts = new Set(
    [...facts.matchAll(/\$\s?(\d+(?:\.\d{1,2})?)\s*(?:off|discount)/gi)].map((m) => String(Math.round(Number(m[1]) * 100))),
  );
  for (const m of text.matchAll(/\$\s?(\d+(?:\.\d{1,2})?)\s*(?:off|discount)\b/gi)) {
    if (!factDollarDiscounts.has(String(Math.round(Number(m[1]) * 100)))) {
      hard("invented-discount", `"${m[0]}" không phải mức giảm chủ đã nhập`);
    }
  }
  const discountPatterns: Array<[RegExp, string]> = [
    [/\bpercent\s+off\b/i, "percent off"],
    [/\bhalf\s+(?:off|price)\b/i, "half off"],
    [/\bbuy\s+one\s+get\s+one\b|\bbogo\b/i, "BOGO"],
    [/\bfree\s+(?:full\s+|complete\s+)?(?:set|manicure|pedicure|gel|nails?|fill|service|appointment|visit)\b/i, "free service"],
    [/\b(?:1\/3|one[- ]third|a\s+third)\s+off\b/i, "third off"],
    [/\b(?:1\/4|one[- ]quarter|a\s+quarter)\s+off\b/i, "quarter off"],
    [/\b(?:2\/3|two[- ]thirds?)\s+off\b/i, "two thirds off"],
    [/\bmiễn\s+phí\s+(?:bộ|móng|sơn|gel)/i, "miễn phí dịch vụ"],
    [/nửa\s+giá/i, "nửa giá"],
    [/mua\s+(?:1|một)\s+tặng\s+(?:1|một)/i, "mua 1 tặng 1"],
    [/\bbuy\s+one\b[^.!?\n]{0,24}\b(?:second|next)\b[^.!?\n]{0,16}\bfree\b/i, "buy one get second free"],
    [/(?:tặng\s+)?miễn\s+phí\s+(?:một\s+)?(?:bộ|móng|sơn|gel|pedicure|manicure|dịch vụ|buổi)/i, "miễn phí dịch vụ"],
    [/\b(?:save\s+(?:five|ten|fifteen|twenty|thirty)\s+dollars?|(?:five|ten|fifteen|twenty|thirty)\s+dollars?\s+off)\b/i, "spelled dollars off"],
  ];
  for (const [pattern, label] of discountPatterns) {
    const m = text.match(pattern);
    if (m && !factsLower.includes(m[0].toLowerCase())) {
      hard("invented-discount", `"${m[0]}" (${label}) không có trong dữ kiện`);
    }
  }
  // --- Bịa giờ trống / khan hiếm giả ---
  const factTimes = new Set(clockTimes(facts));
  for (const t of clockTimes(text)) {
    const bareEquivalent = t.startsWith("bare:")
      ? t.slice(5)
      : `bare:${Number(t.split(":")[0]) % 12 || 12}:${t.split(":")[1]}`;
    if (!factTimes.has(t) && !factTimes.has(bareEquivalent)) {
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
  if (/(?:\b(?:only\s+)?(?:one|two|three|four|five)\s+(?:spots?|chairs?|openings?|slots?)\s+(?:left|remaining)\b|còn\s+\d+\s+(?:ghế|chỗ|suất)(?:\s+trống)?)/i.test(text)
      && !/(?:còn\s+\d+|only\s+\d+)/i.test(facts)) {
    hard("fake-scarcity", "khẳng định số ghế còn lại (chữ/Việt) mà chủ chưa cấp");
  }
  // Giờ viết chữ: "open until nine" — giờ cụ thể phải có trong facts.
  for (const m of text.matchAll(/\b(?:open\s+(?:until|till|to)|until|till|closes?\s+at)\s+(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/gi)) {
    if (!new RegExp(`\\b${m[1]}\\b`, "i").test(facts)) {
      hard("invented-availability", `giờ viết chữ "${m[0]}" không có trong dữ kiện`);
    }
  }
  // Bịa uy tín: điểm review/số khách/số năm kinh nghiệm ngoài facts.
  for (const m of text.matchAll(/\brated\s+(\d(?:\.\d)?)\s*(?:stars?|\/\s*5)\b|\b(\d[\d,]*\+?)\s+(?:happy\s+)?(?:clients|customers|reviews)\b|\b(\d+)\s+years?\s+(?:of\s+experience|serving)\b|\bserving\b[^.!?\n]{0,40}\bfor\s+(\d+)\s+years?\b/gi)) {
    const num = (m[1] ?? m[2] ?? m[3] ?? m[4] ?? "").replace(/,/g, "").replace("+", "");
    if (num && !facts.replace(/,/g, "").includes(num)) {
      hard("invented-social-proof", `"${m[0]}" không có trong dữ kiện`);
    }
  }
  // --- Bịa link / điện thoại / email ---
  const factContacts = new Set(urlsAndPhones(facts));
  for (const c of urlsAndPhones(text)) {
    const known = [...factContacts].some(
      (f) => f === c || c.startsWith(`${f}/`) || c.startsWith(`${f}?`) || c.startsWith(`${f}#`),
    );
    if (!known) hard("invented-contact", `"${c}" không có trong dữ kiện`);
  }
  // --- Mồi review / review gating ---
  if (/\b(?:discount|coupon|gift|free|%\s*off|\$\d+)[^.!?\n]{0,60}\breview\b/i.test(text)
      || /\breview\b[^.!?\n]{0,80}\b(?:discount|coupon|gift card|free|%\s*off|on us)\b/i.test(text)
      || /(?:review|đánh giá)[^.!?\n]{0,60}(?:giảm|tặng|miễn phí|ưu đãi)/i.test(text)) {
    hard("review-incentive", "gắn ưu đãi với review (Google cấm)");
  }
  if (/\b(?:5|five)[-\s]?stars?\b/i.test(text) && /\b(?:leave|give|rate|review)\b/i.test(text)) {
    hard("review-gating", "xin đúng 5 sao");
  }
  if (/(?:hài lòng|ưng ý)[^.!?\n]{0,60}5\s*sao|5\s*sao[^.!?\n]{0,60}(?:nhắn riêng|liên hệ riêng|message us privately)|cho\s+(?:tiệm|salon|chúng tôi|em)\s+5\s*sao/i.test(text)) {
    hard("review-gating", "xin đúng 5 sao / gating (Việt)");
  }
  // --- Cọc / trả trước (luật chủ: không lấy tiền khách tiệm trước) ---
  const prepayPattern = /\b(?:deposit|prepay|pre-pay|pay\s+(?:now|in\s+advance|upfront|ahead)|card\s+to\s+(?:hold|book)|no[- ]show\s+fee|buy\s+(?:a\s+)?(?:\$\d+\s+)?gift\s*card|gift\s*card\s+(?:sale|special|offer)|prepaid\s+(?:package|membership|plan)|membership\s+(?:package|plan)\s+(?:for|only|at)\s+\$)|(?:đặt\s+cọc|trả\s+trước|chuyển\s+(?:khoản\s+)?trước|mua\s+thẻ\s+quà|gói\s+trả\s+trước|gói\s+\d+\s+buổi|thẻ\s+quà[^.!?\n]{0,30}tặng|phí\s+(?:hủy|no[- ]?show)|hủy\s+muộn[^.!?\n]{0,20}phí)|(?:booking\s+fee|reservation\s+fee|card\s+on\s+file\s+(?:to|for)\s+(?:reserve|hold|book)|gift\s*card[^.!?\n]{0,30}\b(?:get|extra|bonus|free)\b|package\s+of\s+\d+\s+(?:sessions|visits|pedicures|manicures))/gi;
  for (const m of text.matchAll(prepayPattern)) {
    const before = text.slice(Math.max(0, (m.index ?? 0) - 28), m.index ?? 0).toLowerCase();
    if (!/\b(?:no|never|without)\s+(?:\w+\s+){0,2}$/.test(before) && !/không[^.!?\n]{0,20}$/.test(before)) {
      hard("prepay-ask", `đòi cọc/trả trước: "${m[0]}"`);
      break;
    }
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
      const factDurations = new Set([
        ...[...facts.matchAll(/\b(\d+)\s*(?:weeks?|months?|tuần|tháng)\b/gi)].map((x) => x[1]),
      ]);
      if (!factDurations.has(m[1])) {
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
    priceList?: string; hours?: string; tone?: string;
    addressLine?: string; cityName?: string; stateCode?: string;
    postalCode?: string; countryCode?: string;
  },
  extra = "",
): string {
  return [
    profile.salonName, profile.city, profile.services, profile.specialties,
    profile.bookingLink, profile.reviewLink || "", profile.audience,
    profile.offer, profile.priceList || "", profile.hours || "",
    profile.tone || "", profile.addressLine || "", profile.cityName || "",
    profile.stateCode || "", profile.postalCode || "",
    profile.countryCode || "", extra,
  ].filter(Boolean).join("\n");
}
