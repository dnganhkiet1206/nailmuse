#!/usr/bin/env node
/**
 * Consistent SQLite backup via VACUUM INTO (safe while the app is running,
 * unlike copying the .db file with a live WAL).
 * Usage: NM_DB_PATH=data/nailmuse.db node scripts/backup.mjs [outDir]
 * Schedule daily (cron/systemd timer) and copy backups off the server.
 */
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const dbPath =
  process.env.NM_DB_PATH || path.join(process.cwd(), "data", "nailmuse.db");
const outDir = process.argv[2] || path.join(process.cwd(), "backups");
mkdirSync(outDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const outFile = path.join(outDir, `nailmuse-${stamp}.db`);

const db = new DatabaseSync(dbPath, { readOnly: true });
db.exec(`VACUUM INTO '${outFile.replace(/'/g, "''")}'`);
db.close();
console.log(`backup written: ${outFile}`);
