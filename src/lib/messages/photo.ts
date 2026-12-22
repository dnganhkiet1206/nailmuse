import type { Locale } from "../i18n";

// UI copy for the photo → caption tool. English is the source of truth; `vi`
// must match its shape exactly. The generated caption stays English.
const en = {
  sectionLabel: "Photo to caption",
  title: "Photo → caption",
  body: "Finished a set? Add the photo and Polisha AI writes the caption for it. Your photo is not stored.",
  addPhoto: "Add photo",
  previewAlt: "Your finished set",
  uploadAria: "Upload a photo of the finished set",
  noteLabel: "Anything to mention? (optional)",
  notePlaceholder: "e.g. almond chrome, done by Mai",
  submit: "Write caption from photo",
  submitting: "Writing your caption…",
  copy: "Copy caption",
  errors: {
    badType: "Please choose a JPG, PNG, WebP or iPhone HEIC photo.",
    tooLarge: "Photo must be under 8 MB.",
    converting: "Converting iPhone photo…",
    unreadable: "That photo could not be read. Try another one.",
    fallback: "Something went wrong. Please try again.",
    network: "Network error. Check your connection and try again.",
  },
};

export type PhotoDictionary = typeof en;

const vi: PhotoDictionary = {
  sectionLabel: "Ảnh thành caption",
  title: "Ảnh → caption",
  body: "Làm xong một bộ móng? Thêm ảnh vào, Polisha AI viết caption cho ảnh đó. Ảnh của bạn không bị lưu lại.",
  addPhoto: "Thêm ảnh",
  previewAlt: "Bộ móng đã hoàn thành của bạn",
  uploadAria: "Tải ảnh bộ móng đã hoàn thành lên",
  noteLabel: "Muốn nhắc thêm gì không? (không bắt buộc)",
  notePlaceholder: "VD: hạnh nhân ánh kim, thợ Mai làm",
  submit: "Viết caption từ ảnh",
  submitting: "Đang viết caption…",
  copy: "Sao chép caption",
  errors: {
    badType: "Hãy chọn ảnh JPG, PNG, WebP hoặc ảnh HEIC từ iPhone.",
    tooLarge: "Ảnh phải dưới 8 MB.",
    converting: "Đang chuyển đổi ảnh iPhone…",
    unreadable: "Không đọc được ảnh này. Hãy thử ảnh khác.",
    fallback: "Đã có lỗi xảy ra. Vui lòng thử lại.",
    network: "Lỗi mạng. Kiểm tra kết nối rồi thử lại.",
  },
};

export function getPhotoDictionary(locale: Locale): PhotoDictionary {
  return locale === "vi" ? vi : en;
}
