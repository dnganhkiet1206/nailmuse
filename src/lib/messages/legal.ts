import type { Locale } from "../i18n";

const en = {
  backHome: "← Back to home",
  eyebrow: "Legal",
  lastUpdated: (date: string) => `Last updated: ${date}`,
  templateNoticeLead: "Template notice:",
  templateNotice:
    "this page is a plain-language starting point, not legal advice. Before launching publicly, have a qualified attorney review it and replace the placeholders with your legal business name, mailing address and contact email.",
  viNote:
    "Bản tiếng Anh của trang pháp lý này là bản chính thức. Bản dịch tiếng Việt chưa có; nếu bạn cần hỗ trợ đọc hiểu, hãy liên hệ đội ngũ Polisha AI.",
  seeAlso: "See also:",
  terms: "Terms of Service",
  privacy: "Privacy Policy",
  updatedDefault: "December 18, 2026",
};

export type LegalDictionary = typeof en;

const vi: LegalDictionary = {
  backHome: "← Về trang chủ",
  eyebrow: "Pháp lý",
  lastUpdated: (date: string) => `Cập nhật lần cuối: ${date}`,
  templateNoticeLead: "Lưu ý mẫu:",
  templateNotice:
    "trang này chỉ là điểm khởi đầu bằng ngôn ngữ dễ hiểu, không phải tư vấn pháp lý. Trước khi ra mắt công khai, hãy nhờ luật sư có chuyên môn rà soát và thay các chỗ trống bằng tên doanh nghiệp, địa chỉ liên hệ và email chính thức của bạn.",
  viNote:
    "Bản tiếng Anh của trang pháp lý này là bản chính thức. Bản tiếng Việt chỉ hỗ trợ đọc hiểu cơ bản; khi có khác biệt, bản tiếng Anh được ưu tiên.",
  seeAlso: "Xem thêm:",
  terms: "Điều khoản dịch vụ",
  privacy: "Chính sách quyền riêng tư",
  updatedDefault: "18 tháng 12, 2026",
};

export function getLegalDictionary(locale: Locale): LegalDictionary {
  return locale === "vi" ? vi : en;
}
