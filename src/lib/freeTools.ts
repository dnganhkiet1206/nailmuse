/**
 * Honest labeling for the public free tools.
 *
 * These tools run entirely in the browser from ready-made template banks:
 * the owner picks a goal, the tool fills in the salon name/city/service and
 * rotates ("shuffles") pre-written variants. They do NOT call live AI —
 * there is no public AI endpoint, so nothing here spends an AI key or sends
 * the owner's inputs to a provider. Live AI writing, when an AI key is
 * configured, is an in-app feature for signed-in accounts (see src/lib/ai.ts,
 * env-gated with template fallback). Copy must never promise AI on these
 * pages; if a public AI endpoint is ever added it needs auth or a captcha,
 * per-IP rate limits and a hard daily spend cap first, and this copy must
 * change in the same PR.
 */
export const FREE_TOOL_TEMPLATE_NOTE = {
  en: "How this free tool works: it uses ready-made templates written in advance, filled in with your salon details and rotated when you shuffle. It does not call live AI, and nothing you type leaves your browser. AI-written content (when enabled) is inside the Polisha AI app for signed-in salons.",
  vi: "Công cụ miễn phí này hoạt động thế nào: dùng mẫu câu viết sẵn, điền thông tin tiệm của bạn và xoay vòng khi bạn bấm trộn. Công cụ không gọi AI trực tiếp và nội dung bạn nhập không rời khỏi trình duyệt. Nội dung do AI viết (khi được bật) nằm trong app Polisha AI cho tiệm đã đăng nhập.",
} as const;

export const FREE_TOOL_CALCULATOR_NOTE = {
  en: "How this free calculator works: simple arithmetic on the numbers you enter, done in your browser. It is not AI and nothing you type leaves your browser.",
  vi: "Máy tính miễn phí này hoạt động thế nào: chỉ tính toán đơn giản từ số bạn nhập, ngay trong trình duyệt. Đây không phải AI và nội dung bạn nhập không rời khỏi trình duyệt.",
} as const;
