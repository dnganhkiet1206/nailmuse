import type { Locale } from "../i18n";

// UI copy for the Content calendar screen. English is the source of truth;
// `vi` must match its shape exactly. Generated captions, hashtags and day
// labels stay English — they are written for the salon's US clients.
const en = {
  header: {
    eyebrow: "Content calendar",
    title: "Plan your next week of posts",
    body: "One tap and Polisha AI writes your week — hooks, captions, hashtags, visual ideas and posting times, ready to copy into your apps. Customize only if you want to.",
    usageLine: (used: number, limit: number, plan: string) =>
      `${used}/${limit} used this month · ${plan}`,
  },
  salonPrompt: {
    body: "Add your salon name, services and booking link in Settings for much sharper captions.",
    cta: "Open settings",
  },
  form: {
    goalLegend: "What’s the goal?",
    platformsLegend: "Where will you post?",
    toneLegend: "Voice for this batch",
    daysLabel: "How many posts?",
    postCount: (count: number) => (count === 1 ? "1 post" : `${count} posts`),
    startDateLabel: "First post date",
    notesLabel: "Anything to promote or mention? (optional)",
    notesPlaceholder:
      "e.g. We just launched Gel-X. Promote our weekday specials. Keep it classy.",
  },
  errors: {
    pickPlatform: "Pick at least one platform.",
    generic: "Something went wrong. Please try again.",
    network: "Network error. Please try again.",
    seePlans: "See plans",
  },
  actions: {
    upgrade: "Upgrade to keep creating",
    write: "Write my posts",
    writing: "Writing your posts…",
  },
  usage: {
    remaining: (count: number, voice: string) =>
      `${count} left this month · voice: ${voice}`,
    exhausted: (limit: number, plan: string) =>
      `You’ve used all ${limit} on the ${plan} plan this month. They reset on the 1st.`,
  },
  loading: {
    steps: [
      "Reading your salon profile…",
      "Writing hooks and captions…",
      "Choosing hashtags and posting times…",
    ],
  },
  results: {
    title: (count: number) =>
      `${count} ${count === 1 ? "post" : "posts"} ready to post`,
    savedByAi: "Saved to your library · written by AI",
    savedByTemplates: "Saved to your library · built-in templates",
    newestFirst: "Newest first",
    copyAll: "Copy all posts",
  },
  card: {
    used: "Used",
    visualIdea: "Visual idea",
    cta: "CTA",
    bestTime: "Best time",
    copyCaption: "Copy caption",
      publish: "Publish",
    edit: "Edit",
    markUsed: "Mark as used",
    markNew: "Mark as new",
    delete: "Delete",
  },
  toast: {
    postRemoved: "Post removed",
  },
};

export type CalendarDictionary = typeof en;

const vi: CalendarDictionary = {
  header: {
    eyebrow: "Lịch nội dung",
    title: "Lên kế hoạch bài đăng cho tuần tới",
    body: "Một chạm là Polisha AI viết xong cả tuần — hook, caption, hashtag, ý tưởng hình ảnh và giờ đăng, sẵn sàng sao chép vào ứng dụng của bạn. Chỉ tùy chỉnh khi bạn muốn.",
    usageLine: (used, limit, plan) =>
      `Đã dùng ${used}/${limit} trong tháng này · ${plan}`,
  },
  salonPrompt: {
    body: "Thêm tên tiệm, dịch vụ và link đặt lịch trong Cài đặt để caption sắc nét hơn nhiều.",
    cta: "Mở cài đặt",
  },
  form: {
    goalLegend: "Bạn muốn hướng tới điều gì?",
    platformsLegend: "Bạn sẽ đăng ở đâu?",
    toneLegend: "Giọng văn cho loạt bài này",
    daysLabel: "Bạn muốn bao nhiêu bài?",
    postCount: (count) => `${count} bài`,
    startDateLabel: "Ngày đăng bài đầu tiên",
    notesLabel: "Có gì muốn quảng bá hoặc nhắc tới không? (không bắt buộc)",
    notesPlaceholder:
      "VD: Tiệm vừa có Gel-X. Đẩy mạnh ưu đãi ngày thường. Giữ phong cách sang trọng.",
  },
  errors: {
    pickPlatform: "Vui lòng chọn ít nhất một nền tảng.",
    generic: "Đã có lỗi xảy ra. Vui lòng thử lại.",
    network: "Lỗi mạng. Vui lòng thử lại.",
    seePlans: "Xem các gói",
  },
  actions: {
    upgrade: "Nâng cấp để tiếp tục tạo nội dung",
    write: "Viết bài cho tôi",
    writing: "Đang viết bài cho bạn…",
  },
  usage: {
    remaining: (count, voice) =>
      `Còn ${count} lượt trong tháng này · giọng văn: ${voice}`,
    exhausted: (limit, plan) =>
      `Bạn đã dùng hết ${limit} lượt của gói ${plan} trong tháng này. Lượt sẽ làm mới vào ngày 1.`,
  },
  loading: {
    steps: [
      "Đang đọc hồ sơ tiệm của bạn…",
      "Đang viết hook và caption…",
      "Đang chọn hashtag và giờ đăng…",
    ],
  },
  results: {
    title: (count) => `${count} bài đã sẵn sàng đăng`,
    savedByAi: "Đã lưu vào thư viện · do AI viết",
    savedByTemplates: "Đã lưu vào thư viện · mẫu có sẵn",
    newestFirst: "Mới nhất trước",
    copyAll: "Sao chép tất cả bài",
  },
  card: {
    used: "Đã dùng",
    visualIdea: "Ý tưởng hình ảnh",
    cta: "CTA",
    bestTime: "Giờ đăng tốt nhất",
    copyCaption: "Sao chép caption",
      publish: "Đăng bài",
    edit: "Sửa",
    markUsed: "Đánh dấu đã dùng",
    markNew: "Đánh dấu là mới",
    delete: "Xoá",
  },
  toast: {
    postRemoved: "Đã xoá bài đăng",
  },
};

const DICTIONARIES: Record<Locale, CalendarDictionary> = { en, vi };

export function getCalendarDictionary(locale: Locale): CalendarDictionary {
  return DICTIONARIES[locale];
}
