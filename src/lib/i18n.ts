// Locale foundation for the landing page and the app UI. English is the
// source of truth; every Vietnamese dictionary must match its English
// shape (enforced by the dictionary types and tests). Many US nail salons
// are Vietnamese-owned, so the landing can be read via ?lang=vi and the
// app via the EN/VI switch (persisted in a cookie). Example posts in the
// landing sample-output section intentionally stay English: they show
// what a salon would publish to its US clients — AI drafts always stay
// English for the salon's American customers.

export const LOCALES = ["en", "vi"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
/** Remembers the salon owner's explicit EN/VI choice across visits. */
export const LOCALE_COOKIE = "polisha_locale";

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "vi";
}

/** Picks a supported locale from an explicit choice or Accept-Language. */
export function negotiateLocale(
  explicit?: string | null,
  acceptLanguage?: string | null,
): Locale {
  if (isLocale(explicit)) return explicit;
  if (acceptLanguage) {
    for (const part of acceptLanguage.split(",")) {
      const tag = part.split(";")[0].trim().toLowerCase();
      if (tag === "vi" || tag.startsWith("vi-")) return "vi";
      if (tag === "en" || tag.startsWith("en-")) return "en";
    }
  }
  return DEFAULT_LOCALE;
}

/** Request precedence: explicit ?lang=, then saved cookie, then browser. */
export function resolveLocale(input: {
  explicit?: string | null;
  cookie?: string | null;
  acceptLanguage?: string | null;
}): Locale {
  if (isLocale(input.explicit)) return input.explicit;
  if (isLocale(input.cookie)) return input.cookie;
  return negotiateLocale(null, input.acceptLanguage);
}

const en = {
  meta: {
    title: "Polisha AI — AI Marketing Assistant for Nail Salons",
    description:
      "Polisha AI fills empty chairs for US nail salons: a week of posts, same-day promos, rebook reminders and Google review requests in seconds. English & Vietnamese interface, works alongside your booking software.",
  },
  nav: {
    skipToContent: "Skip to content",
    features: "Features",
    how: "How it works",
    pricing: "Pricing",
    openApp: "Open app",
    logIn: "Log in",
    startFree: "Start free",
  },
  hero: {
    eyebrow: "For US nail salons",
    titleLead: "Fill empty chairs.",
    titleAccent: "Bring clients back",
    body: "While you do nails, Polisha posts for your salon, reminds regulars to rebook, and asks happy clients for Google reviews — so clients book you, not the salon down the street.",
    cta: "Start free",
    demo: "Try the live demo",
    bullets: [
      "7 free generations (calendar, campaign, reply, photo caption or booster) every month",
      "English & Vietnamese interface",
      "Setup in 2 minutes",
    ],
    cardMeta: "This week at",
    cardPill: "Posted for you",
    heroAlt: "An elegant nail salon with plum and gold accents",
  },
  strip: {
    pill: "No software switch needed",
    body: "Keep your booking software. Polisha just fills your chairs.",
  },
  features: {
    eyebrow: "Chairs filled, regulars back, reviews up",
    title: "Marketing that pays for itself",
    body: "An empty chair today is money gone today.",
    items: [
      {
        title: "Promos for slow days",
        body: "A friendly SMS, email, or Instagram DM for quiet Tuesdays — written in your voice, ready to send to clients who opted in.",
      },
      {
        title: "Win back lapsed clients",
        body: "Send a gentle “we miss you” nudge to clients who haven’t been in for a while — no awkward hard sell.",
      },
      {
        title: "Ask for Google reviews, nicely",
        body: "Short, warm review-request messages you can send happy clients after their appointment.",
      },
      {
        title: "Bring regulars back before they drift",
        body: "Polisha tracks who is due for a fill and writes the reminder for you — batch-prepare up to 10, copy, send. Reminders never count against your plan limit.",
      },
      {
        title: "A week of posts in one sitting",
        body: "Captions, hashtags, photo ideas and posting times — written around your services, prices and style.",
      },
      {
        title: "Photo in, caption out",
        body: "Upload a photo of a finished set and get a ready-to-post caption with hashtags. Cancelled slot? One tap writes the post, text and story to fill it today.",
      },
    ],
  },
  how: {
    eyebrow: "How it works",
    title: "From empty chair to booked chair",
    steps: [
      {
        title: "Tell us about your salon",
        body: "Your services, specialties, city, booking link and the offer you want to promote. Takes two minutes.",
      },
      {
        title: "Pick a goal",
        body: "More bookings, filling slow days, growing on social, winning clients back, or a holiday push.",
      },
      {
        title: "Approve by email — it posts for you",
        body: "Connect Facebook, Instagram or Google only if you agree. We email you before each post; nothing publishes without your approval unless you turn on auto-posting.",
      },
    ],
  },
  sample: {
    eyebrow: "Sample output",
    title: "What lands in your library",
    pill: "From the demo workspace",
    imageAlt: "A fresh rose manicure at an elegant nail salon",
  },
  pricing: {
    eyebrow: "Simple pricing",
    title: "Cheaper than one missed appointment",
    body: "Start free. One filled chair pays for the month.",
    popular: "Best for filling chairs weekly",
    perMonth: "/ month",
    startFree: "Start free",
    upgradeAnytime: (name: string) => `Start free, upgrade to ${name} anytime`,
    footnote:
      "Every account starts free — no card required. Paid plans start with a 14-day free trial (once per account and email), bill monthly or yearly (2 months free) through Stripe, and can be cancelled anytime from Settings; access continues until the end of the paid period. If you cancel and subscribe again later, billing starts immediately — there is no second trial. One use is one generation: a content calendar (1–14 posts), a campaign, a review reply, a photo caption or a booster kit. Rebook reminders never count against your limit.",
    plans: {
      free: {
        blurb: "Try Polisha AI with a few weeks of content on us.",
        features: [
          "7 generations a month (calendar, campaign, reply, photo caption, booster)",
          "All content types + saved library, copy-and-post anywhere",
          "Join page with QR + client consent, loyalty points card",
          "Rebook reminders & fill-my-chair rescue (copy-and-send)",
          "Up to 100 clients",
        ],
      },
      starter: {
        blurb: "For a salon filling chairs every week.",
        features: [
          "30 generations a month — a fresh week of posts, plus campaigns",
          "Everything in Free",
          "Direct publishing to 1 channel (Facebook, Instagram or Google) with your approval",
          "Auto-weekly drafts queued for your approval",
          "Tracking links + money report (see what filled chairs)",
          "Client import (CSV) and up to 1,000 clients",
        ],
      },
      pro: {
        blurb: "For busy salons keeping every chair booked.",
        features: [
          "200 generations a month for daily posting",
          "Everything in Starter",
          "Direct publishing to all 3 channels (Facebook + Instagram + Google)",
          "Auto-approve automation you set once (still cancellable)",
          "Up to 10,000 clients",
        ],
      },
    } as Record<string, { blurb: string; features: string[] }>,
  },
  faq: {
    eyebrow: "Questions",
    title: "Good to know",
    items: [
      {
        q: "Do I need to know anything about marketing?",
        a: "No. If you can tell us your salon name and what services you offer, Polisha AI does the rest. Every caption is written to sound like a real salon owner — not an agency.",
      },
      {
        q: "Do I need to switch my booking software?",
        a: "No. Keep GlossGenius, Fresha, Vagaro, Booksy, StyleSeat, Square or whatever you already use. Polisha AI doesn’t replace your booking system — it just writes the captions, promos and client messages you copy into it.",
      },
      {
        q: "Is this generic AI content or made for nail salons?",
        a: "Made for nail salons. Prompts, examples, hashtags and campaigns are built around manicures, pedicures, gel, Gel-X, nail art, slow weekdays, and the way US nail salons actually get booked.",
      },
      {
        q: "Can I edit the captions?",
        a: "Yes — everything is a draft for you to tweak. Copy what you love, ignore what you don’t, and mark posts as used once they’re live.",
      },
      {
        q: "Does it post to Instagram or Facebook automatically?",
        a: "Only with your permission. Connect Facebook, Instagram or Google and Polisha can post for you: by default we email you before each post and only publish after you approve. You can also allow auto-posting without asking, and disconnect anytime. TikTok is copy-and-post for now.",
      },
      {
        q: "How does the 14-day free trial work?",
        a: "Paid plans start with 14 free days, once per account and email. You get the full plan right away, and you can cancel anytime before the trial ends — no charge if you cancel in time. If you subscribe again later, billing starts immediately with no second trial. The free plan stays free with 7 generations a month.",
      },
      {
        q: "I run my salon in Vietnamese. Can I use Polisha in Vietnamese?",
        a: "Yes. The whole interface switches between English and Vietnamese with one tap, while captions and client messages stay in natural English your US clients expect.",
      },
      {
        q: "What happens to my data?",
        a: "Your salon profile and saved content stay in your account. You can export your profile, saved content and client list as a JSON file or delete your account and data at any time from Settings.",
      },
    ],
  },
  finalCta: {
    title: "Your competitors post daily. Do you?",
    body: "Clients you don’t remind will book somewhere else. Start free today.",
    cta: "Create your free account",
    demo: "Explore the demo",
  },
  footer: {
    privacy: "Privacy",
    terms: "Terms",
    note: "Made for nail salons in the US. Demo salons and examples are fictional.",
  },
};

export type LandingDictionary = typeof en;

const vi: LandingDictionary = {
  meta: {
    title: "Polisha AI — Trợ lý AI marketing cho tiệm nail",
    description:
      "Polisha AI lấp ghế trống cho tiệm nail ở Mỹ: một tuần bài đăng, khuyến mãi trong ngày, nhắc khách quay lại và xin đánh giá Google trong vài giây. Giao diện tiếng Việt & tiếng Anh, dùng chung phần mềm đặt lịch hiện có.",
  },
  nav: {
    skipToContent: "Bỏ qua tới nội dung",
    features: "Tính năng",
    how: "Cách dùng",
    pricing: "Bảng giá",
    openApp: "Mở ứng dụng",
    logIn: "Đăng nhập",
    startFree: "Dùng thử miễn phí",
  },
  hero: {
    eyebrow: "Cho tiệm nail ở Mỹ",
    titleLead: "Lấp ghế trống.",
    titleAccent: "Kéo khách cũ quay lại",
    body: "Bạn cứ làm nail, Polisha đăng bài cho tiệm, nhắc khách quen đặt lại và xin đánh giá Google — để khách đặt lịch tiệm bạn, không phải tiệm đối diện.",
    cta: "Dùng thử miễn phí",
    demo: "Xem bản demo",
    bullets: [
      "7 lượt tạo (lịch, chiến dịch, trả lời review, caption ảnh hoặc booster) miễn phí mỗi tháng",
      "Giao diện tiếng Việt & tiếng Anh",
      "Thiết lập trong 2 phút",
    ],
    cardMeta: "Tuần này tại",
    cardPill: "Đã đăng giúp bạn",
    heroAlt: "Một tiệm nail sang trọng với tông mận và vàng",
  },
  strip: {
    pill: "Không cần đổi phần mềm đặt lịch",
    body: "Giữ nguyên phần mềm đặt lịch. Polisha chỉ lo lấp ghế cho bạn.",
  },
  features: {
    eyebrow: "Lấp ghế, khách cũ quay lại, thêm đánh giá",
    title: "Marketing tự trả tiền cho chính nó",
    body: "Ghế trống hôm nay là tiền mất hôm nay.",
    items: [
      {
        title: "Khuyến mãi cho ngày vắng khách",
        body: "Tin SMS, email hoặc DM Instagram thân thiện cho những ngày thứ Ba vắng — viết đúng giọng của bạn, sẵn sàng gửi cho khách đã đồng ý nhận tin.",
      },
      {
        title: "Kéo khách cũ quay lại",
        body: "Gửi một lời nhắc nhẹ nhàng “tiệm nhớ bạn” tới khách lâu chưa ghé — không chèo kéo gượng gạo.",
      },
      {
        title: "Xin đánh giá Google thật khéo",
        body: "Tin nhắn ngắn, ấm áp để gửi cho khách hài lòng sau buổi hẹn, mời họ để lại đánh giá.",
      },
      {
        title: "Kéo khách quen lại trước khi họ đi tiệm khác",
        body: "Polisha theo dõi ai đến hạn làm lại móng và viết sẵn tin nhắn nhắc — chuẩn bị một loạt tới 10 khách, sao chép, gửi. Tin nhắn nhắc không tính vào hạn mức gói.",
      },
      {
        title: "Một tuần bài đăng trong một lần ngồi",
        body: "Caption, hashtag, ý tưởng hình ảnh và giờ đăng — viết theo dịch vụ, giá và phong cách của tiệm bạn.",
      },
      {
        title: "Ảnh vào, caption ra",
        body: "Tải ảnh bộ móng vừa làm xong, nhận caption sẵn sàng đăng kèm hashtag. Lịch bị huỷ? Một chạm viết luôn bài đăng, tin nhắn và story để lấp ghế hôm nay.",
      },
    ],
  },
  how: {
    eyebrow: "Cách dùng",
    title: "Từ ghế trống tới ghế có khách",
    steps: [
      {
        title: "Cho chúng tôi biết về tiệm của bạn",
        body: "Dịch vụ, thế mạnh, thành phố, link đặt lịch và ưu đãi bạn muốn quảng bá. Chỉ mất hai phút.",
      },
      {
        title: "Chọn mục tiêu",
        body: "Thêm lượt đặt lịch, lấp ngày vắng, tăng trưởng trên mạng xã hội, kéo khách cũ quay lại, hoặc đẩy mạnh dịp lễ.",
      },
      {
        title: "Duyệt qua email — Polisha đăng giúp",
        body: "Chỉ kết nối Facebook, Instagram hoặc Google khi bạn đồng ý. Web gửi email trước mỗi bài; chưa duyệt thì không đăng, trừ khi bạn bật tự đăng.",
      },
    ],
  },
  sample: {
    eyebrow: "Nội dung mẫu",
    title: "Những gì sẽ nằm trong thư viện của bạn",
    pill: "Từ không gian demo",
    imageAlt: "Bộ móng hồng mới làm tại một tiệm nail sang trọng",
  },
  pricing: {
    eyebrow: "Bảng giá đơn giản",
    title: "Rẻ hơn một lượt hẹn bị bỏ lỡ",
    body: "Bắt đầu miễn phí. Một ghế được lấp là đủ tiền cả tháng.",
    popular: "Hợp nhất để lấp ghế mỗi tuần",
    perMonth: "/ tháng",
    startFree: "Dùng thử miễn phí",
    upgradeAnytime: (name: string) =>
      `Dùng thử miễn phí, nâng cấp lên ${name} bất cứ lúc nào`,
    footnote:
      "Mọi tài khoản đều bắt đầu miễn phí — không cần thẻ. Gói trả phí dùng thử miễn phí 14 ngày (chỉ một lần cho mỗi tài khoản và email), thanh toán theo tháng hoặc năm (tặng 2 tháng) qua Stripe, hủy bất cứ lúc nào trong Cài đặt; quyền truy cập vẫn tiếp tục đến hết kỳ đã trả. Nếu huỷ rồi đăng ký lại sau này, bạn sẽ bị tính tiền ngay — không có lần dùng thử thứ hai. Một lượt dùng là một lịch nội dung (1–14 bài) hoặc một tin nhắn chiến dịch. Tin nhắn nhắc khách quay lại không tính vào hạn mức.",
    plans: {
      free: {
        blurb: "Dùng thử Polisha AI với vài tuần nội dung miễn phí.",
        features: [
          "7 lượt tạo mỗi tháng (lịch, chiến dịch, trả lời review, caption ảnh, booster)",
          "Mọi loại nội dung + thư viện đã lưu, copy đăng ở đâu cũng được",
          "Trang join kèm QR + đồng ý của khách, thẻ điểm loyalty",
          "Nhắc khách quay lại & cứu ghế trống (copy rồi gửi)",
          "Tối đa 100 khách",
        ],
      },
      starter: {
        blurb: "Cho tiệm lấp ghế mỗi tuần.",
        features: [
          "30 lượt tạo mỗi tháng — một tuần bài mới, cộng thêm chiến dịch",
          "Mọi thứ trong Free",
          "Đăng trực tiếp 1 kênh (Facebook, Instagram hoặc Google) khi bạn duyệt",
          "Bản nháp tuần tự động xếp hàng chờ bạn duyệt",
          "Link theo dõi + báo cáo tiền (thấy gì lấp được ghế)",
          "Nhập khách từ CSV, tối đa 1.000 khách",
        ],
      },
      pro: {
        blurb: "Cho tiệm đông khách, ghế nào cũng có khách.",
        features: [
          "200 lượt tạo mỗi tháng để đăng mỗi ngày",
          "Mọi thứ trong Starter",
          "Đăng trực tiếp cả 3 kênh (Facebook + Instagram + Google)",
          "Tự động hoá tự duyệt bạn đặt một lần (vẫn huỷ được)",
          "Tối đa 10.000 khách",
        ],
      },
    },
  },
  faq: {
    eyebrow: "Câu hỏi",
    title: "Những điều nên biết",
    items: [
      {
        q: "Tôi có cần biết gì về marketing không?",
        a: "Không. Chỉ cần cho chúng tôi biết tên tiệm và các dịch vụ bạn làm, Polisha AI lo phần còn lại. Mỗi caption đều được viết như giọng của một chủ tiệm thật — không phải agency.",
      },
      {
        q: "Tôi có phải đổi phần mềm đặt lịch không?",
        a: "Không. Giữ nguyên GlossGenius, Fresha, Vagaro, Booksy, StyleSeat, Square hay bất cứ phần mềm nào bạn đang dùng. Polisha AI không thay thế hệ thống đặt lịch — nó chỉ viết caption, khuyến mãi và tin nhắn để bạn sao chép vào đó.",
      },
      {
        q: "Đây là nội dung AI chung chung hay làm riêng cho tiệm nail?",
        a: "Làm riêng cho tiệm nail. Prompt, ví dụ, hashtag và chiến dịch đều xoay quanh manicure, pedicure, gel, Gel-X, nail art, ngày thường vắng khách, và cách tiệm nail ở Mỹ thực sự nhận được lượt đặt lịch.",
      },
      {
        q: "Tôi có sửa được caption không?",
        a: "Được — mọi thứ đều là bản nháp để bạn chỉnh sửa. Sao chép những gì bạn thích, bỏ qua những gì không, và đánh dấu bài đã dùng khi đã đăng.",
      },
      {
        q: "Nó có tự đăng lên Instagram hay Facebook không?",
        a: "Chỉ khi bạn đồng ý cấp quyền. Kết nối Facebook, Instagram hoặc Google là Polisha đăng giúp bạn: mặc định web gửi email xác nhận trước giờ đăng, bạn duyệt mới đăng. Bạn cũng có thể cho phép tự đăng không cần hỏi, và ngắt kết nối bất cứ lúc nào. TikTok hiện vẫn sao chép rồi tự đăng.",
      },
      {
        q: "Dùng thử miễn phí 14 ngày hoạt động thế nào?",
        a: "Gói trả phí bắt đầu bằng 14 ngày miễn phí, chỉ một lần cho mỗi tài khoản và email. Bạn dùng đầy đủ tính năng ngay, hủy bất cứ lúc nào trước khi hết hạn dùng thử — hủy kịp thì không bị tính tiền. Nếu đăng ký lại sau này, bạn sẽ bị tính tiền ngay, không có lần dùng thử thứ hai. Gói miễn phí vẫn miễn phí với 7 lượt tạo mỗi tháng.",
      },
      {
        q: "Tôi điều hành tiệm bằng tiếng Việt. Dùng Polisha bằng tiếng Việt được không?",
        a: "Được. Toàn bộ giao diện chuyển Anh/Việt chỉ một chạm, còn caption và tin nhắn gửi khách vẫn là tiếng Anh tự nhiên như khách Mỹ mong đợi.",
      },
      {
        q: "Dữ liệu của tôi thì sao?",
        a: "Hồ sơ tiệm và nội dung đã lưu nằm trong tài khoản của bạn. Bạn có thể xuất hồ sơ, nội dung đã lưu và danh sách khách thành file JSON hoặc xóa tài khoản và dữ liệu bất cứ lúc nào trong Cài đặt.",
      },
    ],
  },
  finalCta: {
    title: "Tiệm đối thủ đăng mỗi ngày. Còn bạn?",
    body: "Khách cũ không được nhắc sẽ qua tiệm khác. Bắt đầu miễn phí hôm nay.",
    cta: "Tạo tài khoản miễn phí",
    demo: "Khám phá bản demo",
  },
  footer: {
    privacy: "Quyền riêng tư",
    terms: "Điều khoản",
    note: "Làm cho các tiệm nail ở Mỹ. Tiệm demo và các ví dụ đều là hư cấu.",
  },
};

const DICTIONARIES: Record<Locale, LandingDictionary> = { en, vi };

export function getLandingDictionary(locale: Locale): LandingDictionary {
  return DICTIONARIES[locale];
}
