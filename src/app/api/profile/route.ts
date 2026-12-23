import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { normalizeHours, normalizePriceList } from "@/lib/brandMemory";
import { getProfile, updateProfile } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { normalizeBookingLink } from "@/lib/onboarding";
import { isTone } from "@/lib/options";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit";

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please log in." },
      { status: 401 },
    );
  }

  const limited = checkRateLimit(`profile:${user.id}`, 60, 5 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const body = await readJsonObject(req);
  if (!body) {
    return NextResponse.json(
      { error: "invalid_request", message: "Invalid request." },
      { status: 400 },
    );
  }

  const toneRaw = getStr(body, "tone", 30);
  const bookingLink = normalizeBookingLink(getStr(body, "bookingLink", 300));
  const reviewLink = normalizeBookingLink(getStr(body, "reviewLink", 300));
  const validLink = (value: string) => {
    try {
      const url = new URL(value);
      return (url.protocol === "http:" || url.protocol === "https:") && url.hostname.includes(".");
    } catch {
      return false;
    }
  };

  if (bookingLink && !validLink(bookingLink)) {
    return NextResponse.json(
      {
        error: "invalid_link",
        message: "Booking link must start with http:// or https://",
      },
      { status: 400 },
    );
  }

  if (reviewLink && !validLink(reviewLink)) {
    return NextResponse.json(
      {
        error: "invalid_link",
        message: "Google review link must start with http:// or https://",
      },
      { status: 400 },
    );
  }

  // Brand memory: field vắng mặt = giữ nguyên (onboarding tối thiểu không
  // được xoá bảng giá/giờ chủ đã nhập); có mặt = chuẩn hoá rồi lưu.
  const existing = getProfile(user.id);
  updateProfile(user.id, {
    salonName: getStr(body, "salonName", 120),
    city: getStr(body, "city", 120),
    services: getStr(body, "services", 3000),
    specialties: getStr(body, "specialties", 1000),
    tone: isTone(toneRaw) ? toneRaw : "friendly",
    bookingLink,
    reviewLink,
    audience: getStr(body, "audience", 1000),
    offer: getStr(body, "offer", 300),
    priceList:
      "priceList" in body
        ? normalizePriceList(getStr(body, "priceList", 3000))
        : (existing.priceList ?? ""),
    hours:
      "hours" in body
        ? normalizeHours(getStr(body, "hours", 300))
        : (existing.hours ?? ""),
  });

  return NextResponse.json({ ok: true });
}
