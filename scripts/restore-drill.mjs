#!/usr/bin/env node
/**
 * Restore drill: prove a backup actually restores — WITHOUT touching the
 * live DB. Copies the backup to a temp file, verifies the .sha256 sidecar
 * (when present), runs integrity_check + foreign_key_check, and confirms
 * the core tables exist with row counts.
 * Usage: node scripts/restore-drill.mjs <backup.db>
 * Exit 0 = drill passed. Run after every backup change and monthly.
 * Real restore (manual, deliberate): stop app, copy backup over NM_DB_PATH,
 * start app, check /api/health. This script never does that for you.
 */
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const backupFile = process.argv[2];
if (!backupFile || !existsSync(backupFile)) {
  console.error("usage: node scripts/restore-drill.mjs <backup.db>");
  process.exit(2);
}

// Refuse to drill on the live DB path — a drill must never risk production.
const livePath = path.resolve(
  process.env.NM_DB_PATH || path.join(process.cwd(), "data", "polisha.db"),
);
if (path.resolve(backupFile) === livePath) {
  console.error("refusing: that is the live DB path, not a backup");
  process.exit(2);
}

const failures = [];
const sidecar = `${backupFile}.sha256`;
if (existsSync(sidecar)) {
  const expected = readFileSync(sidecar, "utf8").trim().split(/\s+/)[0];
  const actual = createHash("sha256").update(readFileSync(backupFile)).digest("hex");
  if (expected !== actual) failures.push(`sha256 mismatch (sidecar ${expected}, file ${actual})`);
  else console.log("sha256 sidecar: match");
} else {
  console.log("sha256 sidecar: absent (skipped)");
}

const tmp = mkdtempSync(path.join(tmpdir(), "polisha-restore-drill-"));
try {
  const restored = path.join(tmp, "restored.db");
  copyFileSync(backupFile, restored);
  const db = new DatabaseSync(restored, { readOnly: true });
  const integrity = db.prepare("PRAGMA integrity_check").get();
  if (!integrity || Object.values(integrity)[0] !== "ok") {
    failures.push(`integrity_check: ${JSON.stringify(integrity)}`);
  } else console.log("integrity_check: ok");

  const fk = db.prepare("PRAGMA foreign_key_check").all();
  if (fk.length > 0) failures.push(`foreign_key_check: ${fk.length} violation(s)`);
  else console.log("foreign_key_check: ok");

  const coreTables = ["users", "profiles", "clients", "content_items", "publish_jobs"];
  for (const table of coreTables) {
    try {
      const row = db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get();
      console.log(`table ${table}: ${row.n} row(s)`);
    } catch {
      failures.push(`core table missing: ${table}`);
    }
  }
  db.close();
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error(`restore drill FAILED:\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log("restore drill: PASS (live DB untouched)");
