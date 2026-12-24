import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { normalizeHours, normalizePriceList } from "@/lib/brandMemory";
import { getProfile, updateProfile } from "@/lib/db";
import { getStr, readJsonObject } from "@/lib/http";
import { normalizeBookingLink } from "@/lib/onboarding";
import {
  addressesEqual,
  deriveCity,
  parseLegacyCity,
  validateSalonAddress,
  type SalonAddress,
} from "@/lib/address";
import { verifyIssuedSuggestion } from "@/lib/addressSearch";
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

  const existing = getProfile(user.id);
  const toneRaw = getStr(body, "tone", 30);
  // Absent field = keep existing, so an inline save (e.g. pasting the
  // Google review link in ReviewBooster) never wipes the rest.
  const bookingLink = "bookingLink" in body
    ? normalizeBookingLink(getStr(body, "bookingLink", 300))
    : existing.bookingLink;
  const reviewLink = "reviewLink" in body
    ? normalizeBookingLink(getStr(body, "reviewLink", 300))
    : existing.reviewLink;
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
  const keep = (key: string, max: number, fallback: string) =>
    key in body ? getStr(body, key, max) : fallback;

  // Structured address. Three input shapes, all honest about source:
  // 1. Structured fields present -> validate; source is "osm" ONLY when the
  //    suggestionId matches a suggestion this server issued AND the fields
  //    are unedited (or the stored OSM address is unchanged). Any manual
  //    edit / forged claim downgrades to "manual" — never fake-verified.
  // 2. Only legacy `city` present (old clients) -> parse "City, ST" into
  //    structured fields as manual, keeping other address parts only when
  //    the city did not change.
  // 3. Neither -> keep the stored address untouched.
  const existingAddress: SalonAddress = {
    addressLine: existing.addressLine ?? "",
    cityName: existing.cityName ?? "",
    stateCode: existing.stateCode ?? "",
    postalCode: existing.postalCode ?? "",
    countryCode: existing.countryCode ?? "",
    latitude: existing.latitude ?? null,
    longitude: existing.longitude ?? null,
    addressSource: existing.addressSource ?? "",
  };
  const structuredKeys = [
    "addressLine", "cityName", "stateCode", "postalCode", "countryCode",
    "latitude", "longitude", "addressSource",
  ];
  let address: SalonAddress = existingAddress;
  let derivedCity = existing.city;
  if (structuredKeys.some((key) => key in body)) {
    const validated = validateSalonAddress({
      addressLine: body.addressLine,
      cityName: body.cityName,
      stateCode: body.stateCode,
      postalCode: body.postalCode,
      countryCode: body.countryCode,
      latitude: body.latitude,
      longitude: body.longitude,
      addressSource: body.addressSource,
    });
    if (!validated.ok) {
      const messages: Record<string, string> = {
        invalid_state: "Please pick a valid US state.",
        invalid_postal_code: "ZIP code must look like 78701 or 78701-1234.",
        invalid_country: "Only US salon addresses are supported right now.",
      };
      return NextResponse.json(
        {
          error: validated.error,
          message: messages[validated.error ?? ""] ?? "Please check the address.",
        },
        { status: 400 },
      );
    }
    address = validated.address;
    const suggestionId = getStr(body, "addressSuggestionId", 64);
    const unchangedOsm =
      existingAddress.addressSource === "osm" &&
      addressesEqual(existingAddress, address);
    if (address.addressSource === "osm" && !unchangedOsm && !verifyIssuedSuggestion(suggestionId, address)) {
      address = { ...address, addressSource: "manual" };
    }
    derivedCity = validated.city || deriveCity(address.cityName, address.stateCode);
    // Structured fields were sent but all empty = owner cleared the address;
    // legacy city clears with it instead of resurrecting stale text.
    if (!derivedCity && !address.addressLine && !address.postalCode) derivedCity = "";
  } else if ("city" in body) {
    const legacy = keep("city", 120, existing.city);
    const parsed = parseLegacyCity(legacy);
    const sameCity =
      parsed.cityName.toLowerCase() === existingAddress.cityName.toLowerCase() &&
      parsed.stateCode === existingAddress.stateCode;
    address = sameCity
      ? existingAddress
      : {
          addressLine: "",
          cityName: parsed.cityName,
          stateCode: parsed.stateCode,
          postalCode: "",
          countryCode: parsed.cityName || parsed.stateCode ? "US" : "",
          latitude: null,
          longitude: null,
          addressSource: parsed.cityName || parsed.stateCode ? "manual" : "",
        };
    derivedCity = deriveCity(address.cityName, address.stateCode) || legacy;
    if (!legacy) {
      address = { ...address, cityName: "", stateCode: "", countryCode: "", addressSource: "" };
      derivedCity = "";
    }
  }

  updateProfile(user.id, {
    salonName: keep("salonName", 120, existing.salonName),
    city: derivedCity,
    addressLine: address.addressLine,
    cityName: address.cityName,
    stateCode: address.stateCode,
    postalCode: address.postalCode,
    countryCode: address.countryCode,
    latitude: address.latitude,
    longitude: address.longitude,
    addressSource: address.addressSource,
    services: keep("services", 3000, existing.services),
    specialties: keep("specialties", 1000, existing.specialties),
    tone: "tone" in body ? (isTone(toneRaw) ? toneRaw : "friendly") : existing.tone,
    bookingLink,
    reviewLink,
    audience: keep("audience", 1000, existing.audience),
    offer: keep("offer", 300, existing.offer),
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
