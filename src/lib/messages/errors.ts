import type { Locale } from "../i18n";

const en = {
  loading: "Loading",
  notFound: {
    title: "This page took a nail break",
    body: "We couldn’t find the page you were looking for. Head back home or open your workspace to keep creating.",
    home: "Back to home",
    workspace: "Open workspace",
  },
  rootError: {
    eyebrow: "Something went wrong",
    title: "We hit a snag on our side",
    body: "Your salon data is safe. Try again — if it keeps happening, go back home and reload the page.",
    retry: "Try again",
    home: "Back to home",
  },
  appError: {
    eyebrow: "Something went wrong",
    title: "That page hit a snag",
    body: "Your saved content is safe. Try loading the page again — if it keeps failing, head back to the overview.",
    retry: "Try again",
    back: "Back to overview",
  },
};

export type ErrorsDictionary = typeof en;

const vi: ErrorsDictionary = {
  loading: "Đang tải",
  notFound: {
    title: "Trang này đang tạm nghỉ làm móng",
    body: "Chúng tôi không tìm thấy trang bạn cần. Hãy về trang chủ hoặc mở không gian làm việc để tiếp tục tạo nội dung.",
    home: "Về trang chủ",
    workspace: "Mở không gian làm việc",
  },
  rootError: {
    eyebrow: "Đã có lỗi xảy ra",
    title: "Có trục trặc từ phía chúng tôi",
    body: "Dữ liệu tiệm của bạn vẫn an toàn. Hãy thử lại — nếu vẫn lỗi, quay về trang chủ và tải lại trang.",
    retry: "Thử lại",
    home: "Về trang chủ",
  },
  appError: {
    eyebrow: "Đã có lỗi xảy ra",
    title: "Trang này gặp trục trặc",
    body: "Nội dung đã lưu của bạn vẫn an toàn. Hãy thử tải lại trang — nếu vẫn lỗi, quay về trang tổng quan.",
    retry: "Thử lại",
    back: "Về trang tổng quan",
  },
};

export function getErrorsDictionary(locale: Locale): ErrorsDictionary {
  return locale === "vi" ? vi : en;
}
