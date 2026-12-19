import type { Locale } from "../i18n";
import type { TimeGroupLabel } from "../timeGroups";

// Library screen copy. English is the source of truth; `vi` must match its
// shape exactly. Stored captions, platform/channel names and dates keep the
// language they were saved in — only the surrounding UI is translated.
const en = {
  eyebrow: "Library",
  title: "Everything you’ve written",
  description:
    "Every post and campaign you generate is saved here. Copy what you need, mark things as used once they’re live, and keep your best ideas handy.",
  showingRecent: (shown: number, total: number) =>
    `Showing your ${shown} most recent of ${total} saved items. Use Export in Settings to download everything.`,
  filters: {
    ready: "Ready to post",
    all: "All",
    post: "Social posts",
    campaign: "Campaigns",
    reply: "Review replies",
    used: "Used",
  },
  timeGroups: {
    Today: "Today",
    Yesterday: "Yesterday",
    "This week": "This week",
    Earlier: "Earlier",
  } as Record<TimeGroupLabel, string>,
  search: {
    label: "Search library",
    placeholder: "Search captions, tags…",
    status: (count: number, query: string) =>
      `${count} result${count === 1 ? "" : "s"} for “${query}”`,
  },
  copyShown: (count: number) => `Copy shown (${count})`,
  card: {
    subject: "Subject:",
    visual: "Visual:",
    bestTime: "Best time:",
    used: "Used",
    copyCaption: "Copy caption",
    copyReply: "Copy reply",
    copyMessage: "Copy message",
    markAsNew: "Mark as new",
    markAsUsed: "Mark as used",
    newVersion: "New version",
    writingVersion: "Writing…",
    regenerateFailed: "Could not write a new version. Please try again.",
  },
  empty: {
    title: "Your library is empty",
    body: "Generate a content calendar or a campaign and everything you create will land here for easy copying.",
    createCalendar: "Create a calendar",
    writeCampaign: "Write a campaign",
  },
  noMatches: {
    title: "Nothing matches yet",
    body: "Try a different filter or search term — or generate something new to add to your library.",
    clear: "Clear filters",
    createNew: "Create new",
  },
  toastRemoved: "Removed from your library",
};

export type LibraryDictionary = typeof en;

const vi: LibraryDictionary = {
  eyebrow: "Thư viện",
  title: "Mọi nội dung bạn đã viết",
  description:
    "Mỗi bài đăng và chiến dịch bạn tạo đều được lưu ở đây. Sao chép phần bạn cần, đánh dấu đã dùng khi đã đăng, và giữ những ý tưởng hay nhất trong tầm tay.",
  showingRecent: (shown: number, total: number) =>
    `Đang hiển thị ${shown} nội dung mới nhất trong ${total} nội dung đã lưu. Dùng Xuất dữ liệu trong Cài đặt để tải tất cả về.`,
  filters: {
    ready: "Sẵn sàng đăng",
    all: "Tất cả",
    post: "Bài đăng",
    campaign: "Chiến dịch",
    reply: "Trả lời đánh giá",
    used: "Đã dùng",
  },
  timeGroups: {
    Today: "Hôm nay",
    Yesterday: "Hôm qua",
    "This week": "Tuần này",
    Earlier: "Trước đó",
  },
  search: {
    label: "Tìm trong thư viện",
    placeholder: "Tìm caption, hashtag…",
    status: (count: number, query: string) =>
      `${count} kết quả cho “${query}”`,
  },
  copyShown: (count: number) => `Sao chép đang hiện (${count})`,
  card: {
    subject: "Tiêu đề:",
    visual: "Hình ảnh:",
    bestTime: "Giờ đăng tốt nhất:",
    used: "Đã dùng",
    copyCaption: "Sao chép caption",
    copyReply: "Sao chép câu trả lời",
    copyMessage: "Sao chép tin nhắn",
    markAsNew: "Đánh dấu là mới",
    markAsUsed: "Đánh dấu đã dùng",
    newVersion: "Bản mới",
    writingVersion: "Đang viết…",
    regenerateFailed: "Chưa viết được bản mới. Vui lòng thử lại.",
  },
  empty: {
    title: "Thư viện của bạn đang trống",
    body: "Tạo một lịch nội dung hoặc một chiến dịch, mọi thứ bạn tạo sẽ nằm ở đây để sao chép nhanh.",
    createCalendar: "Tạo lịch nội dung",
    writeCampaign: "Viết chiến dịch",
  },
  noMatches: {
    title: "Chưa có gì khớp",
    body: "Thử bộ lọc hoặc từ khoá khác — hoặc tạo nội dung mới để thêm vào thư viện.",
    clear: "Xoá bộ lọc",
    createNew: "Tạo mới",
  },
  toastRemoved: "Đã xoá khỏi thư viện",
};

const DICTIONARIES: Record<Locale, LibraryDictionary> = { en, vi };

export function getLibraryDictionary(locale: Locale): LibraryDictionary {
  return DICTIONARIES[locale];
}
