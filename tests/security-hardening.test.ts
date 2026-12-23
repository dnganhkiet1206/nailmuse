import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

process.env.NM_DB_PATH = path.join(
  mkdtempSync(path.join(tmpdir(), "nm-security-")),
  "test.db",
);

const db = await import("../src/lib/db.ts");
test("publish photo library has a per-salon count cap", () => {
  const user = db.createUser("media-cap@salon.example", "hash", "free");
  for (let i = 0; i < db.PUBLISH_MEDIA_MAX_COUNT; i += 1) {
    assert.equal(
      db.createPublishMedia(user.id, `cap-${i}`, "image/jpeg", Buffer.from("x")),
      true,
    );
  }
  assert.equal(
    db.createPublishMedia(user.id, "cap-overflow", "image/jpeg", Buffer.from("x")),
    false,
  );
});
