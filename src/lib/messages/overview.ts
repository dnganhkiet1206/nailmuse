import type { Locale } from "../i18n";

const en = {
  greetingWithSalon: (salonName: string) => `Hi, ${salonName}`,
  welcome: "Welcome to Polisha AI",
  todayPrefix: (todayName: string) => `It’s ${todayName}. `,
  readyPosts: (n: number) => `${n} post${n === 1 ? "" : "s"} ready to copy and post.`,
  nothingWaiting: "Nothing waiting to post — write this week’s posts in a minute.",
  planUsage: (plan: string, used: number, limit: number) =>
    `${plan} plan · ${used} of ${limit} used this month`,
  steps: {
    profile: "Complete your salon profile",
    firstWeek: "Write your first week of posts",
    markUsed: "Copy a post and mark it used",
  },
  gettingStarted: (done: number) => `Getting started · ${done} of 3 done`,
  stepDone: "Done",
  readyToPost: "Ready to post",
  openLibrary: "Open library",
  blank: {
    title: "Your week is a blank slate",
    body: "Pick a goal — fill slow days, grow on Instagram, win clients back — and Polisha AI writes the posts around your services and prices.",
    cta: "Write my posts",
  },
  copyCaption: "Copy caption",
  copyMessage: "Copy message",
  copyReply: "Copy reply",
  campaignFallback: "Campaign",
  moneyMoves: {
    title: "Money moves",
    body: "The four things that actually bring clients in. Pick the one you need today.",
    fillChair: {
      title: "Fill empty chairs today",
      body: "Open slots become a post, a text, and a story in one tap.",
      cta: "Fill my chair",
    },
    rebook: {
      title: "Bring clients back",
      body: "Who is due for a fill this week, with the reminder text written.",
      cta: "See who is due",
    },
    photo: {
      title: "Photo → caption",
      body: "Finished a set? Turn the photo into a caption before the client leaves.",
      cta: "Write from a photo",
    },
    reviews: {
      title: "Get more Google reviews",
      body: "Counter card, thank-you text, and calm replies to every review.",
      cta: "Open Review Booster",
    },
    planWeek: {
      title: "Plan next week",
      body: "A week of posts, or a one-tap seasonal week before chairs fill.",
      cta: "Write my posts",
    },
  },
  footer: (saved: number, used: number, templateNote: boolean) =>
    `${saved} saved · ${used} marked used${
      templateNote
        ? " · Drafts come from built-in nail salon templates tuned to your profile — edit any line before posting."
        : ""
    }`,
};

export type OverviewDictionary = typeof en;

const vi: OverviewDictionary = {
  greetingWithSalon: (salonName: string) => `Chào ${salonName}`,
  welcome: "Chào mừng đến với Polisha AI",
  todayPrefix: (todayName: string) => `Hôm nay là ${todayName}. `,
  readyPosts: (n: number) => `${n} bài đăng sẵn sàng để sao chép và đăng.`,
  nothingWaiting: "Chưa có bài nào chờ đăng — viết bài cho tuần này trong một phút.",
  planUsage: (plan: string, used: number, limit: number) =>
    `Gói ${plan} · Đã dùng ${used}/${limit} trong tháng này`,
  steps: {
    profile: "Hoàn tất hồ sơ tiệm của bạn",
    firstWeek: "Viết tuần bài đăng đầu tiên",
    markUsed: "Sao chép một bài và đánh dấu đã dùng",
  },
  gettingStarted: (done: number) => `Bắt đầu · đã xong ${done}/3 bước`,
  stepDone: "Đã xong",
  readyToPost: "Sẵn sàng đăng",
  openLibrary: "Mở thư viện",
  blank: {
    title: "Tuần này đang chờ bạn bắt đầu",
    body: "Chọn một mục tiêu — lấp ngày vắng khách, phát triển Instagram, kéo khách cũ quay lại — Polisha AI sẽ viết bài dựa trên dịch vụ và giá của tiệm bạn.",
    cta: "Viết bài đăng",
  },
  copyCaption: "Sao chép caption",
  copyMessage: "Sao chép tin nhắn",
  copyReply: "Sao chép câu trả lời",
  campaignFallback: "Chiến dịch",
  moneyMoves: {
    title: "Việc kéo khách",
    body: "Bốn việc thật sự kéo khách đến tiệm. Chọn việc bạn cần hôm nay.",
    fillChair: {
      title: "Lấp ghế trống hôm nay",
      body: "Chỗ trống thành bài đăng, tin nhắn và story chỉ trong một lần bấm.",
      cta: "Lấp ghế cho tôi",
    },
    rebook: {
      title: "Kéo khách quay lại",
      body: "Ai đến hạn đặt lại tuần này, kèm sẵn tin nhắn nhắc.",
      cta: "Xem ai đến hạn",
    },
    photo: {
      title: "Ảnh → caption",
      body: "Làm xong bộ móng? Biến ảnh thành caption trước khi khách rời tiệm.",
      cta: "Viết từ ảnh",
    },
    reviews: {
      title: "Có thêm đánh giá Google",
      body: "Thẻ để quầy, tin cảm ơn và câu trả lời điềm tĩnh cho mọi đánh giá.",
      cta: "Mở Review Booster",
    },
    planWeek: {
      title: "Lên kế hoạch tuần tới",
      body: "Một tuần bài đăng, hoặc tuần theo mùa chỉ một lần bấm trước khi kín lịch.",
      cta: "Viết bài đăng",
    },
  },
  footer: (saved: number, used: number, templateNote: boolean) =>
    `${saved} nội dung đã lưu · ${used} đã đánh dấu dùng${
      templateNote
        ? " · Bản nháp lấy từ mẫu soạn sẵn cho tiệm nail theo hồ sơ của bạn — sửa bất kỳ dòng nào trước khi đăng."
        : ""
    }`,
};

export function getOverviewDictionary(locale: Locale): OverviewDictionary {
  return locale === "vi" ? vi : en;
}
