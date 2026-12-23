import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.NM_DB_PATH = path.join(
  mkdtempSync(path.join(tmpdir(), "polisha-cls-rebook-")),
  "test.db",
);
process.env.NEXT_PUBLIC_APP_URL = "https://polisha.example";

const db = await import("../src/lib/db.ts");
const { joinOfferPayload } = await import("../src/lib/joinOffer.ts");

const read = (rel: string) =>
  readFileSync(path.join(process.cwd(), rel), "utf8");

// Regression: CLS rebook desktop 0,055 — JoinOfferPanel từng return null rồi
// fetch /api/profile/join mới chèn card giữa trang, đẩy thẻ
// "Add / import clients" xuống. Panel phải có mặt ngay từ server render.
test("join offer payload is server-renderable and narrow", async () => {
  const user = db.createUser("cls@example.com", "hash");
  const payload = await joinOfferPayload(user.id);
  assert.ok(payload.slug.length > 0);
  assert.equal(payload.url, `https://polisha.example/join/${payload.slug}`);
  assert.ok(payload.qrDataUrl.startsWith("data:image/png"));
  assert.deepEqual(payload.counts, { confirmed: 0, pending: 0 });
  // Không rò trường thừa của JoinOffer (userId/salonName/city) ra client/API.
  assert.deepEqual(Object.keys(payload).sort(), [
    "counts",
    "discountPercent",
    "enabled",
    "qrDataUrl",
    "slug",
    "url",
  ]);
});

test("rebook page server-renders the join panel (no fetch-insert CLS)", () => {
  const page = read("src/app/app/rebook/page.tsx");
  assert.match(page, /initialJoinOffer=\{await joinOfferPayload\(user\.id\)\}/);

  const studio = read("src/components/RebookStudio.tsx");
  assert.match(studio, /<JoinOfferPanel initialOffer=\{initialJoinOffer\} \/>/);

  const panel = read("src/components/JoinOfferPanel.tsx");
  // State khởi tạo từ server payload và không fetch lại khi đã có.
  assert.match(panel, /useState<OfferPayload \| null>\(initialOffer\)/);
  assert.match(panel, /if \(initialOffer\) return;/);

  // API route dùng chung một payload builder với server render.
  const route = read("src/app/api/profile/join/route.ts");
  assert.match(route, /joinOfferPayload\(user\.id\)/);
  assert.doesNotMatch(route, /QRCode\.toDataURL/);
});
