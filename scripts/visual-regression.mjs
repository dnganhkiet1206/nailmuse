#!/usr/bin/env node
/**
 * Visual regression: chụp baseline desktop 1440 / mobile 390 cho các trang
 * chính public + app, kiểm tra lỗi bố cục (tràn ngang, chữ bị cắt, nút lệch
 * hàng, ảnh vỡ, tap target nhỏ) và so sánh vân tay ảnh (fingerprint 32x18
 * grayscale) với baseline đã commit ở tests/visual/baseline.json.
 *
 * Prerequisite: `npm run build`. Usage:
 *   node scripts/visual-regression.mjs            # so sánh với baseline
 *   node scripts/visual-regression.mjs --update   # ghi baseline mới
 *   node scripts/visual-regression.mjs --out dir  # nơi lưu PNG (mặc định /tmp/polisha-visual)
 *   BASE=http://127.0.0.1:3000 node scripts/visual-regression.mjs  # dùng server có sẵn
 * Không có BASE thì script tự boot prod build ở cổng 3300 với DB tạm.
 * Exit 1 khi có lỗi bố cục hoặc fingerprint lệch quá ngưỡng.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASELINE_PATH = path.join(ROOT, "tests/visual/baseline.json");
const UPDATE = process.argv.includes("--update");
const outIdx = process.argv.indexOf("--out");
const OUT = outIdx > -1 ? process.argv[outIdx + 1] : "/tmp/polisha-visual";
mkdirSync(OUT, { recursive: true });

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  `${process.env.HOME}/workspace/.chrome/opt/google/chrome/chrome`,
  "/opt/meta-chromium/chrome",
].filter(Boolean);
const CHROME = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!CHROME) {
  console.error("visual: không tìm thấy Chrome (đặt CHROME_PATH)");
  process.exit(2);
}

const PUBLIC = [
  "/", "/free-tools", "/free-nail-caption-generator",
  "/free-google-review-reply-generator", "/empty-chair-calculator",
  "/login", "/signup", "/privacy", "/terms",
  "/polisha-vs-glossgenius", "/nail-salon-marketing",
  "/vietnamese-nail-salon-marketing",
];
const APP = [
  "/app", "/app/welcome", "/app/create", "/app/campaigns",
  "/app/reviews", "/app/rebook", "/app/library", "/app/settings",
];
const VIEWPORTS = [
  ["desktop", 1440, 1000, false],
  ["mobile", 390, 844, true],
];
// Safari/MacBook + small-phone widths get a layout sweep on key pages;
// fingerprints stay on the two baseline viewports so the baseline is stable.
const WIDTH_SWEEP = [320, 360, 768, 1024, 1100, 1200, 1280].map((w) => [
  `w${w}`, w, w < 500 ? 780 : 900, w < 500,
]);
const SWEEP_PAGES = ["/", "/login", "/app", "/app/rebook", "/app/settings"];
// Ngưỡng lệch fingerprint (thang 0-255): ngày tháng/demo data đổi nhẹ thì
// vẫn qua; đổi bố cục/màu lớn thì báo.
const DIFF_THRESHOLD = 7;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- boot prod server nếu không có BASE ---
let server = null;
let tmp = null;
let chrome = null;
let chromeTmp = null;
let ws = null;
let cleaned = false;
function cleanup() {
  if (cleaned) return;
  cleaned = true;
  try { ws?.close(); } catch { /* already closed */ }
  try { chrome?.kill("SIGTERM"); } catch { /* already gone */ }
  if (server) { try { process.kill(-server.pid, "SIGTERM"); } catch { /* already gone */ } }
  if (tmp) rmSync(tmp, { recursive: true, force: true });
  if (chromeTmp) rmSync(chromeTmp, { recursive: true, force: true });
}
process.once("exit", cleanup);
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => { cleanup(); process.exit(130); });
}
let BASE = process.env.BASE || "";
if (!BASE) {
  const PORT = 3300;
  BASE = `http://127.0.0.1:${PORT}`;
  tmp = mkdtempSync(path.join(tmpdir(), "polisha-visual-"));
  server = spawn("npx", ["next", "start", "-p", String(PORT)], {
    cwd: ROOT,
    env: {
      ...process.env,
      NM_DB_PATH: path.join(tmp, "visual.db"),
      NEXT_PUBLIC_APP_URL: BASE,
      AI_API_KEY: "", OPENAI_API_KEY: "", AI_BASE_URL: "",
      RESEND_API_KEY: "", EMAIL_FROM: "", STRIPE_SECRET_KEY: "",
    },
    stdio: "ignore",
    detached: true,
  });
  let up = false;
  for (let i = 0; i < 60 && !up; i += 1) {
    try { up = (await fetch(`${BASE}/api/health`)).ok; } catch { /* chưa lên */ }
    if (!up) await sleep(500);
  }
  if (!up) { console.error("visual: server không lên"); cleanup(); process.exit(2); }
}

// --- Chrome qua CDP (cùng cách với contrast-audit) ---
chromeTmp = mkdtempSync(path.join(tmpdir(), "polisha-visual-chrome-"));
chrome = spawn(CHROME, [
  "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
  "--force-prefers-reduced-motion",
  "--remote-debugging-port=9232", "--window-size=1440,1000",
  `--user-data-dir=${chromeTmp}`,
  "about:blank",
], { stdio: "ignore" });
let targets = null;
for (let i = 0; i < 60 && !targets; i += 1) {
  try {
    const res = await fetch("http://127.0.0.1:9232/json");
    if (res.ok) {
      const list = await res.json();
      if (list[0]?.webSocketDebuggerUrl) targets = list;
    }
  } catch { /* Chrome chưa mở cổng debug */ }
  if (!targets) await sleep(500);
}
if (!targets) { console.error("visual: Chrome CDP không lên sau 30s"); cleanup(); process.exit(2); }
ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error("CDP websocket timeout")), 15000);
  ws.addEventListener("open", () => { clearTimeout(timer); resolve(); }, { once: true });
  ws.addEventListener("error", (e) => { clearTimeout(timer); reject(e); }, { once: true });
});
let id = 0; const pending = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise((res) => {
  const i = ++id; pending.set(i, res);
  ws.send(JSON.stringify({ id: i, method, params }));
});
await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
async function evalJs(expression) {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r?.exceptionDetails) console.error("eval error", JSON.stringify(r.exceptionDetails).slice(0, 300));
  return r?.result?.value;
}
async function go(p) {
  await send("Page.navigate", { url: BASE + p });
  await sleep(1500);
  // Đóng băng animation + cuộn hết trang để reveal chạy xong, rồi về đầu:
  // ảnh chụp phải ổn định giữa các lần chạy.
  await evalJs(`(()=>{const st=document.createElement('style');st.textContent='*,*::before,*::after{animation:none!important;transition:none!important}.reveal,.sticky-cta,.hero-in{opacity:1!important;filter:none!important;transform:none!important}';document.head.appendChild(st)})()`);
  await evalJs(`(async()=>{const h=document.body.scrollHeight;for(let y=0;y<h;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)})()`);
  await sleep(350);
}

// Kiểm tra bố cục trong trang. Trả về danh sách lỗi {kind, detail}.
const LAYOUT_AUDIT = `(() => {
  const vw = innerWidth;
  const errors = [];
  const label = (el) => {
    const cls = typeof el.className === 'string' ? el.className.split(/\\s+/).slice(0,3).join('.') : '';
    const text = (el.textContent || '').trim().replace(/\\s+/g,' ').slice(0, 40);
    return el.tagName.toLowerCase() + (cls ? '.' + cls : '') + (text ? ' "' + text + '"' : '');
  };
  const visible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const clippedByAncestor = (el) => {
    for (let n = el.parentElement; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (/(hidden|clip)/.test(cs.overflowX) || /(hidden|clip)/.test(cs.overflow)) return true;
    }
    return false;
  };
  if (document.documentElement.scrollWidth > vw + 1) {
    errors.push({ kind: 'h-scroll', detail: 'scrollWidth ' + document.documentElement.scrollWidth + ' > viewport ' + vw });
  }
  const els = [...document.querySelectorAll('body *')];
  let overflowCount = 0;
  for (const el of els) {
    if (!visible(el) || el.closest('[aria-hidden="true"]')) continue;
    const r = el.getBoundingClientRect();
    // Tràn ngang thật: vượt mép viewport mà không bị ancestor cắt (aura/marquee trang trí thì bị cắt).
    if ((r.right > vw + 2 || r.left < -2) && r.width <= vw * 1.5 && !clippedByAncestor(el)) {
      if (overflowCount < 6) errors.push({ kind: 'h-overflow', detail: label(el) + ' left=' + Math.round(r.left) + ' right=' + Math.round(r.right) + ' vw=' + vw });
      overflowCount += 1;
    }
    // Chữ bị cắt: nội dung rộng hơn hộp, overflow hidden, không phải ellipsis chủ đích.
    const cs = getComputedStyle(el);
    const directText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (directText && !/(^| )sr-only( |$)/.test(typeof el.className === 'string' ? el.className : '')
        && cs.overflowX === 'hidden' && cs.textOverflow !== 'ellipsis'
        && el.scrollWidth > el.clientWidth + 4 && el.clientWidth > 0) {
      errors.push({ kind: 'text-clipped', detail: label(el) + ' scrollW=' + el.scrollWidth + ' clientW=' + el.clientWidth });
    }
    if (el.tagName === 'IMG' && el.complete && el.naturalWidth === 0 && el.getAttribute('src')) {
      errors.push({ kind: 'broken-img', detail: label(el) + ' src=' + (el.getAttribute('src') || '').slice(0, 60) });
    }
  }
  for (const el of document.querySelectorAll('button, a')) {
    if (!visible(el) || el.closest('[aria-hidden="true"]')) continue;
    if (/(^| )sr-only( |$)/.test(typeof el.className === 'string' ? el.className : '')) continue;
    if (el.scrollWidth > el.clientWidth + 4 && el.clientWidth > 0) {
      errors.push({ kind: 'label-clipped', detail: label(el) + ' scrollW=' + el.scrollWidth + ' clientW=' + el.clientWidth });
    }
  }
  // Chỉ nhãn điều hướng/tab/nút mới không được cắt; tiêu đề card truncate là chủ đích.
  for (const el of document.querySelectorAll('.truncate')) {
    if (!visible(el) || !el.closest('nav, [role="tablist"], button, a')) continue;
    if (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0) {
      errors.push({ kind: 'label-clipped', detail: label(el) + ' truncate scrollW=' + el.scrollWidth + ' clientW=' + el.clientWidth });
    }
  }
  // Nút lệch: nút/link cùng cha, cùng hàng, chiều cao chênh > 6px.
  const byParent = new Map();
  for (const el of document.querySelectorAll('button, a')) {
    if (!visible(el) || !el.parentElement) continue;
    const r = el.getBoundingClientRect();
    if (r.height < 20 || r.width < 40) continue;
    const key = el.parentElement;
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push({ el, r });
  }
  for (const group of byParent.values()) {
    for (let i = 0; i < group.length; i += 1) {
      for (let j = i + 1; j < group.length; j += 1) {
        const a = group[i], b = group[j];
        if (Math.abs(a.r.top - b.r.top) < 4 && Math.abs(a.r.height - b.r.height) > 6) {
          errors.push({ kind: 'button-height-mismatch', detail: label(a.el) + ' h=' + Math.round(a.r.height) + ' vs ' + label(b.el) + ' h=' + Math.round(b.r.height) });
        }
      }
    }
  }
  // Đè nhau: hai phần tử tương tác chồng lấp đáng kể (không phải cha-con).
  const interactive = [...document.querySelectorAll('button, a, input, select, textarea')]
    .filter(visible).slice(0, 220)
    .map(el => ({ el, r: el.getBoundingClientRect() }))
    .filter(x => x.r.bottom > 0 && x.r.top < innerHeight);
  for (let i = 0; i < interactive.length; i += 1) {
    for (let j = i + 1; j < interactive.length; j += 1) {
      const a = interactive[i], b = interactive[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const fixed = (el) => { for (let n = el; n; n = n.parentElement) { const pos = getComputedStyle(n).position; if (pos === 'fixed' || pos === 'sticky') return true; } return false; };
      if (fixed(a.el) || fixed(b.el)) continue;
      if (getComputedStyle(a.el).display === 'inline' || getComputedStyle(b.el).display === 'inline') continue;
      if ((a.el.tagName === 'INPUT' && getComputedStyle(b.el).position === 'absolute')
          || (b.el.tagName === 'INPUT' && getComputedStyle(a.el).position === 'absolute')) continue;
      const ox = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const oy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (ox > 8 && oy > 8) {
        const smaller = Math.min(a.r.width * a.r.height, b.r.width * b.r.height);
        if (ox * oy > smaller * 0.35) {
          errors.push({ kind: 'interactive-overlap', detail: label(a.el) + ' đè ' + label(b.el) });
        }
      }
    }
  }
  // Tap target mobile quá nhỏ (chỉ cảnh báo ở audit mobile qua innerWidth).
  if (vw <= 480) {
    let small = 0;
    for (const el of document.querySelectorAll('button, a')) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      const text = (el.textContent || '').trim();
      if (el.tagName === 'A' && getComputedStyle(el).display === 'inline') continue;
      if (text && r.height > 0 && r.height < 32 && r.width > 24) {
        if (small < 6) errors.push({ kind: 'tap-target-small', detail: label(el) + ' h=' + Math.round(r.height) });
        small += 1;
      }
    }
  }
  return { errors, scrollHeight: document.documentElement.scrollHeight, title: document.title };
})()`;

async function fingerprint(pngBase64) {
  return evalJs(`(async () => {
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = 'data:image/png;base64,${pngBase64}'; });
    const c = document.createElement('canvas'); c.width = 32; c.height = 18;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, 32, 18);
    const d = ctx.getImageData(0, 0, 32, 18).data;
    const out = [];
    for (let i = 0; i < d.length; i += 4) out.push(Math.round(0.299*d[i] + 0.587*d[i+1] + 0.114*d[i+2]));
    return out;
  })()`);
}

const baseline = !UPDATE && existsSync(BASELINE_PATH)
  ? JSON.parse(readFileSync(BASELINE_PATH, "utf8"))
  : null;
const results = {};
let layoutErrors = 0;
let diffFailures = 0;

for (const [label, w, h, mobile] of VIEWPORTS) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
  await send("Network.clearBrowserCookies");
  const pages = [...PUBLIC];
  for (const p of pages) {
    await go(p);
    const audit = await evalJs(LAYOUT_AUDIT);
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    const name = `${label}${p === "/" ? "-home" : p.replace(/\//g, "-")}.png`;
    writeFileSync(path.join(OUT, name), Buffer.from(data, "base64"));
    const fp = await fingerprint(data);
    const key = `${label} ${p}`;
    results[key] = { fingerprint: fp, scrollHeight: audit?.scrollHeight ?? 0 };
    const errs = audit?.errors ?? [];
    layoutErrors += errs.length;
    let diffNote = "";
    if (baseline?.pages?.[key]) {
      const raw = baseline.pages[key].fingerprint;
      const base = typeof raw === "string" ? [...Buffer.from(raw, "base64")] : raw;
      const mad = fp.reduce((s, v, i) => s + Math.abs(v - (base[i] ?? 0)), 0) / fp.length;
      diffNote = ` diff=${mad.toFixed(2)}`;
      if (mad > DIFF_THRESHOLD) { diffFailures += 1; diffNote += " DIFF-FAIL"; }
    } else if (!UPDATE) {
      diffNote = " (chưa có baseline)";
    }
    console.log(`${key}: layout=${errs.length}${diffNote}`);
    for (const e of errs) console.log(`  [${e.kind}] ${e.detail}`);
  }
  // Đăng nhập demo rồi chụp app.
  await go("/login");
  const demo = await evalJs(`fetch('/api/auth/demo',{method:'POST'}).then(r=>r.status)`);
  console.log(label, "demo", demo);
  for (const p of APP) {
    await go(p);
    const audit = await evalJs(LAYOUT_AUDIT);
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    const name = `${label}${p.replace(/\//g, "-")}.png`;
    writeFileSync(path.join(OUT, name), Buffer.from(data, "base64"));
    const fp = await fingerprint(data);
    const key = `${label} ${p}`;
    results[key] = { fingerprint: fp, scrollHeight: audit?.scrollHeight ?? 0 };
    const errs = audit?.errors ?? [];
    layoutErrors += errs.length;
    let diffNote = "";
    if (baseline?.pages?.[key]) {
      const raw = baseline.pages[key].fingerprint;
      const base = typeof raw === "string" ? [...Buffer.from(raw, "base64")] : raw;
      const mad = fp.reduce((s, v, i) => s + Math.abs(v - (base[i] ?? 0)), 0) / fp.length;
      diffNote = ` diff=${mad.toFixed(2)}`;
      if (mad > DIFF_THRESHOLD) { diffFailures += 1; diffNote += " DIFF-FAIL"; }
    } else if (!UPDATE) {
      diffNote = " (chưa có baseline)";
    }
    console.log(`${key}: layout=${errs.length}${diffNote}`);
    for (const e of errs) console.log(`  [${e.kind}] ${e.detail}`);
  }
}

// Width sweep (layout only) in Vietnamese: the owner's real language at
// Safari/MacBook widths, where EN-only desktop/mobile shots hid breakage.
for (const [label, w, h, mobile] of WIDTH_SWEEP) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
  await send("Network.setCookie", { name: "polisha_locale", value: "vi", url: BASE });
  for (const p of SWEEP_PAGES) {
    await go(p);
    const audit = await evalJs(LAYOUT_AUDIT);
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    const name = `${label}-vi${p === "/" ? "-home" : p.replace(/\//g, "-")}.png`;
    writeFileSync(path.join(OUT, name), Buffer.from(data, "base64"));
    const errs = audit?.errors ?? [];
    layoutErrors += errs.length;
    console.log(`${label} vi ${p}: layout=${errs.length}`);
    for (const e of errs) console.log(`  [${e.kind}] ${e.detail}`);
  }
}

if (UPDATE) {
  mkdirSync(path.dirname(BASELINE_PATH), { recursive: true });
  writeFileSync(BASELINE_PATH, JSON.stringify({
    version: 1,
    note: "Fingerprint 32x18 grayscale của viewport screenshot. Cập nhật: npm run build && node scripts/visual-regression.mjs --update. PNG nằm ở thư mục --out (mặc định /tmp/polisha-visual), không commit ảnh để repo nhẹ.",
    diffThreshold: DIFF_THRESHOLD,
    // fingerprint lưu base64 (576 byte/trang) cho repo nhẹ
    pages: Object.fromEntries(Object.entries(results).map(([k, v]) => [k, {
      fingerprint: Buffer.from(v.fingerprint).toString("base64"),
      scrollHeight: v.scrollHeight,
    }])),
  }, null, 1));
  console.log(`Baseline đã ghi: ${Object.keys(results).length} trang -> ${BASELINE_PATH}`);
}
console.log(`TOTAL layout errors: ${layoutErrors}, diff failures: ${diffFailures}, shots: ${OUT}`);
cleanup();
process.exit(layoutErrors > 0 || diffFailures > 0 ? 1 : 0);
