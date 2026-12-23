import test from "node:test";
import assert from "node:assert/strict";
import { LOCALE_COOKIE, isLocale, resolveLocale } from "../src/lib/i18n.ts";
import { getCommonDictionary, apiErrorText } from "../src/lib/messages/common.ts";
import { getAuthDictionary } from "../src/lib/messages/auth.ts";
import { getShellDictionary } from "../src/lib/messages/shell.ts";
import { getOverviewDictionary } from "../src/lib/messages/overview.ts";
import { getCalendarDictionary } from "../src/lib/messages/calendar.ts";
import { getCampaignDictionary } from "../src/lib/messages/campaigns.ts";
import { getReviewDictionary } from "../src/lib/messages/reviews.ts";
import { getLibraryDictionary } from "../src/lib/messages/library.ts";
import { getSettingsDictionary } from "../src/lib/messages/settings.ts";
import { getContentDictionary } from "../src/lib/messages/content.ts";
import { getErrorsDictionary } from "../src/lib/messages/errors.ts";
import { getLegalDictionary } from "../src/lib/messages/legal.ts";
import { getMetaDictionary } from "../src/lib/messages/meta.ts";
import { getRescueDictionary } from "../src/lib/messages/rescue.ts";
import { getBoosterDictionary } from "../src/lib/messages/booster.ts";
import { getSeasonalDictionary } from "../src/lib/messages/seasonal.ts";
import { getPhotoDictionary } from "../src/lib/messages/photo.ts";
import { getRebookDictionary } from "../src/lib/messages/rebook.ts";
import { getGrowthDictionary } from "../src/lib/messages/growth.ts";
import { getJoinDictionary } from "../src/lib/messages/join.ts";
import { getPublishingDictionary } from "../src/lib/messages/publishing.ts";

test("request locale precedence: explicit ?lang, saved cookie, Accept-Language", () => {
  assert.equal(LOCALE_COOKIE, "polisha_locale");
  assert.equal(
    resolveLocale({ explicit: "vi", cookie: "en", acceptLanguage: "en-US" }),
    "vi",
  );
  assert.equal(
    resolveLocale({ cookie: "vi", acceptLanguage: "en-US" }),
    "vi",
  );
  assert.equal(resolveLocale({ cookie: "en", acceptLanguage: "vi-VN" }), "en");
  // Unsupported / malformed values fall through to the next source.
  assert.equal(
    resolveLocale({ explicit: "fr", cookie: "vi", acceptLanguage: "en-US" }),
    "vi",
  );
  assert.equal(
    resolveLocale({ cookie: "de", acceptLanguage: "vi-VN,vi;q=0.9" }),
    "vi",
  );
  assert.equal(resolveLocale({}), "en");
  assert.equal(isLocale("vi"), true);
  assert.equal(isLocale("fr"), false);
});

type Shape = "string" | "function" | { [key: string]: Shape } | Shape[];

function shapeOf(value: unknown, path: string): Shape {
  if (typeof value === "string") return "string";
  if (typeof value === "function") return "function";
  if (Array.isArray(value)) return value.map((item, i) => shapeOf(item, `${path}[${i}]`));
  if (value && typeof value === "object") {
    const out: { [key: string]: Shape } = {};
    for (const [key, child] of Object.entries(value)) {
      out[key] = shapeOf(child, `${path}.${key}`);
    }
    return out;
  }
  throw new Error(`Unsupported dictionary value at ${path}`);
}

const DICTIONARIES = {
  common: [getCommonDictionary, getCommonDictionary],
  auth: [getAuthDictionary, getAuthDictionary],
  shell: [getShellDictionary, getShellDictionary],
  overview: [getOverviewDictionary, getOverviewDictionary],
  calendar: [getCalendarDictionary, getCalendarDictionary],
  campaigns: [getCampaignDictionary, getCampaignDictionary],
  reviews: [getReviewDictionary, getReviewDictionary],
  library: [getLibraryDictionary, getLibraryDictionary],
  settings: [getSettingsDictionary, getSettingsDictionary],
  content: [getContentDictionary, getContentDictionary],
  errors: [getErrorsDictionary, getErrorsDictionary],
  legal: [getLegalDictionary, getLegalDictionary],
  meta: [getMetaDictionary, getMetaDictionary],
  rescue: [getRescueDictionary, getRescueDictionary],
  booster: [getBoosterDictionary, getBoosterDictionary],
  seasonal: [getSeasonalDictionary, getSeasonalDictionary],
  photo: [getPhotoDictionary, getPhotoDictionary],
  rebook: [getRebookDictionary, getRebookDictionary],
  growth: [getGrowthDictionary, getGrowthDictionary],
  join: [getJoinDictionary, getJoinDictionary],
  publishing: [getPublishingDictionary, getPublishingDictionary],
} as const;

test("app dictionaries keep the same EN and VI structure", () => {
  for (const [name, getters] of Object.entries(DICTIONARIES)) {
    const [getDict] = getters;
    const en = getDict("en");
    const vi = getDict("vi");
    assert.deepEqual(shapeOf(vi, name), shapeOf(en, name), `${name} shape`);
    // Every leaf must actually be translated (allow identical technical terms).
    const identical = (a: unknown, b: unknown, path: string, out: string[]) => {
      if (typeof a === "string" && typeof b === "string") {
        if (a === b && a.length > 1 && /[a-z]/i.test(a)) out.push(`${path}: ${a}`);
        return;
      }
      if (Array.isArray(a) && Array.isArray(b)) {
        a.forEach((item, i) => identical(item, b[i], `${path}[${i}]`, out));
        return;
      }
      if (a && b && typeof a === "object" && typeof b === "object") {
        for (const key of Object.keys(a)) {
          identical(
            (a as Record<string, unknown>)[key],
            (b as Record<string, unknown>)[key],
            `${path}.${key}`,
            out,
          );
        }
      }
    };
    const same: string[] = [];
    identical(en, vi, name, same);
    // A few short shared terms are fine, but the dictionary must be translated.
    assert.ok(same.length < 12, `${name} has too many untranslated strings:\n${same.join("\n")}`);
  }
});

test("API error messages localize by error code/text and keep unknown detail", () => {
  assert.equal(
    apiErrorText("en", { message: "Rate limit reached. Wait a few minutes." }, "fallback"),
    "Rate limit reached. Wait a few minutes.",
  );
  assert.equal(
    apiErrorText(
      "vi",
      {
        error: "limit_reached",
        message: "You've used all 7 generations this month on the Free plan. Upgrade to keep creating.",
      },
      "fallback",
    ),
    "Bạn đã dùng hết 7 lượt trong tháng này ở gói Free. Nâng cấp để tiếp tục tạo nội dung.",
  );
  assert.equal(
    apiErrorText("vi", { message: "New password must be at least 12 characters." }, "fallback"),
    "Mật khẩu phải có ít nhất 12 ký tự.",
  );
  assert.equal(
    apiErrorText("vi", { message: "Email or password is incorrect." }, "fallback"),
    "Email hoặc mật khẩu không đúng.",
  );
  // Unknown / dynamic server messages are shown as-is rather than dropped.
  assert.equal(
    apiErrorText("vi", { message: "Some brand-specific server detail." }, "fallback"),
    "Some brand-specific server detail.",
  );
  assert.equal(apiErrorText("vi", null, "Lỗi chung."), "Lỗi chung.");
  assert.equal(
    apiErrorText(
      "vi",
      { message: "Google review link must start with http:// or https://" },
      "fallback",
    ),
    "Link đánh giá Google phải bắt đầu bằng http:// hoặc https://",
  );
  assert.equal(
    apiErrorText(
      "vi",
      { message: "Tell us when the chairs are open, e.g. today 2–5pm." },
      "fallback",
    ),
    "Cho biết lúc tiệm có ghế trống, ví dụ hôm nay 2–5 giờ chiều.",
  );
  assert.equal(
    apiErrorText(
      "vi",
      { message: "Add the client's name and last visit date." },
      "fallback",
    ),
    "Hãy nhập tên khách và ngày khách đến gần nhất.",
  );
});

test("common vocabulary helpers translate options and fall back safely", () => {
  assert.equal(getCommonDictionary("vi").actions.save, "Lưu");
  assert.equal(getCommonDictionary("en").actions.save, "Save");
  assert.equal(
    getCommonDictionary("en").vocab.goals.more_bookings,
    "More bookings",
  );
  assert.equal(
    getCommonDictionary("vi").vocab.tones.friendly,
    "Ấm áp & thân thiện",
  );
});
