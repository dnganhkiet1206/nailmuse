import type { Locale } from "../i18n";

// UI copy for the one-tap seasonal week strip. English is the source of
// truth; `vi` must match its shape exactly. Season prompts sent to the AI and
// the generated captions stay English for US clients.
const en = {
  sectionLabel: "Seasonal campaigns",
  eyebrow: "Booked-out seasons start early",
  title: "One-tap seasonal week",
  body: "The next money seasons for nail salons. One tap writes a 7-post week that gets clients booking before your chairs fill.",
  writing: "Writing…",
  donePrefix: (name: string) => `Your ${name} week is ready in the `,
  libraryLink: "Library",
  doneSuffix: ".",
  seasons: {
    januaryRefresh: "January refresh",
    valentines: "Valentine's Day",
    springBreak: "Spring break",
    mothersDay: "Mother's Day",
    prom: "Prom & graduation",
    summer: "Summer",
    fourthOfJuly: "Fourth of July",
    laborDay: "Labor Day",
    memorialDay: "Memorial Day",
    fathersDay: "Father's Day",
    backToSchool: "Back to school",
    halloween: "Halloween",
    thanksgiving: "Thanksgiving",
    christmas: "Christmas & New Year",
  },
  errors: {
    fallback: "Something went wrong. Please try again.",
    network: "Network error. Check your connection and try again.",
  },
};

export type SeasonalDictionary = typeof en;

const vi: SeasonalDictionary = {
  sectionLabel: "Chiến dịch theo mùa",
  eyebrow: "Mùa kín lịch bắt đầu từ sớm",
  title: "Tuần theo mùa trong một lần bấm",
  body: "Những dịp khách hay đi làm móng sắp tới. Một lần bấm là có tuần 7 bài đăng giúp khách đặt lịch trước khi tiệm kín chỗ.",
  writing: "Đang viết…",
  donePrefix: (name: string) => `Tuần ${name} đã sẵn sàng trong `,
  libraryLink: "Thư viện",
  doneSuffix: ".",
  seasons: {
    januaryRefresh: "Tháng 1 vắng khách",
    valentines: "Valentine",
    springBreak: "Nghỉ xuân",
    mothersDay: "Ngày của Mẹ",
    prom: "Prom & tốt nghiệp",
    summer: "Mùa hè",
    fourthOfJuly: "Lễ Fourth of July",
    laborDay: "Lễ Labor Day",
    memorialDay: "Lễ Memorial Day",
    fathersDay: "Ngày của Cha",
    backToSchool: "Tựu trường",
    halloween: "Halloween",
    thanksgiving: "Lễ Tạ ơn",
    christmas: "Giáng sinh & Năm mới",
  },
  errors: {
    fallback: "Đã có lỗi xảy ra. Vui lòng thử lại.",
    network: "Lỗi mạng. Kiểm tra kết nối rồi thử lại.",
  },
};

export function getSeasonalDictionary(locale: Locale): SeasonalDictionary {
  return locale === "vi" ? vi : en;
}
