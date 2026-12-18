// Landing-page i18n foundation. English is the source of truth; the
// Vietnamese dictionary must match its shape exactly (enforced by the
// LandingDictionary type). Many US nail salons are Vietnamese-owned, so
// the landing page can be read in Vietnamese via ?lang=vi. The app UI
// itself stays English for now. Example posts in the sample-output
// section intentionally stay English: they show what a salon would
// publish to its US clients.

export const LOCALES = ["en", "vi"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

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

const en = {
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
    eyebrow: "AI marketing for nail salons",
    titleLead: "A week of nail salon posts,",
    titleAccent: "written for you",
    body: "Polisha AI turns your salon details into a week of ready-to-post captions, promos, and client win-backs. You review, copy, and post — that’s it.",
    cta: "Start free — no card needed",
    demo: "Try the live demo",
    bullets: [
      "7 free calendars or campaigns every month",
      "Made for US nail salons",
      "Setup in 2 minutes",
    ],
    cardMeta: "This week at",
    cardPill: "7 posts ready",
    heroAlt: "An elegant nail salon with plum and gold accents",
  },
  strip: {
    pill: "No software switch needed",
    body: "Keep your booking software — GlossGenius, Fresha, Vagaro, Booksy, StyleSeat or Square. Polisha AI just writes the posts, texts and emails you send.",
  },
  features: {
    eyebrow: "Everything you need to post consistently",
    title: "Marketing that fits between clients",
    body: "You didn’t open a nail salon to write captions at midnight. Polisha AI writes the posts so you can get back to your clients.",
    items: [
      {
        title: "A week of posts in one sitting",
        body: "Captions, hashtags, photo ideas and posting times — written around your services, prices and style.",
      },
      {
        title: "Promos for slow days",
        body: "A friendly SMS, email, or Instagram DM for quiet Tuesdays — written in your voice, ready to send to clients who opted in.",
      },
      {
        title: "Ask for Google reviews, nicely",
        body: "Short, warm review-request messages you can send happy clients after their appointment.",
      },
      {
        title: "Win back lapsed clients",
        body: "Send a gentle “we miss you” nudge to clients who haven’t been in for a while — no awkward hard sell.",
      },
      {
        title: "A tone that sounds like you",
        body: "Warm and friendly, luxury and polished, fun and playful, or clean and minimal. Just pick your vibe.",
      },
      {
        title: "Everything saved in one library",
        body: "Copy to Instagram or TikTok in one tap, mark posts as used, and come back to your best ideas anytime.",
      },
    ],
  },
  how: {
    eyebrow: "How it works",
    title: "A week of posts in three steps",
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
        title: "Copy, post, book more clients",
        body: "Review your calendar, tweak anything, and paste straight into Instagram, TikTok, Google, or your booking app.",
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
    body: "Start free. Upgrade when your calendar is full. Prices in USD.",
    popular: "Best for weekly posting",
    perMonth: "/ month",
    startFree: "Start free",
    upgradeAnytime: (name: string) => `Start free, upgrade to ${name} anytime`,
    footnote:
      "Every account starts free — no card required. Paid plans bill monthly through Stripe and can be cancelled anytime from Settings; access continues until the end of the paid period. One use is one content calendar (1–14 posts) or one campaign message.",
    plans: {
      free: {
        blurb: "Try Polisha AI with a few weeks of content on us.",
        features: [
          "7 calendars or campaigns a month",
          "1- to 14-day content calendars",
          "All campaign types (SMS, Email, IG DM)",
          "Saved content library",
        ],
      },
      starter: {
        blurb: "For a salon posting every week.",
        features: [
          "30 calendars or campaigns a month — a fresh week of posts, plus campaigns",
          "1- to 14-day content calendars",
          "All campaign types (SMS, Email, IG DM)",
          "Saved content library",
        ],
      },
      pro: {
        blurb: "For busy salons filling the calendar every week.",
        features: [
          "200 calendars or campaigns a month for daily posting",
          "1- to 14-day content calendars",
          "All campaign types (SMS, Email, IG DM)",
          "Everything in Starter, with room to post daily",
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
        q: "Does it post to Instagram or TikTok automatically?",
        a: "Not yet. Polisha AI focuses on writing great content fast, so you stay in control of what goes out. Auto-posting and scheduling are on the roadmap.",
      },
      {
        q: "What happens to my data?",
        a: "Your salon profile and saved content stay in your account. You can export everything as a JSON file or delete your account and data at any time from Settings.",
      },
    ],
  },
  finalCta: {
    title: "Your next week of content is one click away",
    body: "Tell Polisha AI about your salon, pick a goal, and have this week’s posts ready in minutes.",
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
    titleLead: "Một tuần bài đăng cho tiệm nail,",
    titleAccent: "đã viết sẵn cho bạn",
    body: "Polisha AI biến thông tin tiệm của bạn thành một tuần caption, khuyến mãi và tin nhắn kéo khách cũ — sẵn sàng để đăng. Bạn chỉ cần xem lại, sao chép và đăng.",
    cta: "Dùng thử miễn phí — không cần thẻ",
    demo: "Xem bản demo",
    bullets: [
      "7 lịch nội dung hoặc chiến dịch miễn phí mỗi tháng",
      "Làm riêng cho tiệm nail ở Mỹ",
      "Thiết lập trong 2 phút",
    ],
    cardMeta: "Tuần này tại",
    cardPill: "7 bài đã sẵn sàng",
    heroAlt: "Một tiệm nail sang trọng với tông mận và vàng",
  },
  strip: {
    pill: "Không cần đổi phần mềm đặt lịch",
    body: "Giữ nguyên phần mềm đặt lịch bạn đang dùng — GlossGenius, Fresha, Vagaro, Booksy, StyleSeat hay Square. Polisha AI chỉ viết bài đăng, tin nhắn và email để bạn gửi.",
  },
  features: {
    eyebrow: "Mọi thứ bạn cần để đăng đều đặn",
    title: "Marketing vừa khít giữa các lượt khách",
    body: "Bạn mở tiệm nail không phải để viết caption lúc nửa đêm. Polisha AI viết bài để bạn quay lại với khách của mình.",
    items: [
      {
        title: "Một tuần bài đăng trong một lần ngồi",
        body: "Caption, hashtag, ý tưởng hình ảnh và giờ đăng — viết theo dịch vụ, giá và phong cách của tiệm bạn.",
      },
      {
        title: "Khuyến mãi cho ngày vắng khách",
        body: "Tin SMS, email hoặc DM Instagram thân thiện cho những ngày thứ Ba vắng — viết đúng giọng của bạn, sẵn sàng gửi cho khách đã đồng ý nhận tin.",
      },
      {
        title: "Xin đánh giá Google thật khéo",
        body: "Tin nhắn ngắn, ấm áp để gửi cho khách hài lòng sau buổi hẹn, mời họ để lại đánh giá.",
      },
      {
        title: "Kéo khách cũ quay lại",
        body: "Gửi một lời nhắc nhẹ nhàng “tiệm nhớ bạn” tới khách lâu chưa ghé — không chèo kéo gượng gạo.",
      },
      {
        title: "Giọng văn giống chính bạn",
        body: "Ấm áp thân thiện, sang trọng chỉn chu, vui tươi trẻ trung, hay sạch sẽ tối giản. Chỉ cần chọn phong cách của bạn.",
      },
      {
        title: "Mọi thứ lưu trong một thư viện",
        body: "Sao chép sang Instagram hoặc TikTok chỉ một chạm, đánh dấu bài đã dùng, và quay lại những ý tưởng hay nhất bất cứ lúc nào.",
      },
    ],
  },
  how: {
    eyebrow: "Cách dùng",
    title: "Một tuần bài đăng trong ba bước",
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
        title: "Sao chép, đăng, thêm khách đặt lịch",
        body: "Xem lại lịch nội dung, chỉnh sửa tùy ý, rồi dán thẳng vào Instagram, TikTok, Google hoặc ứng dụng đặt lịch của bạn.",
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
    body: "Bắt đầu miễn phí. Nâng cấp khi lịch của bạn đã kín. Giá tính bằng USD.",
    popular: "Hợp nhất để đăng mỗi tuần",
    perMonth: "/ tháng",
    startFree: "Dùng thử miễn phí",
    upgradeAnytime: (name: string) =>
      `Dùng thử miễn phí, nâng cấp lên ${name} bất cứ lúc nào`,
    footnote:
      "Mọi tài khoản đều bắt đầu miễn phí — không cần thẻ. Gói trả phí thanh toán hàng tháng qua Stripe và có thể hủy bất cứ lúc nào trong Cài đặt; quyền truy cập vẫn tiếp tục đến hết kỳ đã trả. Một lượt dùng là một lịch nội dung (1–14 bài) hoặc một tin nhắn chiến dịch.",
    plans: {
      free: {
        blurb: "Dùng thử Polisha AI với vài tuần nội dung miễn phí.",
        features: [
          "7 lịch nội dung hoặc chiến dịch mỗi tháng",
          "Lịch nội dung từ 1 đến 14 ngày",
          "Mọi loại chiến dịch (SMS, Email, IG DM)",
          "Thư viện nội dung đã lưu",
        ],
      },
      starter: {
        blurb: "Cho tiệm đăng bài mỗi tuần.",
        features: [
          "30 lịch nội dung hoặc chiến dịch mỗi tháng — một tuần bài mới, cộng thêm chiến dịch",
          "Lịch nội dung từ 1 đến 14 ngày",
          "Mọi loại chiến dịch (SMS, Email, IG DM)",
          "Thư viện nội dung đã lưu",
        ],
      },
      pro: {
        blurb: "Cho tiệm đông khách, kín lịch mỗi tuần.",
        features: [
          "200 lịch nội dung hoặc chiến dịch mỗi tháng để đăng mỗi ngày",
          "Lịch nội dung từ 1 đến 14 ngày",
          "Mọi loại chiến dịch (SMS, Email, IG DM)",
          "Mọi thứ trong Starter, thêm chỗ để đăng mỗi ngày",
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
        q: "Nó có tự đăng lên Instagram hay TikTok không?",
        a: "Chưa. Polisha AI tập trung viết nội dung hay thật nhanh, để bạn luôn kiểm soát những gì được đăng. Tự động đăng và lên lịch đang nằm trong kế hoạch.",
      },
      {
        q: "Dữ liệu của tôi thì sao?",
        a: "Hồ sơ tiệm và nội dung đã lưu nằm trong tài khoản của bạn. Bạn có thể xuất mọi thứ thành file JSON hoặc xóa tài khoản và dữ liệu bất cứ lúc nào trong Cài đặt.",
      },
    ],
  },
  finalCta: {
    title: "Tuần nội dung tiếp theo chỉ cách một cú nhấp",
    body: "Cho Polisha AI biết về tiệm của bạn, chọn một mục tiêu, và có bài đăng cho tuần này trong vài phút.",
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

/** App-shell strings. Content itself (captions) stays English for US clients. */
export const APP_STRINGS = {
  en: {
    nav: ["Overview", "Content calendar", "Campaigns", "Review replies", "Library", "Salon settings"],
    navShort: ["Home", "Posts", "Campaigns", "Reviews", "Library", "Settings"],
    demoWorkspace: "Demo workspace",
    logOut: "Log out",
    loggingOut: "Logging out…",
    demoBanner: "You’re in a demo workspace.",
    demoBannerBody: "It clears automatically after 24 hours — create a free account to keep your own salon content.",
    createFreeAccount: "Create free account",
    readyToPost: "Ready to post",
    openLibrary: "Open library",
    planNextWeek: "Plan next week",
    language: "Language",
  },
  vi: {
    nav: ["Tổng quan", "Lịch bài đăng", "Chiến dịch", "Trả lời review", "Thư viện", "Cài đặt tiệm"],
    navShort: ["Trang chủ", "Bài đăng", "Chiến dịch", "Review", "Thư viện", "Cài đặt"],
    demoWorkspace: "Không gian dùng thử",
    logOut: "Đăng xuất",
    loggingOut: "Đang đăng xuất…",
    demoBanner: "Bạn đang ở không gian dùng thử.",
    demoBannerBody: "Dữ liệu tự xóa sau 24 giờ — tạo tài khoản miễn phí để giữ nội dung của tiệm bạn.",
    createFreeAccount: "Tạo tài khoản miễn phí",
    readyToPost: "Sẵn sàng đăng",
    openLibrary: "Mở thư viện",
    planNextWeek: "Lên lịch tuần tới",
    language: "Ngôn ngữ",
  },
} as const;

export const LOCALE_COOKIE = "polisha_locale";

export const STUDIO_STRINGS = {
  en: {
    calendarEyebrow: "Content calendar",
    calendarTitle: "Plan your next week of posts",
    calendarBody:
      "Pick a goal and the platforms you post on. Polisha AI writes hooks, captions, hashtags, visual ideas and posting times you can copy straight into your apps.",
    goalLegend: "1 · What's the goal?",
    platformLegend: "2 · Where will you post?",
    voiceLegend: "3 · Voice for this batch",
    countLegend: "4 · How many posts?",
    writePosts: "Write my posts",
    writingPosts: "Writing your posts…",
    campaignGoalLegend: "1 · What do you want this campaign to do?",
    campaignChannelLegend: "2 · Where will you send it?",
    campaignOfferLegend: "3 · Offer to feature (optional)",
    writeCampaign: "Write campaign",
    writingCampaign: "Writing your campaign…",
    photoTitle: "Photo → caption",
    photoBody:
      "Finished a set? Add the photo and Polisha AI writes the caption for it. Your photo is not stored.",
    addPhoto: "Add photo",
    photoNoteLabel: "Anything to mention? (optional)",
    writePhotoCaption: "Write caption from photo",
    writingPhotoCaption: "Writing your caption…",
  },
  vi: {
    calendarEyebrow: "Lịch bài đăng",
    calendarTitle: "Lên lịch bài đăng tuần tới",
    calendarBody:
      "Chọn mục tiêu và nền tảng bạn đăng. Polisha AI viết hook, caption, hashtag, ý tưởng hình ảnh và giờ đăng để bạn copy thẳng vào ứng dụng.",
    goalLegend: "1 · Mục tiêu là gì?",
    platformLegend: "2 · Bạn đăng ở đâu?",
    voiceLegend: "3 · Giọng văn cho đợt này",
    countLegend: "4 · Bao nhiêu bài?",
    writePosts: "Viết bài cho tôi",
    writingPosts: "Đang viết bài…",
    campaignGoalLegend: "1 · Chiến dịch này để làm gì?",
    campaignChannelLegend: "2 · Bạn gửi qua đâu?",
    campaignOfferLegend: "3 · Ưu đãi muốn nêu (không bắt buộc)",
    writeCampaign: "Viết chiến dịch",
    writingCampaign: "Đang viết chiến dịch…",
    photoTitle: "Ảnh → caption",
    photoBody:
      "Làm xong một bộ móng? Thêm ảnh, Polisha AI viết caption cho ảnh đó. Ảnh của bạn không bị lưu lại.",
    addPhoto: "Thêm ảnh",
    photoNoteLabel: "Muốn nhắc thêm gì không? (không bắt buộc)",
    writePhotoCaption: "Viết caption từ ảnh",
    writingPhotoCaption: "Đang viết caption…",
  },
} as const;

export const PAGE_STRINGS = {
  en: {
    settingsEyebrow: "Salon settings",
    settingsTitle: "Tell Polisha AI about your salon",
    settingsBody:
      "The more Polisha AI knows, the more every caption and campaign sounds like your salon — not a generic template.",
    libraryEyebrow: "Library",
    libraryTitle: "Everything you've written",
    libraryBody:
      "Every post and campaign you generate is saved here. Copy what you need, mark things as used once they're live, and keep your best ideas handy.",
    reviewsEyebrow: "Review replies",
    reviewsTitle: "Reply to Google reviews, calmly",
    reviewsBody:
      "Paste a review and get a short, polite public reply you copy and post yourself. We never offer refunds or discounts in replies, and never ask anyone to change a review.",
  },
  vi: {
    settingsEyebrow: "Cài đặt tiệm",
    settingsTitle: "Giới thiệu tiệm của bạn cho Polisha AI",
    settingsBody:
      "Polisha AI càng hiểu tiệm, caption và chiến dịch càng giống giọng của tiệm bạn — không phải mẫu chung chung.",
    libraryEyebrow: "Thư viện",
    libraryTitle: "Mọi nội dung bạn đã viết",
    libraryBody:
      "Mọi bài đăng và chiến dịch bạn tạo đều lưu ở đây. Copy thứ bạn cần, đánh dấu đã dùng khi đã đăng, và giữ những ý hay nhất trong tầm tay.",
    reviewsEyebrow: "Trả lời review",
    reviewsTitle: "Trả lời review Google thật bình tĩnh",
    reviewsBody:
      "Dán review vào, nhận câu trả lời công khai ngắn gọn, lịch sự để bạn tự copy đăng. Chúng tôi không bao giờ hứa hoàn tiền hay giảm giá trong câu trả lời, và không yêu cầu ai sửa review.",
  },
} as const;
