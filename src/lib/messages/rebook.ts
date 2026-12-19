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
    submit: "Import clients",
    submitting: "Importing…",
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
    submit: "Nhập khách",
    submitting: "Đang nhập…",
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
