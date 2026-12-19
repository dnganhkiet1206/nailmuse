import type { Locale } from "../i18n";

const en = {
  feedback: {
    question: "Would you use this?",
    saving: "Saving…",
    saveError: "Couldn't save feedback. Please try again.",
    saved: "Saved — thanks, this helps tune your future drafts.",
  },
  edit: {
    eyebrow: "Edit before posting",
    titles: {
      post: "Edit post",
      campaign: "Edit campaign",
      reply: "Edit review reply",
    },
    fields: {
      post: { hook: "Hook / first line", body: "Caption" },
      reply: { hook: "Label (for your library)", body: "Reply text" },
      email: { hook: "Subject line", body: "Email body" },
      sms: { hook: "Headline", body: "Text message" },
      other: { hook: "Headline", body: "Message" },
    },
    closeDialog: "Close edit dialog",
    campaignName: "Campaign name (for your library)",
    smsCount: (n: number) => `${n} / 300 characters`,
    hashtags: "Hashtags",
    hashtagsHelp: "Separate with spaces. Up to 12 tags; the # is added automatically.",
    visualIdea: "Visual idea",
    bestTime: "Best time",
    cta: "Call to action",
    emptyError: (label: string) => `${label} can’t be empty.`,
    saveError: "Could not save your changes. Please try again.",
    saveChanges: "Save changes",
  },
};

export type ContentDictionary = typeof en;

const vi: ContentDictionary = {
  feedback: {
    question: "Bạn có dùng bài này không?",
    saving: "Đang lưu…",
    saveError: "Không lưu được phản hồi. Vui lòng thử lại.",
    saved: "Đã lưu — cảm ơn bạn, phản hồi giúp điều chỉnh bài sau tốt hơn.",
  },
  edit: {
    eyebrow: "Sửa trước khi đăng",
    titles: {
      post: "Sửa bài đăng",
      campaign: "Sửa chiến dịch",
      reply: "Sửa câu trả lời đánh giá",
    },
    fields: {
      post: { hook: "Câu mở đầu / dòng đầu", body: "Caption" },
      reply: { hook: "Nhãn (cho thư viện của bạn)", body: "Nội dung trả lời" },
      email: { hook: "Dòng tiêu đề", body: "Nội dung email" },
      sms: { hook: "Tiêu đề", body: "Tin nhắn SMS" },
      other: { hook: "Tiêu đề", body: "Tin nhắn" },
    },
    closeDialog: "Đóng hộp thoại sửa",
    campaignName: "Tên chiến dịch (cho thư viện của bạn)",
    smsCount: (n: number) => `${n} / 300 ký tự`,
    hashtags: "Hashtag",
    hashtagsHelp: "Ngăn cách bằng dấu cách. Tối đa 12 thẻ; dấu # được tự thêm vào.",
    visualIdea: "Ý tưởng hình ảnh",
    bestTime: "Giờ đăng đẹp nhất",
    cta: "Lời kêu gọi hành động",
    emptyError: (label: string) => `${label} không được để trống.`,
    saveError: "Không lưu được thay đổi. Vui lòng thử lại.",
    saveChanges: "Lưu thay đổi",
  },
};

export function getContentDictionary(locale: Locale): ContentDictionary {
  return locale === "vi" ? vi : en;
}
