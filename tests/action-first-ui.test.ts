import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const read = (rel: string) => readFileSync(path.join(process.cwd(), rel), "utf8");

// Chuẩn Kiệt chốt 24/12/2026: nhiều chữ ít hành động là lỗi. Mỗi màn một
// hành động chính, phần phụ gập lại, việc thường gặp xong trong 1 chạm.
test("campaigns: four one-tap jobs, full picker folded", () => {
  const studio = read("src/components/CampaignStudio.tsx");
  for (const type of ["slow_day", "win_back", "review_request", "service_recovery"]) {
    assert.match(studio, new RegExp(`type: "${type}"`));
  }
  assert.match(studio, /void generate\(action\.type, DEFAULT_CHANNEL\[action\.type\]\)/);
  assert.match(studio, /<details open=\{Boolean\(initialType\)\}>/);
  assert.doesNotMatch(studio, /t\.empty\.title/);
});

test("dashboard: no duplicate quick-action nav or copy-all", () => {
  const page = read("src/app/app/page.tsx");
  assert.doesNotMatch(page, /Hành động nhanh|Quick actions/);
  assert.doesNotMatch(page, /Copy tất cả|Copy all/);
  assert.match(page, /doneCount < steps\.length/);
});

test("rebook: queues first, secondary tools folded, list capped", () => {
  const lead = read("src/components/LeadRescuePanel.tsx");
  assert.ok(
    lead.indexOf("Lead cần trả lời hôm nay") < lead.indexOf("+ Thêm khách hỏi giá"),
    "lead queue renders before the add form",
  );
  const rebook = read("src/components/RebookStudio.tsx");
  assert.match(rebook, /clientIndex >= 10/);
  assert.match(rebook, /QR tham gia & thẻ điểm/);
  assert.match(rebook, /channel=\{channel\}/);
  assert.match(rebook, /timeA=\{rescueTimeA\}/);
  assert.equal((rebook.match(/noConsentNote/g) ?? []).length, 1);
});

test("create/library/settings: one primary action, details folded", () => {
  const calendar = read("src/components/CalendarStudio.tsx");
  assert.equal((calendar.match(/Create my week|Tạo tuần của tôi/g) ?? []).length >= 1, true);
  assert.doesNotMatch(calendar, /t\.header\.body/);
  const library = read("src/components/LibraryView.tsx");
  assert.doesNotMatch(library, /t\.description/);
  assert.match(library, /line-clamp-4/);
  const settings = read("src/app/app/settings/page.tsx");
  assert.doesNotMatch(settings, /t\.page\.body/);
  assert.match(settings, /Mật khẩu & email/);
});

test("join QR is a one-tap salon hub from owner facts only", () => {
  const join = read("src/app/join/[slug]/page.tsx");
  assert.match(join, /Quick salon actions/);
  assert.match(join, /Services & prices/);
  assert.match(join, /safeLink/);
  assert.doesNotMatch(join, /wifi|sudoku/i);
});

test("round2: dashboard caps ready posts, settings pickers fold when filled", () => {
  assert.match(read("src/app/app/page.tsx"), /readyPosts\.slice\(0, 3\)/);
  const pickers = read("src/components/ProfileTemplatePickers.tsx");
  assert.match(pickers, /open=\{!hasServiceData\(rows\)\}/);
  assert.match(pickers, /open=\{!hasData\}/);
  assert.match(read("src/components/PublishingPanel.tsx"), /state\.jobs\.length > 0/);
});
