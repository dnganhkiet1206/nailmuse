import type { Locale } from "../i18n";
import type { GrowthBrief } from "../growthBrief";

const money = (cents: number) =>
  `$${Math.round(cents / 100).toLocaleString("en-US")}`;

const en = {
  brief: {
    label: "Daily Growth Brief",
    opportunity: "Today's opportunity",
    segment: "Who it's for",
    campaign: "Suggested campaign",
    estimateLabel: "Estimate",
    estimateNote:
      "Estimate only, not a promise — based on the average ticket you set. Nothing is sent or posted automatically; you review first.",
    estimateMissingTicket:
      "Set your average ticket in the money report below to see a dollar estimate. We never invent one.",
    estimateMissingConsent:
      "No confirmed-consent clients in this group yet, so there is no honest dollar estimate — collect consent first, then message.",
    estimateScenario: (b: GrowthBrief) =>
      b.estimate
        ? b.estimate.bookingsHigh > 1
          ? `If ${b.estimate.bookingsLow}–${b.estimate.bookingsHigh} of them book: about ${money(b.estimate.lowCents)}–${money(b.estimate.highCents)} (at your ${money(b.estimate.avgTicketCents)} average ticket).`
          : `One extra booking is about ${money(b.estimate.lowCents)} at your average ticket.`
        : "",
    kinds: {
      due_soon: {
        title: (b: GrowthBrief) =>
          `${b.segmentCount} client${b.segmentCount === 1 ? " is" : "s are"} due for a fill`,
        body: "They are due now or within 3 days, based on their last visit and cycle you recorded. Prepare reminders before they book somewhere else.",
        segment: (b: GrowthBrief) =>
          `Clients due in the next 3 days (${b.contactableCount} with confirmed consent to message)`,
        campaign: "Rebook reminder",
        cta: "Prepare reminders",
      },
      lapsed: {
        title: (b: GrowthBrief) =>
          `${b.segmentCount} client${b.segmentCount === 1 ? " has" : "s have"} not returned`,
        body: "They are at least 2 weeks past their expected return. A short win-back note is today's best shot at filling chairs with people who already know you.",
        segment: (b: GrowthBrief) =>
          `Lapsed clients (${b.contactableCount} with confirmed consent to message)`,
        campaign: "Win-back message",
        cta: "Write the win-back",
      },
      ready_post: {
        title: () => "Post today's ready caption",
        body: (b: GrowthBrief) =>
          `${b.readyPosts} post${b.readyPosts === 1 ? "" : "s"} already written and waiting below. Posting one takes under a minute.`,
        segment: () => "People who see your salon's posts",
        campaign: "Ready caption, copy and post",
        cta: "Copy a post below",
      },
      season: {
        title: (b: GrowthBrief) =>
          `${b.seasonName} is ${Math.max(b.seasonDaysAway, 0)} days away`,
        body: "Seasonal chairs book early. Plan the seasonal posts now while there is still time to fill them.",
        segment: () => "Clients planning ahead for the season",
        campaign: "Seasonal week of posts",
        cta: "Plan seasonal posts",
      },
      review_request: {
        title: () => "Ask happy clients for a Google review",
        body: "Your review link is set up. One review request today compounds: reviews are what new clients check before booking.",
        segment: () => "Recent happy clients",
        campaign: "Review request kit",
        cta: "Open the review kit",
      },
      fill_chair_check: {
        title: () => "Any open chairs today?",
        body: (b: GrowthBrief) =>
          `Polisha cannot see your booking calendar, so we will not pretend chairs are empty. If you do have open slots, ${b.contactableCount} client${b.contactableCount === 1 ? "" : "s"} with confirmed consent can hear about them first.`,
        segment: (b: GrowthBrief) =>
          `${b.contactableCount} confirmed-consent clients`,
        campaign: "Fill an open slot (you confirm the slots)",
        cta: "Check open chairs",
      },
      first_week: {
        title: () => "Create your first week of posts",
        body: "One tap writes a week of captions around your salon. Then copy the first one and post it — that is the whole start.",
        segment: () => "Your future clients, wherever they scroll",
        campaign: "First week of posts",
        cta: "Start in one tap",
      },
    },
  },
  welcome: {
    eyebrow: "Welcome to Polisha AI",
    title: "Your first week, in one tap",
    body: "Tell us the minimum, tap once, and a week of posts is written for your salon. Everything here can be changed later in Settings. Nothing is posted or sent automatically, and no payment is asked for.",
    salonName: "Salon name",
    salonNamePlaceholder: "Luxe Nails & Spa",
    city: "City (optional)",
    cityPlaceholder: "Austin, TX",
    services: "What do you offer? Tap to pick",
    bookingLink: "Booking link (optional, add later anytime)",
    bookingLinkPlaceholder: "https://…",
    invalidLink: "Booking link must start with http:// or https:// — or leave it empty for now.",
    cta: "Create my first week",
    creating: "Writing your week…",
    skip: "Skip for now",
    error: "Something went wrong. Your details were not lost — try again, or skip and explore first.",
    limitError:
      "Your salon details are saved, but this month's generation limit is reached. Open your dashboard to see what is ready.",
    openDashboard: "Open my dashboard",
    steps: ["Salon basics", "First week written", "Copy your first post"],
  },
};

export type GrowthDictionary = typeof en;

const vi: GrowthDictionary = {
  brief: {
    label: "Bản tin tăng trưởng hôm nay",
    opportunity: "Cơ hội hôm nay",
    segment: "Nhóm khách",
    campaign: "Chiến dịch đề xuất",
    estimateLabel: "Ước tính",
    estimateNote:
      "Chỉ là ước tính, không phải cam kết — dựa trên giá vé trung bình bạn đã đặt. Không có gì được gửi hay đăng tự động; bạn duyệt trước.",
    estimateMissingTicket:
      "Đặt giá vé trung bình ở báo cáo tiền bên dưới để xem ước tính bằng tiền. Chúng tôi không bao giờ bịa số.",
    estimateMissingConsent:
      "Nhóm này chưa có khách đồng ý nhận tin đã xác nhận, nên chưa có ước tính tiền trung thực — thu thập đồng ý trước rồi mới nhắn.",
    estimateScenario: (b: GrowthBrief) =>
      b.estimate
        ? b.estimate.bookingsHigh > 1
          ? `Nếu ${b.estimate.bookingsLow}–${b.estimate.bookingsHigh} người trong nhóm đặt lịch: khoảng ${money(b.estimate.lowCents)}–${money(b.estimate.highCents)} (theo giá vé trung bình ${money(b.estimate.avgTicketCents)} của bạn).`
          : `Thêm một lượt đặt lịch là khoảng ${money(b.estimate.lowCents)} theo giá vé trung bình của bạn.`
        : "",
    kinds: {
      due_soon: {
        title: (b: GrowthBrief) =>
          `${b.segmentCount} khách đến hạn làm lại móng`,
        body: "Họ đến hạn ngay hôm nay hoặc trong 3 ngày tới, dựa trên lần ghé gần nhất và chu kỳ bạn đã ghi. Chuẩn bị tin nhắc trước khi họ đặt chỗ khác.",
        segment: (b: GrowthBrief) =>
          `Khách đến hạn trong 3 ngày tới (${b.contactableCount} người đã đồng ý nhận tin)`,
        campaign: "Tin nhắn nhắc đặt lại",
        cta: "Chuẩn bị tin nhắn",
      },
      lapsed: {
        title: (b: GrowthBrief) =>
          `${b.segmentCount} khách chưa quay lại`,
        body: "Họ đã quá hạn quay lại ít nhất 2 tuần. Một tin kéo khách cũ ngắn gọn là cơ hội tốt nhất hôm nay để lấp ghế bằng người đã biết tiệm bạn.",
        segment: (b: GrowthBrief) =>
          `Khách cũ lâu chưa quay lại (${b.contactableCount} người đã đồng ý nhận tin)`,
        campaign: "Tin nhắn kéo khách cũ",
        cta: "Viết tin kéo khách",
      },
      ready_post: {
        title: () => "Đăng bài đã sẵn sàng hôm nay",
        body: (b: GrowthBrief) =>
          `${b.readyPosts} bài đã viết sẵn và đang chờ bên dưới. Đăng một bài mất chưa tới một phút.`,
        segment: () => "Người xem bài đăng của tiệm bạn",
        campaign: "Caption sẵn sàng, copy và đăng",
        cta: "Copy bài bên dưới",
      },
      season: {
        title: (b: GrowthBrief) =>
          `${b.seasonName} còn ${Math.max(b.seasonDaysAway, 0)} ngày`,
        body: "Ghế theo mùa thường kín sớm. Lên bài theo mùa ngay khi còn thời gian lấp lịch.",
        segment: () => "Khách lên kế hoạch trước cho mùa này",
        campaign: "Tuần bài đăng theo mùa",
        cta: "Lên bài theo mùa",
      },
      review_request: {
        title: () => "Xin khách hài lòng để lại review Google",
        body: "Link review của bạn đã sẵn sàng. Một lời xin review hôm nay tích lũy dần: review là thứ khách mới xem trước khi đặt lịch.",
        segment: () => "Khách gần đây hài lòng với tiệm",
        campaign: "Bộ xin review",
        cta: "Mở bộ xin review",
      },
      fill_chair_check: {
        title: () => "Hôm nay tiệm còn ghế trống không?",
        body: (b: GrowthBrief) =>
          `Polisha không xem được lịch đặt chỗ của bạn, nên chúng tôi không giả vờ ghế đang trống. Nếu thật sự còn chỗ, ${b.contactableCount} khách đã đồng ý nhận tin có thể biết trước.`,
        segment: (b: GrowthBrief) =>
          `${b.contactableCount} khách đã đồng ý nhận tin`,
        campaign: "Lấp ghế trống (bạn xác nhận chỗ trống)",
        cta: "Kiểm tra ghế trống",
      },
      first_week: {
        title: () => "Tạo tuần bài đăng đầu tiên",
        body: "Một chạm viết cả tuần caption quanh tiệm của bạn. Sau đó copy bài đầu tiên và đăng — toàn bộ bước bắt đầu chỉ vậy thôi.",
        segment: () => "Khách tương lai của bạn, ở bất cứ đâu họ lướt",
        campaign: "Tuần bài đăng đầu tiên",
        cta: "Bắt đầu một chạm",
      },
    },
  },
  welcome: {
    eyebrow: "Chào mừng đến với Polisha AI",
    title: "Tuần đầu tiên của bạn, chỉ một chạm",
    body: "Cho biết thông tin tối thiểu, bấm một lần, và cả tuần bài đăng được viết cho tiệm bạn. Mọi thứ ở đây đều sửa được sau trong Cài đặt. Không có gì được đăng hay gửi tự động, và không yêu cầu thanh toán.",
    salonName: "Tên tiệm",
    salonNamePlaceholder: "Luxe Nails & Spa",
    city: "Thành phố (không bắt buộc)",
    cityPlaceholder: "Austin, TX",
    services: "Tiệm bạn có dịch vụ gì? Bấm để chọn",
    bookingLink: "Link đặt lịch (không bắt buộc, thêm sau bất cứ lúc nào)",
    bookingLinkPlaceholder: "https://…",
    invalidLink: "Link đặt lịch phải bắt đầu bằng http:// hoặc https:// — hoặc để trống lúc này.",
    cta: "Tạo tuần đầu tiên của tôi",
    creating: "Đang viết tuần bài đăng…",
    skip: "Bỏ qua lúc này",
    error: "Có lỗi xảy ra. Thông tin của bạn không bị mất — thử lại, hoặc bỏ qua và khám phá trước.",
    limitError:
      "Thông tin tiệm đã được lưu, nhưng bạn đã dùng hết lượt tạo nội dung tháng này. Mở trang tổng quan để xem những gì đã sẵn sàng.",
    openDashboard: "Mở trang tổng quan",
    steps: ["Thông tin tiệm cơ bản", "Tuần đầu đã viết xong", "Copy bài đầu tiên"],
  },
};

export function getGrowthDictionary(locale: Locale): GrowthDictionary {
  return locale === "vi" ? vi : en;
}
