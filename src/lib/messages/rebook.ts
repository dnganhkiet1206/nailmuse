import type { Locale } from "../i18n";

// UI copy for Rebook reminders and the client list. English is the source of
// truth; `vi` must match its shape exactly. Client names, services, dates and
// the reminder texts themselves keep the data as entered / written (English).
const en = {
  header: {
    eyebrow: "Rebook reminders",
    title: "Bring clients back before they drift",
    body: "Gel and acrylic clients are due every 2–3 weeks. Add a client once; Polisha AI tells you who is due and writes the reminder text.",
    dueNow: (count: number) =>
      count === 1 ? "1 client is due now." : `${count} clients are due now.`,
  },
  add: {
    aria: "Add a client",
    title: "Add a client",
    name: "Name",
    namePlaceholder: "Jessica M.",
    service: "Service",
    servicePlaceholder: "Gel-X fill",
    lastVisit: "Last visit",
    cycle: "Remind after",
    cycleOptions: {
      twoWeeks: "2 weeks",
      threeWeeks: "3 weeks",
      fourWeeks: "4 weeks",
    },
    submit: "Add client",
    submitting: "Adding…",
    error: "Could not add that client.",
  },
  import: {
    aria: "Import clients",
    title: "Already have a client list?",
    lead: "Paste it here — one client per line, like",
    example: "Jessica M., Gel-X fill, 2026-11-26",
    rest: ". Dates are optional; names alone work too. Or choose a CSV file exported from your booking app.",
    textareaAria: "Paste your client list",
    placeholder: "Jessica M., Gel-X fill, 2026-11-26\nAnna, acrylic, 12/01/2026\nMaria",
    submit: "Preview import",
    submitting: "Checking…",
    confirm: (count: number) =>
      count > 0
        ? `Confirm import (${count} new client${count === 1 ? "" : "s"})`
        : "Apply consent updates",
    confirming: "Importing…",
    cancelPreview: "Edit list",
    previewTitle: "Check before importing — nothing is saved yet",
    previewSummary: (valid: number, duplicate: number, error: number) =>
      `${valid} new · ${duplicate} duplicate${duplicate === 1 ? "" : "s"} skipped · ${error} error${error === 1 ? "" : "s"}`,
    statusValid: "New",
    statusDuplicate: "Duplicate — skipped",
    statusError: "Error — skipped",
    line: (line: number) => `Line ${line}`,
    reasons: {
      missing_name: "No client name found",
      unclosed_quote: "A quoted field is missing its closing quote",
      too_many: "Over the 500-client import limit",
    },
    warnings: {
      date_missing: "No visit date — today will be used",
      date_invalid: "Date not usable — today will be used",
      no_phone: "No phone number",
      email_invalid: "Email not usable — left blank",
      consent_without_contact: "Consent confirmed but no contact for that channel",
      consent_time_invalid: "Consent time not usable — time left blank",
      consent_channel_ambiguous: "Consent given but channel unclear — kept pending, not confirmed",
      consent_confirmed_without_time: "Confirmed consent without a date — kept pending until verified",
    },
    consentNote:
      "Importing a phone or email is not opt-in. Consent is only recorded when your file has explicit consent columns (consent_sms / consent_email); opt-outs in the file always win.",
    consentLine: (sms: string, email: string) =>
      `SMS consent: ${sms} · Email consent: ${email}`,
    consentStatus: {
      confirmed: "confirmed",
      pending: "pending",
      opted_out: "opted out",
      unknown: "not recorded",
    } as Record<string, string>,
    consentEffects: {
      new: "",
      consent_updates: "Already on your list — consent will be updated from the file",
      opt_out_applies: "Already on your list — opt-out from the file will be applied",
      opt_out_kept: "Already opted out — kept opted out, file cannot undo it",
      no_change: "Already on your list — nothing changes",
    } as Record<string, string>,
    consentUpdates: (count: number) =>
      count === 1
        ? "1 existing client’s consent will update."
        : `${count} existing clients’ consent will update.`,
    exportCsv: "Export clients CSV",
    exportHint: "Includes email + SMS/email consent. Re-importing it changes nothing.",
    truncated: "Showing the first rows only — counts above cover the whole list.",
    chooseFile: "Choose CSV file",
    failed: "Import failed. Please try again.",
    imported: (imported: number, duplicates: number) =>
      `Imported ${imported} client${imported === 1 ? "" : "s"}` +
      (duplicates ? `, skipped ${duplicates} already on your list` : "") +
      ".",
  },
  list: {
    empty:
      "No clients yet. Add today’s clients while they are in the chair — in 3 weeks Polisha AI will remind you to bring them back.",
    overdue: (days: number) => `${days}d overdue`,
    dueToday: "Due today",
    dueIn: (days: number) => `Due in ${days}d`,
    lastVisit: (date: string) => `last visit ${date}`,
    due: (date: string) => `due ${date}`,
    reminded: "· reminded",
    writeReminder: "Write reminder",
    writing: "Writing…",
    copyText: "Copy text",
    markReminded: "Mark reminded",
    booked: "Booked ✓",
    remove: "Remove",
  },
  segments: {
    aria: "Client segments",
    channelAria: "Consent channel",
    sms: "SMS",
    email: "Email",
    all: "All clients",
    newConsent: "Newly consented",
    dueSoon: "Due soon",
    winBack: "Overdue — win back",
    noConsent: "No consent yet",
    hint: "Marketing segments only include clients who confirmed consent on the selected channel and were not reminded in the last 7 days.",
    noConsentHint:
      "Invite these clients with the join QR or counter card above. Do not send marketing until they confirm consent — clients who opted out are not shown here.",
    empty: "No clients in this segment right now.",
  },
  footer:
    "Only text clients who agreed to hear from your salon. Client details stay in your account and are included in your data export.",
  errors: {
    network: "Network error. Check your connection and try again.",
    actionFailed: "That action didn’t go through. Please try again.",
  },
};

export type RebookDictionary = typeof en;

const vi: RebookDictionary = {
  header: {
    eyebrow: "Nhắc khách quay lại",
    title: "Kéo khách quay lại trước khi họ quên tiệm",
    body: "Khách sơn gel và acrylic thường quay lại mỗi 2–3 tuần. Thêm khách một lần; Polisha AI báo ai đến hạn và viết sẵn tin nhắn nhắc.",
    dueNow: (count: number) => `${count} khách đang đến hạn.`,
  },
  add: {
    aria: "Thêm khách",
    title: "Thêm khách",
    name: "Tên khách",
    namePlaceholder: "Jessica M.",
    service: "Dịch vụ",
    servicePlaceholder: "Gel-X fill",
    lastVisit: "Lần đến gần nhất",
    cycle: "Nhắc sau",
    cycleOptions: {
      twoWeeks: "2 tuần",
      threeWeeks: "3 tuần",
      fourWeeks: "4 tuần",
    },
    submit: "Thêm khách",
    submitting: "Đang thêm…",
    error: "Chưa thêm được khách này.",
  },
  import: {
    aria: "Nhập danh sách khách",
    title: "Đã có sẵn danh sách khách?",
    lead: "Dán vào đây — mỗi dòng một khách, ví dụ",
    example: "Jessica M., Gel-X fill, 2026-11-26",
    rest: ". Ngày không bắt buộc; chỉ cần tên cũng được. Hoặc chọn file CSV xuất từ phần mềm đặt lịch của tiệm.",
    textareaAria: "Dán danh sách khách của bạn",
    placeholder: "Jessica M., Gel-X fill, 2026-11-26\nAnna, acrylic, 12/01/2026\nMaria",
    submit: "Xem trước khi nhập",
    submitting: "Đang kiểm tra…",
    confirm: (count: number) =>
      count > 0 ? `Xác nhận nhập (${count} khách mới)` : "Áp dụng cập nhật đồng ý",
    confirming: "Đang nhập…",
    cancelPreview: "Sửa danh sách",
    previewTitle: "Kiểm tra trước khi nhập — chưa lưu gì cả",
    previewSummary: (valid: number, duplicate: number, error: number) =>
      `${valid} khách mới · bỏ qua ${duplicate} dòng trùng · ${error} dòng lỗi`,
    statusValid: "Khách mới",
    statusDuplicate: "Trùng — bỏ qua",
    statusError: "Lỗi — bỏ qua",
    line: (line: number) => `Dòng ${line}`,
    reasons: {
      missing_name: "Không tìm thấy tên khách",
      unclosed_quote: "Một trường trong ngoặc kép thiếu dấu đóng ngoặc",
      too_many: "Vượt giới hạn nhập 500 khách",
    },
    warnings: {
      date_missing: "Thiếu ngày đến — sẽ dùng ngày hôm nay",
      date_invalid: "Ngày không dùng được — sẽ dùng ngày hôm nay",
      no_phone: "Thiếu số điện thoại",
      email_invalid: "Email không dùng được — để trống",
      consent_without_contact: "Đã đồng ý nhưng thiếu thông tin liên hệ của kênh đó",
      consent_time_invalid: "Thời gian đồng ý không dùng được — để trống thời gian",
      consent_channel_ambiguous: "Có đồng ý nhưng chưa rõ kênh — giữ chờ xác nhận, chưa tính là đã đồng ý",
      consent_confirmed_without_time: "Đồng ý nhưng thiếu ngày — giữ chờ xác nhận tới khi kiểm chứng",
    },
    consentNote:
      "Nhập số điện thoại hay email không phải là khách đã đồng ý. Đồng ý chỉ được ghi khi file có cột đồng ý rõ ràng (consent_sms / consent_email); khách đã từ chối trong file luôn được giữ từ chối.",
    consentLine: (sms: string, email: string) =>
      `Đồng ý SMS: ${sms} · Đồng ý email: ${email}`,
    consentStatus: {
      confirmed: "đã đồng ý",
      pending: "chờ xác nhận",
      opted_out: "đã từ chối",
      unknown: "chưa ghi nhận",
    },
    consentEffects: {
      new: "",
      consent_updates: "Đã có trong danh sách — sẽ cập nhật đồng ý theo file",
      opt_out_applies: "Đã có trong danh sách — sẽ áp dụng từ chối trong file",
      opt_out_kept: "Khách đã từ chối — giữ nguyên từ chối, file không gỡ được",
      no_change: "Đã có trong danh sách — không thay đổi gì",
    },
    consentUpdates: (count: number) =>
      `Đồng ý của ${count} khách đã có sẽ được cập nhật.`,
    exportCsv: "Xuất CSV khách",
    exportHint: "Gồm email + đồng ý SMS/email. Nhập lại file này không làm thay đổi gì.",
    truncated: "Chỉ hiện các dòng đầu — số đếm ở trên tính toàn bộ danh sách.",
    chooseFile: "Chọn file CSV",
    failed: "Nhập thất bại. Vui lòng thử lại.",
    imported: (imported: number, duplicates: number) =>
      `Đã nhập ${imported} khách` +
      (duplicates ? `, bỏ qua ${duplicates} khách đã có trong danh sách` : "") +
      ".",
  },
  list: {
    empty:
      "Chưa có khách nào. Thêm khách ngay khi họ còn ngồi làm móng — 3 tuần nữa Polisha AI sẽ nhắc bạn mời họ quay lại.",
    overdue: (days: number) => `Trễ ${days} ngày`,
    dueToday: "Đến hạn hôm nay",
    dueIn: (days: number) => `Còn ${days} ngày`,
    lastVisit: (date: string) => `lần cuối ${date}`,
    due: (date: string) => `đến hạn ${date}`,
    reminded: "· đã nhắc",
    writeReminder: "Viết tin nhắn nhắc",
    writing: "Đang viết…",
    copyText: "Sao chép tin nhắn",
    markReminded: "Đánh dấu đã nhắc",
    booked: "Đã đặt lịch ✓",
    remove: "Xoá",
  },
  segments: {
    aria: "Nhóm khách",
    channelAria: "Kênh đồng ý",
    sms: "SMS",
    email: "Email",
    all: "Tất cả khách",
    newConsent: "Mới đồng ý",
    dueSoon: "Sắp đến kỳ",
    winBack: "Quá kỳ — kéo lại",
    noConsent: "Chưa đồng ý marketing",
    hint: "Nhóm marketing chỉ gồm khách đã xác nhận đồng ý ở kênh đã chọn và chưa được nhắc trong 7 ngày qua.",
    noConsentHint:
      "Mời nhóm này bằng mã QR / thẻ quầy ở trên. Chưa gửi marketing khi họ chưa xác nhận đồng ý — khách đã từ chối (opt-out) không hiện ở đây.",
    empty: "Hiện chưa có khách nào trong nhóm này.",
  },
  footer:
    "Chỉ nhắn cho khách đã đồng ý nhận tin từ tiệm. Thông tin khách nằm trong tài khoản của bạn và có trong file xuất dữ liệu.",
  errors: {
    network: "Lỗi mạng. Kiểm tra kết nối rồi thử lại.",
    actionFailed: "Thao tác chưa thành công. Vui lòng thử lại.",
  },
};

export function getRebookDictionary(locale: Locale): RebookDictionary {
  return locale === "vi" ? vi : en;
}
