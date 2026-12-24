// Shortened onboarding: signup -> minimal salon profile -> first week of
// posts -> first useful action (copy a ready post). Everything else has a
// smart default or is optional and editable later in Settings:
// - tone defaults to friendly, goal to more_bookings, platforms to the three
//   a US nail salon actually posts on, 7 days starting today;
// - services come from one-tap presets (no typing a price list to start);
// - booking link is optional here (it can be added any time) so it never
//   blocks the first week.
// No step asks for payment, and nothing is posted or sent automatically.
import { hasSalonCore } from "./profile.ts";
import type { Profile } from "./types.ts";

export const SERVICE_PRESETS = [
  "Gel manicure",
  "Acrylic full set",
  "Gel-X",
  "Dip powder",
  "Pedicure",
  "Nail art",
  "French tips",
  "Builder gel",
] as const;

export const DEFAULT_SERVICES = ["Gel manicure", "Pedicure"] as const;

export interface OnboardingCounts {
  posts: number;
  campaigns: number;
  replies: number;
}

/** Welcome screen is for salons that have not reached a first useful action. */
export function needsOnboarding(
  profile: Pick<Profile, "salonName" | "services" | "bookingLink">,
  counts: OnboardingCounts,
): boolean {
  const hasContent = counts.posts + counts.campaigns + counts.replies > 0;
  return !hasSalonCore(profile) || !hasContent;
}

export interface MinimalProfileInput {
  salonName: string;
  city: string;
  services: string[];
  bookingLink: string;
  /** Structured address from the welcome search (optional). */
  address?: {
    addressLine: string;
    cityName: string;
    stateCode: string;
    postalCode: string;
    countryCode: string;
    latitude: number | null;
    longitude: number | null;
    addressSource: "" | "osm" | "manual";
    suggestionId?: string;
  };
  /** Sample-template price list chosen in welcome (optional). */
  priceList?: string;
  specialties?: string;
  audience?: string;
}

/**
 * Merge the minimal welcome form over the existing profile without wiping
 * fields the form does not ask about (specialties, review link, offer...).
 */
export function buildMinimalProfile(
  existing: Profile,
  input: MinimalProfileInput,
): Omit<Profile, "userId" | "updatedAt"> {
  const services = input.services.map((s) => s.trim()).filter(Boolean);
  return {
    salonName: input.salonName.trim() || existing.salonName,
    city: input.city.trim() || existing.city,
    services: services.length > 0 ? services.join(", ") : existing.services,
    specialties: input.specialties?.trim() ? input.specialties : existing.specialties,
    tone: existing.tone || "friendly",
    bookingLink: input.bookingLink.trim() || existing.bookingLink,
    reviewLink: existing.reviewLink,
    audience: input.audience?.trim() ? input.audience : existing.audience,
    offer: existing.offer,
    priceList: input.priceList?.trim() ? input.priceList : (existing.priceList ?? ""),
    hours: existing.hours ?? "",
    addressLine: input.address?.addressLine ?? existing.addressLine ?? "",
    cityName: input.address?.cityName ?? existing.cityName ?? "",
    stateCode: input.address?.stateCode ?? existing.stateCode ?? "",
    postalCode: input.address?.postalCode ?? existing.postalCode ?? "",
    countryCode: input.address?.countryCode ?? existing.countryCode ?? "",
    latitude: input.address ? input.address.latitude : (existing.latitude ?? null),
    longitude: input.address ? input.address.longitude : (existing.longitude ?? null),
    addressSource: input.address?.addressSource ?? existing.addressSource ?? "",
  };
}

/** One-tap first week: the exact payload POST /api/generate/calendar expects. */
export function firstWeekRequest(todayIso: string) {
  return {
    goal: "more_bookings",
    platforms: ["Instagram", "Facebook", "Google Business Profile"],
    days: 7,
    notes: "",
    tone: "friendly",
    startDate: todayIso,
  } as const;
}

/**
 * Chủ tiệm hay dán link thiếu scheme ("luxenails.com/book",
 * "instagram.com/luxenails") — tự thêm https:// thay vì chặn bằng lỗi.
 * Chỉ thêm khi trông như hostname; javascript:/data:/chuỗi lạ giữ nguyên
 * để validator phía server từ chối như cũ.
 */
export function normalizeBookingLink(raw: string): string {
  const value = raw.trim();
  if (!value || /^https?:\/\//i.test(value)) return value;
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(value) ? `https://${value}` : value;
}

export function isPlausibleBookingLink(value: string): boolean {
  return /^https?:\/\/[^\s]+\.[^\s]+$/i.test(value);
}

/** Where onboarding lands the owner: ready posts, ready to copy. */
export const FIRST_ACTION_HREF = "/app#ready-to-post";
