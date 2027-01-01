import type { Locale } from "../i18n";

// Shared UI vocabulary and helpers used across app screens. English is the
// source of truth; `vi` must match its shape exactly.
const en = {
  actions: {
    cancel: "Cancel",
    close: "Close",
    save: "Save",
    saving: "Saving…",
    saved: "Saved",
    edit: "Edit",
    delete: "Delete",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Copy failed — select text manually",
    undo: "Undo",
    tryAgain: "Try again",
    back: "Back",
    loading: "Loading…",
  },
  errors: {
    network: "Network error. Please try again.",
    generic: "Something went wrong. Please try again.",
  },
  vocab: {
    goals: {
      more_bookings: "More bookings",
      fill_slow_days: "Fill slow days",
      grow_instagram: "Grow on social media",
      win_back: "Win back lapsed clients",
      holiday: "Holiday / seasonal promo",
    },
    tones: {
      friendly: "Warm & friendly",
      luxury: "Luxury & polished",
      playful: "Fun & playful",
      minimal: "Clean & minimal",
    },
    campaignTypes: {
      slow_day: "Fill a slow day",
      win_back: "Win back lapsed clients",
      rebook: "Remind regulars to rebook",
      review_request: "Ask for Google reviews",
      holiday: "Holiday / seasonal promo",
      new_service: "Announce a new service",
      referral: "Refer-a-friend offer",
      cancellation_fill: "Fill a cancelled slot",
      birthday: "Birthday treat",
      january_prebook: "Fill January (pre-book now)",
      valentine_prebook: "Fill Valentine's week (pre-book)",
      price_increase: "Announce a price update",
      first_visit_followup: "First-visit follow-up",
      tech_spotlight: "Introduce a new tech",
      add_on_upsell: "Add-on upsell (raise the ticket)",
      hours_update: "Hours update / closure & reopening",
      group_party: "Group & party bookings",
      mothers_day_prebook: "Fill Mother's Day week (pre-book)",
      appointment_confirmation: "Confirm appointments (cut no-shows)",
      service_recovery: "Fix it & keep the client",
      tet_valentine: "Tet → Valentine double peak",
      tax_refund: "Tax-refund season upgrade",
      prom_prebook: "Fill prom season (group bookings)",
      graduation_prebook: "Fill graduation season (family bookings)",
      summer_pedicure: "Fill summer pedicure season (sandal season)",
      back_to_school: "Fill back-to-school season (routine reset)",
      halloween_prebook: "Fill Halloween season (spooky-cute + fall)",
      thanksgiving_prebook: "Fill Thanksgiving week (fall set + December lock)",
      christmas_prebook: "Fill Christmas week (holiday book + December pair)",
      new_year_prebook: "Fill New Year's week (last chairs + January)",
      spring_break_prebook: "Fill spring break season (pre-trip set + refresh)",
      fourth_of_july_prebook: "Fill Fourth of July week (holiday set + refresh)",
      labor_day_prebook: "Fill Labor Day weekend (last summer + September routine)",
      memorial_day_prebook: "Fill Memorial Day weekend (first summer set + summer routine)",
      fathers_day_prebook: "Fill Father's Day weekend (dad-and-me chairs + dad's next visit)",
      standing_appointment: "Standing appointment (same chair, same time, every cycle)",
      aftercare: "Aftercare (make the set last, book the return)",
      walkin_wait: "Walk-in wait (keep the client at your door)",
      tech_callout: "Tech call-out rescue (save today's book)",
      late_arrival: "Late arrival rescue (keep the day on time)",
      no_show: "No-show rescue (rebook the missed chair)",
      running_behind: "Running behind rescue (warn her before the wait)",
      double_booked: "Double-booked rescue (keep both clients)",
      weather_closure: "Weather closure rescue (snow day, keep the book)",
      fully_booked: "Fully booked capture (turned away today, booked tomorrow)",
      tech_vacation: "Tech vacation capture (away for weeks, book stays full)",
      tech_departure: "Tech departure rescue (she moved on, her book stays)",
      salon_move: "Salon move rescue (new door, same regulars)",
      salon_anniversary: "Salon anniversary thank-you (regulars first, quiet chairs full)",
      retail_take_home: "Take-home retail (sell the aftercare she already loves)",
      new_neighbor_welcome: "New neighbor welcome (win the new mover first)",
      just_engaged: "Just engaged (ring-ready set, bride captured early)",
      quinceanera: "Quinceañera court (dress-matched set, damas + mom side by side)",
      baby_shower: "Baby shower (mom-to-be + friends side by side)",
      team_appreciation: "Team appreciation (one organizer, weekday row)",
      competition_team: "Competition team (team + moms row, comp season)",
      job_interview: "Job interview / new job (interview-ready set, first-week rhythm)",
      healthcare_nails: "Healthcare / nurse-friendly nails (short, policy-first, shift rhythm)",
      mens_grooming: "Men's grooming (first visit, weekday rhythm, event-ready)",
      senior_weekday: "Senior weekday (calm midday chair, bring a friend, family visit)",
      snowbird_season: "Snowbird season (arrival week, season rhythm, visiting guests)",
      vacation_trip: "Vacation trip (before you go, travel buddies, welcome home)",
      new_mom_reset: "New mom reset (first quiet hour, bring your person, back to rhythm)",
      college_campus: "College campus (back to campus, roommates row, semester rhythm)",
      game_day: "Game day (party-ready set, watch-party row, after-game reset)",
      galentine_party: "Galentine's party (organizer books the row, matching accent, March refresh)",
      mardi_gras: "Mardi Gras / Carnival (season set, parade row, Valentine refresh)",
    },
    feedback: {
      yes: "Yes, I'd use it",
      edit: "Needs big edits",
      no: "No",
    },
    kinds: {
      post: "Social post",
      campaign: "Campaign",
      reply: "Review reply",
    },
  },
};

export type CommonDictionary = typeof en;

const vi: CommonDictionary = {
  actions: {
    cancel: "Huỷ",
    close: "Đóng",
    save: "Lưu",
    saving: "Đang lưu…",
    saved: "Đã lưu",
    edit: "Sửa",
    delete: "Xoá",
    copy: "Sao chép",
    copied: "Đã sao chép",
    copyFailed: "Sao chép thất bại — hãy chọn văn bản thủ công",
    undo: "Hoàn tác",
    tryAgain: "Thử lại",
    back: "Quay lại",
    loading: "Đang tải…",
  },
  errors: {
    network: "Lỗi mạng. Vui lòng thử lại.",
    generic: "Đã có lỗi xảy ra. Vui lòng thử lại.",
  },
  vocab: {
    goals: {
      more_bookings: "Thêm lượt đặt lịch",
      fill_slow_days: "Lấp ngày vắng khách",
      grow_instagram: "Tăng trưởng trên mạng xã hội",
      win_back: "Kéo khách cũ quay lại",
      holiday: "Khuyến mãi lễ / theo mùa",
    },
    tones: {
      friendly: "Ấm áp & thân thiện",
      luxury: "Sang trọng & chỉn chu",
      playful: "Vui tươi & tinh nghịch",
      minimal: "Gọn gàng & tối giản",
    },
    campaignTypes: {
      slow_day: "Lấp ngày vắng khách",
      win_back: "Kéo khách cũ quay lại",
      rebook: "Nhắc khách quen đặt lịch lại",
      review_request: "Mời khách đánh giá Google",
      holiday: "Khuyến mãi lễ / theo mùa",
      new_service: "Giới thiệu dịch vụ mới",
      referral: "Ưu đãi giới thiệu bạn bè",
      cancellation_fill: "Lấp lịch bị huỷ",
      birthday: "Quà sinh nhật cho khách",
      january_prebook: "Lấp lịch tháng 1 (đặt trước)",
      valentine_prebook: "Lấp lịch tuần Valentine (đặt trước)",
      price_increase: "Thông báo cập nhật giá",
      first_visit_followup: "Chăm khách lần đầu",
      tech_spotlight: "Giới thiệu thợ mới",
      add_on_upsell: "Bán thêm add-on (tăng hoá đơn)",
      hours_update: "Đổi giờ / đóng cửa & mở lại",
      group_party: "Đặt nhóm & tiệc",
      mothers_day_prebook: "Lấp tuần Mother's Day (đặt trước)",
      appointment_confirmation: "Xác nhận lịch hẹn (giảm khách không đến)",
      service_recovery: "Sửa lỗi & giữ khách",
      tet_valentine: "Đỉnh đôi Tết → Valentine",
      tax_refund: "Mùa hoàn thuế — mời nâng cấp",
      prom_prebook: "Mùa prom — đặt nhóm bạn",
      graduation_prebook: "Mùa tốt nghiệp — đặt ghế gia đình",
      summer_pedicure: "Mùa pedicure hè — mùa sandal",
      back_to_school: "Mùa tựu trường — chốt nhịp thường kỳ",
      halloween_prebook: "Mùa Halloween — spooky-cute + màu thu",
      thanksgiving_prebook: "Tuần Thanksgiving — set thu + chốt tháng 12",
      christmas_prebook: "Tuần Giáng sinh — mở sổ lễ + cặp tháng 12",
      new_year_prebook: "Tuần năm mới — ghế cuối năm + tháng 1",
      spring_break_prebook: "Mùa spring break — set trước chuyến đi + refresh",
      fourth_of_july_prebook: "Tuần Fourth of July — set lễ + refresh",
      labor_day_prebook: "Cuối tuần Labor Day — cuối hè + nhịp tháng 9",
      memorial_day_prebook: "Cuối tuần Memorial Day — set hè đầu tiên + nhịp hè",
      fathers_day_prebook: "Cuối tuần Ngày của Cha — ghế cha con + lần tới của ba",
      standing_appointment: "Lịch cố định — cùng ghế, cùng giờ, mỗi chu kỳ",
      aftercare: "Chăm sóc sau làm — giữ set bền, chốt lượt về",
      walkin_wait: "Khách walk-in chờ — giữ khách ngay tại cửa",
      tech_callout: "Thợ nghỉ đột xuất — cứu sổ lịch hôm nay",
      late_arrival: "Khách đến trễ — giữ cả ngày đúng giờ",
      no_show: "Khách không đến — chốt lại ghế đã lỡ",
      running_behind: "Tiệm chạy trễ — báo trước, khách khỏi chờ",
      double_booked: "Trùng lịch hai khách — giữ cả hai",
      weather_closure: "Đóng cửa vì bão tuyết — giữ nguyên sổ lịch",
      fully_booked: "Lịch đầy — khách bị từ chối hôm nay, chốt lịch ngày mai",
      tech_vacation: "Thợ nghỉ dài — khách quen vẫn giữ, sổ lịch vẫn đầy",
      tech_departure: "Thợ nghỉ việc — khách quen ở lại, sổ lịch vẫn đầy",
      salon_move: "Tiệm dời địa điểm — cửa mới, khách quen vẫn nguyên",
      salon_anniversary: "Kỷ niệm tiệm — khách quen nghe trước, ghế vắng kín lịch",
      retail_take_home: "Bán lẻ mang về nhà — dầu dưỡng, kem tay, mua lại đúng lúc",
      new_neighbor_welcome: "Chào hàng xóm mới — thắng khách mới chuyển tới trước",
      just_engaged: "Mới đính hôn — bộ móng khoe nhẫn, giữ cô dâu từ sớm",
      quinceanera: "Quinceañera — bộ móng khớp váy, damas và mẹ ngồi cạnh nhau",
      baby_shower: "Baby shower — mẹ bầu và bạn bè ngồi cạnh nhau",
      team_appreciation: "Team appreciation — một người tổ chức, kín hàng ghế ngày thường",
      competition_team: "Đội thi đấu — cả đội và các mẹ một hàng ghế, mùa giải",
      job_interview: "Phỏng vấn / việc mới — bộ móng sẵn sàng, tuần đầu thành nhịp quen",
      healthcare_nails: "Nhân viên y tế — móng ngắn đúng quy định, nhịp theo ca",
      mens_grooming: "Nam giới — lần đầu dễ dàng, nhịp ngày thường, sẵn sàng sự kiện",
      senior_weekday: "Khách senior ngày thường — ghế trưa yên tĩnh, rủ bạn, thăm gia đình",
      snowbird_season: "Khách trú đông — tuần mới tới, nhịp cả mùa, khách tới thăm",
      vacation_trip: "Du lịch — trước khi đi, bạn đồng hành, chào về nhà",
      new_mom_reset: "Mẹ mới — giờ yên tĩnh đầu tiên, rủ người thân, nhịp quen trở lại",
      college_campus: "Sinh viên — quay lại campus, hàng ghế bạn cùng phòng, nhịp cả học kỳ",
      game_day: "Ngày thi đấu — bộ sẵn sàng tiệc, hàng ghế xem chung, reset sau trận",
      galentine_party: "Galentine's — người tổ chức đặt cả hàng ghế, điểm nhấn chung, refresh tháng 3",
      mardi_gras: "Mardi Gras / Carnival — bộ đầu mùa, hàng ghế parade, refresh Valentine",
    },
    feedback: {
      yes: "Có, tôi sẽ dùng",
      edit: "Cần sửa nhiều",
      no: "Không",
    },
    kinds: {
      post: "Bài đăng",
      campaign: "Chiến dịch",
      reply: "Trả lời đánh giá",
    },
  },
};

const DICTIONARIES: Record<Locale, CommonDictionary> = { en, vi };

export function getCommonDictionary(locale: Locale): CommonDictionary {
  return DICTIONARIES[locale];
}

function lookup(locale: Locale, group: keyof CommonDictionary["vocab"], value: string): string {
  const table = getCommonDictionary(locale).vocab[group] as Record<string, string>;
  return table[value] ?? value;
}

export function goalText(locale: Locale, value: string): string {
  return lookup(locale, "goals", value);
}
export function toneText(locale: Locale, value: string): string {
  return lookup(locale, "tones", value);
}
export function campaignTypeText(locale: Locale, value: string): string {
  return lookup(locale, "campaignTypes", value);
}
export function feedbackText(locale: Locale, value: string): string {
  return lookup(locale, "feedback", value);
}
export function kindText(locale: Locale, value: string): string {
  return lookup(locale, "kinds", value);
}

// Server API routes return stable `error` codes plus an English `message`.
// The app shows the matching Vietnamese line when the UI is in VI; unknown
// or dynamic messages fall back to the server text (English) so no detail
// is lost.
const VI_MESSAGES: Record<string, string> = {
  "Invalid request.": "Yêu cầu không hợp lệ.",
  "Please enter a valid email address.": "Vui lòng nhập địa chỉ email hợp lệ.",
  "Please log in.": "Vui lòng đăng nhập.",
  "Please log in first.": "Vui lòng đăng nhập trước.",
  "Email and password are required.": "Vui lòng nhập email và mật khẩu.",
  "Email or password is incorrect.": "Email hoặc mật khẩu không đúng.",
  "Current password is incorrect.": "Mật khẩu hiện tại không đúng.",
  "Password changes are turned off in the demo workspace.":
    "Không thể đổi mật khẩu trong không gian demo.",
  "Email changes are turned off in the demo workspace.":
    "Không thể đổi email trong không gian demo.",
  "Email sending is not set up yet, so your account email can't be changed right now.":
    "Tính năng gửi email chưa được thiết lập nên hiện chưa đổi được email tài khoản.",
  "That is already your account email.":
    "Đó đã là email tài khoản của bạn rồi.",
  "This email change link is invalid or expired. Request a new one from Settings.":
    "Liên kết đổi email này không hợp lệ hoặc đã hết hạn. Hãy yêu cầu liên kết mới trong Cài đặt.",
  "That email now belongs to another account, so your email was not changed.":
    "Email đó giờ thuộc về tài khoản khác nên email của bạn chưa được đổi.",
  "Enter your current password.": "Vui lòng nhập mật khẩu hiện tại.",
  "New password must be different from your current password.":
    "Mật khẩu mới phải khác mật khẩu hiện tại.",
  "Enter your current password to delete your account.":
    "Nhập mật khẩu hiện tại để xoá tài khoản.",
  "Demo workspaces can't be deleted here. They're cleared automatically after 24 hours.":
    "Không thể xoá không gian demo tại đây. Không gian demo tự động được xoá sau 24 giờ.",
  "You have an active paid plan but billing is unreachable. Cancel it from Manage billing first, then delete.":
    "Tài khoản đang có gói trả phí nhưng không kết nối được thanh toán. Hãy huỷ gói trong Quản lý thanh toán trước, rồi xoá tài khoản.",
  "We could not cancel your subscription, so the account was not deleted. Cancel from Manage billing and try again.":
    "Không thể huỷ gói đăng ký nên tài khoản chưa bị xoá. Hãy huỷ trong Quản lý thanh toán rồi thử lại.",
  "An account with this email already exists. Try logging in.":
    "Email này đã có tài khoản. Hãy thử đăng nhập.",
  "Please use your salon's real email so you can recover your account.":
    "Vui lòng dùng email thật của tiệm để có thể khôi phục tài khoản.",
  "This verification link is invalid or expired.":
    "Liên kết xác minh này không hợp lệ hoặc đã hết hạn.",
  "This verification link is invalid or expired. Request a new one from the app.":
    "Liên kết xác minh này không hợp lệ hoặc đã hết hạn. Hãy yêu cầu liên kết mới trong ứng dụng.",
  "This reset link is invalid or expired.":
    "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.",
  "This reset link is invalid, expired, or already used.":
    "Liên kết đặt lại mật khẩu không hợp lệ, đã hết hạn hoặc đã được dùng.",
  "Password updated. Log in with your new password.":
    "Đã cập nhật mật khẩu. Hãy đăng nhập bằng mật khẩu mới.",
  "If an account exists for that email, a password reset link is on its way.":
    "Nếu email này có tài khoản, liên kết đặt lại mật khẩu đang được gửi tới.",
  "Email sending is not set up yet.": "Tính năng gửi email chưa được thiết lập.",
  "We couldn’t send the email right now. Please try again in a moment.":
    "Chưa gửi được email lúc này. Vui lòng thử lại sau giây lát.",
  "Password reset email is not set up yet. Please contact support to regain access.":
    "Tính năng gửi email đặt lại mật khẩu chưa được thiết lập. Vui lòng liên hệ hỗ trợ để lấy lại quyền truy cập.",
  "Too many attempts. Please wait a few minutes and try again.":
    "Bạn đã thử quá nhiều lần. Vui lòng đợi vài phút rồi thử lại.",
  "Booking link must start with http:// or https://":
    "Link đặt lịch phải bắt đầu bằng http:// hoặc https://",
  "A generation is already running. Wait for it to finish.":
    "Đang có một lượt tạo nội dung chạy dở. Vui lòng đợi hoàn tất.",
  "Star rating must be a whole number from 1 to 5.":
    "Số sao phải là số nguyên từ 1 đến 5.",
  "Please paste the review text (5–1200 characters).":
    "Vui lòng dán nội dung đánh giá (5–1200 ký tự).",
  "Please choose a valid channel.": "Vui lòng chọn kênh hợp lệ.",
  "Please choose a valid campaign type.": "Vui lòng chọn loại chiến dịch hợp lệ.",
  "Please choose a valid goal.": "Vui lòng chọn mục tiêu hợp lệ.",
  "Start date must be a valid date.": "Ngày bắt đầu phải là ngày hợp lệ.",
  "Days must be between 1 and 14.": "Số ngày phải từ 1 đến 14.",
  "Pick at least one platform.": "Vui lòng chọn ít nhất một nền tảng.",
  "Send a status or feedback value.": "Thiếu trạng thái hoặc đánh giá phản hồi.",
  "Status must be 'new' or 'used'.": "Trạng thái phải là 'new' hoặc 'used'.",
  "Feedback must be 'yes', 'edit', or 'no'.":
    "Phản hồi phải là 'yes', 'edit' hoặc 'no'.",
  "The headline or subject can't be empty.": "Tiêu đề không được để trống.",
  "The message can't be empty.": "Nội dung tin nhắn không được để trống.",
  "Hashtags must be a list or text.": "Hashtag phải là danh sách hoặc văn bản.",
  "Item not found.": "Không tìm thấy nội dung.",
  "Invalid item id.": "Mã nội dung không hợp lệ.",
  "You are already on this plan.": "Bạn đang dùng gói này rồi.",
  "You already have an active subscription. Use Manage billing to change plans — Stripe will prorate the difference.":
    "Bạn đã có gói đăng ký đang hoạt động. Dùng Quản lý thanh toán để đổi gói — Stripe sẽ tính chênh lệch theo tỷ lệ.",
  "Create a free account before choosing a paid plan.":
    "Hãy tạo tài khoản miễn phí trước khi chọn gói trả phí.",
  "Billing is not connected yet, so no card will be charged.":
    "Thanh toán chưa được kết nối nên bạn chưa bị trừ tiền.",
  "Billing is not connected yet.": "Thanh toán chưa được kết nối.",
  "Could not start checkout. Try again.":
    "Không thể bắt đầu thanh toán. Vui lòng thử lại.",
  "Could not open billing. Try again.":
    "Không thể mở trang thanh toán. Vui lòng thử lại.",
  "Choose the Starter or Pro plan.": "Hãy chọn gói Starter hoặc Pro.",
  "No billing account yet. Choose a paid plan first.":
    "Chưa có tài khoản thanh toán. Hãy chọn gói trả phí trước.",
  "Not found.": "Không tìm thấy.",
  "Tell us when the chairs are open, e.g. today 2–5pm.":
    "Cho biết lúc tiệm có ghế trống, ví dụ hôm nay 2–5 giờ chiều.",
  "Add the client's name and last visit date.":
    "Hãy nhập tên khách và ngày khách đến gần nhất.",
  "Client not found.": "Không tìm thấy khách.",
  "Google review link must start with http:// or https://":
    "Link đánh giá Google phải bắt đầu bằng http:// hoặc https://",
  "No client names found. One client per line works best.":
    "Không tìm thấy tên khách nào. Mỗi dòng một khách là dễ nhất.",
  "Paste your client list first.": "Hãy dán danh sách khách trước.",
  "Please choose a JPG, PNG, or WebP photo of the finished set.":
    "Hãy chọn ảnh JPG, PNG hoặc WebP của bộ móng đã hoàn thành.",
  "Please choose a JPG, PNG, WebP or iPhone HEIC photo of the finished set.":
    "Hãy chọn ảnh JPG, PNG, WebP hoặc ảnh HEIC từ iPhone của bộ móng đã hoàn thành.",
  "Photo must be under 8 MB.": "Ảnh phải dưới 8 MB.",
  "Use a JPG, PNG, WebP or iPhone HEIC photo under 8 MB.":
    "Hãy dùng ảnh JPG, PNG, WebP hoặc HEIC của iPhone dưới 8 MB.",
  "That HEIC photo could not be read. Try another photo.":
    "Không đọc được ảnh HEIC này. Hãy thử ảnh khác.",
  "Photo conversion is busy. Try again in a few seconds.":
    "Đang bận chuyển đổi ảnh. Thử lại sau vài giây nhé.",
  "That file is not a valid photo.": "File đó không phải ảnh hợp lệ.",
  "Please choose an iPhone HEIC photo.": "Hãy chọn ảnh HEIC từ iPhone.",
  "Please choose a photo first.": "Hãy chọn ảnh trước nhé.",
  "No new clients to import. Check the preview for duplicates or errors.":
    "Không có khách mới để nhập. Kiểm tra bản xem trước để thấy dòng trùng hoặc lỗi.",
  "That item was not found.": "Không tìm thấy nội dung đó.",
};

function normalizeMessage(message: string): string {
  return message.replace(/[’‘]/g, "'").trim();
}

// Template/AI fallback notices returned by the generate endpoints. They are
// informational (not errors), so they get their own lookup.
const VI_NOTICES: Record<string, string> = {
  "Written with Polisha AI's built-in nail salon templates. Every line is editable before you post.":
    "Được viết bằng mẫu soạn sẵn cho tiệm nail của Polisha AI. Bạn có thể sửa mọi dòng trước khi đăng.",
  "Live AI writing was unavailable just now, so we used built-in templates instead. You can edit every line before posting.":
    "Tính năng viết bằng AI trực tiếp lúc này không khả dụng nên chúng tôi dùng mẫu soạn sẵn thay thế. Bạn có thể sửa mọi dòng trước khi đăng.",
  "Live AI writing was unavailable or didn't pass our safety check just now, so we used a safe built-in template instead. You can edit it before posting.":
    "Tính năng viết bằng AI trực tiếp lúc này không khả dụng hoặc chưa vượt qua bước kiểm tra an toàn nên chúng tôi dùng mẫu an toàn có sẵn thay thế. Bạn có thể sửa lại trước khi đăng.",
};

/** Localizes a known informational generation notice for display. */
export function noticeText(locale: Locale, notice: string): string {
  if (locale === "en") return notice;
  const trimmed = notice.trim();
  return VI_NOTICES[normalizeMessage(trimmed)] ?? trimmed;
}

export interface ApiErrorPayload {
  error?: string;
  message?: string;
}

/** Localizes a failed API response for display in the current UI language. */
export function apiErrorText(
  locale: Locale,
  data: ApiErrorPayload | null | undefined,
  fallback: string,
): string {
  const message = data?.message?.trim();
  if (locale === "en") return message || fallback;
  if (!message) return fallback;

  const normalized = normalizeMessage(message);
  const exact = VI_MESSAGES[normalized];
  if (exact) return exact;

  const passwordMin = normalized.match(/^(?:New password|Password) must be at least (\d+) characters\.$/);
  if (passwordMin) return `Mật khẩu phải có ít nhất ${passwordMin[1]} ký tự.`;
  const passwordMax = normalized.match(/^(?:New password|Password) must be at most (\d+) characters\.$/);
  if (passwordMax) return `Mật khẩu tối đa ${passwordMax[1]} ký tự.`;

  const limit = normalized.match(
    /^You've used all (\d+) generations this month on the (\w+) plan\. Upgrade to keep creating\.$/,
  );
  if (limit) {
    return `Bạn đã dùng hết ${limit[1]} lượt trong tháng này ở gói ${limit[2]}. Nâng cấp để tiếp tục tạo nội dung.`;
  }

  return message || fallback;
}
