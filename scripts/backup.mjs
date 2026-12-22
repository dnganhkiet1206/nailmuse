#!/usr/bin/env node
/**
 * Consistent SQLite backup via VACUUM INTO (safe while the app is running,
 * unlike copying the .db file with a live WAL).
 * Usage: NM_DB_PATH=data/polisha.db node scripts/backup.mjs [outDir]
 * Env: BACKUP_KEEP=N (default 14) — prune older polisha-*.db beyond N.
 * Writes a .sha256 sidecar and verifies integrity_check on the copy, so a
 * corrupt backup fails loudly here instead of at restore time.
 * Schedule daily (cron/systemd timer) and copy backups off the server.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const dbPath =
  process.env.NM_DB_PATH || path.join(process.cwd(), "data", "polisha.db");
const outDir = process.argv[2] || path.join(process.cwd(), "backups");
mkdirSync(outDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const outFile = path.join(outDir, `polisha-${stamp}.db`);

const db = new DatabaseSync(dbPath, { readOnly: true });
db.exec(`VACUUM INTO '${outFile.replace(/'/g, "''")}'`);
db.close();

// Verify the copy before calling it a backup.
const check = new DatabaseSync(outFile, { readOnly: true });
const integrity = check.prepare("PRAGMA integrity_check").get();
check.close();
if (!integrity || Object.values(integrity)[0] !== "ok") {
  rmSync(outFile, { force: true });
  console.error(`backup FAILED integrity_check: ${JSON.stringify(integrity)}`);
  process.exit(1);
}

const sha256 = createHash("sha256").update(readFileSync(outFile)).digest("hex");
writeFileSync(`${outFile}.sha256`, `${sha256}  ${path.basename(outFile)}\n`);
console.log(`backup written: ${outFile}`);
console.log(`sha256: ${sha256}`);

// Retention: keep the newest BACKUP_KEEP backups (with sidecars).
const keep = Math.max(1, Number(process.env.BACKUP_KEEP || 14) || 14);
const backups = readdirSync(outDir)
  .filter((f) => /^polisha-.*\.db$/.test(f))
  .sort()
  .reverse();
for (const old of backups.slice(keep)) {
  rmSync(path.join(outDir, old), { force: true });
  rmSync(path.join(outDir, `${old}.sha256`), { force: true });
  console.log(`pruned old backup: ${old}`);
}
