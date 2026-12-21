import type { Metadata } from "next";
import SeoLanding from "@/components/SeoLanding";

export const metadata: Metadata = {
  title: "Marketing cho tiệm nail người Việt ở Mỹ — Polisha AI",
  description:
    "Polisha AI: giao diện tiếng Việt, caption tiếng Anh chuẩn cho khách Mỹ. Lên lịch bài cả tuần một chạm, lấp ghế trống, nhắc khách quay lại, xin review Google.",
  alternates: { canonical: "/vietnamese-nail-salon-marketing" },
  openGraph: { title: "Marketing cho tiệm nail người Việt ở Mỹ — Polisha AI", description: "Polisha AI: giao diện tiếng Việt, caption tiếng Anh chuẩn cho khách Mỹ. Lên lịch bài cả tuần một chạm, lấp ghế trống, nhắc khách quay lại, xin review Google.", url: "/vietnamese-nail-salon-marketing", type: "website" },
  twitter: { card: "summary_large_image", title: "Marketing cho tiệm nail người Việt ở Mỹ — Polisha AI", description: "Polisha AI: giao diện tiếng Việt, caption tiếng Anh chuẩn cho khách Mỹ. Lên lịch bài cả tuần một chạm, lấp ghế trống, nhắc khách quay lại, xin review Google." },
};

export default function Page() {
  return (
    <SeoLanding
      vi
      eyebrow="Cho chủ tiệm nail người Việt ở Mỹ"
      title="Bạn lo làm móng đẹp, Polisha lo khách quay lại"
      body="Giao diện tiếng Việt dễ hiểu, nội dung viết bằng tiếng Anh tự nhiên cho khách Mỹ. Không cần biết marketing, không cần ngồi nghĩ caption mỗi tối."
      bullets={[
        "Một chạm có ngay lịch bài đăng cả tuần, đúng dịch vụ và giá của tiệm.",
        "Ghế trống hôm nay? Một chạm ra bài đăng, story và tin nhắn kéo khách.",
        "Nhắc khách quay lại đúng chu kỳ 2–3 tuần, chuẩn bị hàng loạt, copy một lần.",
        "Xin review Google đúng chính sách: thẻ quầy, tin nhắn và bài cảm ơn.",
        "Chụp ảnh bộ móng vừa làm, AI viết caption đăng ngay tối nay.",
      ]}
    />
  );
}
