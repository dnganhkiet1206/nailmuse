// Contrast audit: quét computed style mọi phần tử chữ/placeholder/pill/chip
// trên mọi trang, tính contrast ratio so nền thật (composite ancestor backgrounds).
// Usage: node contrast-audit.mjs [out.json] [--shots dir]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const CHROME = [process.env.CHROME_PATH, process.env.HOME + '/workspace/.chrome/opt/google/chrome/chrome', '/opt/meta-chromium/chrome'].filter(Boolean).find((p) => existsSync(p));
if (!CHROME) { console.error('contrast: không tìm thấy Chrome (đặt CHROME_PATH)'); process.exit(2); }
const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const OUT = process.argv[2] || '/tmp/contrast-audit.json';
const shotsIdx = process.argv.indexOf('--shots');
const SHOTS = shotsIdx > -1 ? process.argv[shotsIdx + 1] : null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const PUBLIC = [
  '/', '/free-tools', '/free-nail-caption-generator',
  '/free-google-review-reply-generator', '/free-google-business-profile-post-generator',
  '/free-january-rebooking-text-generator', '/free-valentine-nail-booking-text-generator',
  '/free-win-back-client-text-generator', '/free-cancellation-waitlist-text-generator',
  '/free-missed-call-text-back-generator',
  '/free-appointment-confirmation-text-generator', '/free-birthday-text-generator',
  '/free-slow-day-text-generator', '/free-referral-text-generator',
  '/free-first-visit-follow-up-text-generator',
  '/free-price-inquiry-text-generator',
  '/free-google-review-request-text-generator',
  '/free-nail-tech-hiring-post-generator',
  '/free-price-increase-announcement-generator',
  '/free-nail-tech-leaving-text-generator',
  '/free-bridal-party-nail-booking-text-generator',
  '/free-holiday-hours-text-generator',
  '/free-grand-opening-announcement-generator',
  '/free-nail-fix-it-text-generator',
  '/free-tet-valentine-nail-booking-text-generator',
  '/free-tax-refund-nail-upgrade-text-generator',
  '/free-prom-nail-booking-text-generator',
  '/free-graduation-nail-booking-text-generator',
  '/free-summer-pedicure-text-generator',
  '/free-back-to-school-nail-text-generator',
  '/free-halloween-nail-text-generator',
  '/free-new-year-nail-text-generator',
  '/free-thanksgiving-nail-booking-text-generator',
  '/free-spring-break-nail-booking-text-generator',
  '/free-fourth-of-july-nail-booking-text-generator',
  '/free-labor-day-nail-booking-text-generator',
  '/free-memorial-day-nail-booking-text-generator',
  '/free-fathers-day-nail-booking-text-generator',
  '/free-standing-appointment-text-generator',
  '/free-nail-add-on-script-generator',
  '/free-nail-aftercare-text-generator',
  '/free-walk-in-wait-text-generator',
  '/free-tech-call-out-reschedule-text-generator',
  '/free-late-arrival-text-generator',
  '/free-no-show-text-generator',
  '/free-running-behind-text-generator',
  '/free-double-booked-text-generator',
  '/free-weather-closure-text-generator',
  '/free-fully-booked-text-generator',
  '/free-nail-tech-vacation-text-generator',
  '/free-nail-tech-left-text-generator',
  '/free-salon-moving-text-generator',
  '/free-salon-hours-change-text-generator',
  '/free-new-nail-tech-welcome-text-generator',
  '/free-new-nail-service-launch-text-generator',
  '/free-discount-request-text-generator',
  '/free-salon-anniversary-text-generator',
  '/free-nail-retail-script-generator',
  '/free-new-neighbor-welcome-text-generator',
  '/free-just-engaged-nail-text-generator',
  '/free-quinceanera-nail-text-generator',
  '/free-baby-shower-nail-text-generator',
  '/free-team-appreciation-nail-text-generator',
  '/free-competition-team-nail-text-generator',
  '/free-job-interview-nail-text-generator',
  '/free-nurse-friendly-nail-text-generator',
  '/free-mens-manicure-text-generator',
  '/free-senior-weekday-nail-text-generator',
  '/free-snowbird-nail-text-generator',
  '/free-vacation-nail-text-generator',
  '/free-new-mom-nail-text-generator',
  '/free-college-campus-nail-text-generator',
  '/free-game-day-nail-text-generator',
  '/free-galentine-nail-text-generator',
  '/free-mardi-gras-nail-text-generator',
  '/free-christmas-nail-booking-text-generator',
  '/free-mothers-day-nail-booking-text-generator',
  '/free-rebooking-script-generator',
  '/empty-chair-calculator', '/login', '/signup', '/forgot-password',
  '/privacy', '/terms', '/polisha-vs-booking-software', '/polisha-vs-fresha',
  '/polisha-vs-glossgenius', '/polisha-vs-vagaro', '/polisha-vs-benadep',
  '/polisha-vs-gostartop', '/nail-salon-marketing',
  '/vietnamese-nail-salon-marketing',
];
const APP = ['/app', '/app/create', '/app/campaigns', '/app/reviews', '/app/rebook', '/app/library', '/app/settings', '/app/welcome'];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const chromeTmp = mkdtempSync(path.join(tmpdir(), 'polisha-contrast-chrome-'));
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  '--remote-debugging-port=9231', '--window-size=1440,1000',
  `--user-data-dir=${chromeTmp}`, 'about:blank',
], { stdio: 'ignore' });
let ws = null;
let cleaned = false;
function cleanup() {
  if (cleaned) return;
  cleaned = true;
  try { ws?.close(); } catch { /* already closed */ }
  try { chrome.kill('SIGTERM'); } catch { /* already gone */ }
  rmSync(chromeTmp, { recursive: true, force: true });
}
process.once('exit', cleanup);
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => { cleanup(); process.exit(130); });
let targets = null;
for (let i = 0; i < 60 && !targets; i += 1) {
  try {
    const res = await fetch('http://127.0.0.1:9231/json');
    if (res.ok) { const list = await res.json(); if (list[0]?.webSocketDebuggerUrl) targets = list; }
  } catch { /* Chrome chưa lên */ }
  if (!targets) await sleep(500);
}
if (!targets) { console.error('contrast: Chrome CDP không lên sau 30s'); cleanup(); process.exit(2); }
ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error('CDP websocket timeout')), 15000);
  ws.addEventListener('open', () => { clearTimeout(timer); resolve(); }, { once: true });
  ws.addEventListener('error', (e) => { clearTimeout(timer); reject(e); }, { once: true });
});
let id = 0; const pending = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise((res) => {
  const i = ++id; pending.set(i, res);
  ws.send(JSON.stringify({ id: i, method, params }));
});
await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
async function evalJs(expression) {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r?.exceptionDetails) console.error('eval error', JSON.stringify(r.exceptionDetails).slice(0, 300));
  return r?.result?.value;
}
async function go(path) {
  await send('Page.navigate', { url: BASE + path });
  await sleep(1600);
  // cuộn hết trang để reveal animation chạy xong, rồi về đầu
  await evalJs(`(()=>{const st=document.createElement('style');st.textContent='.reveal,.hero-in{animation:none!important;opacity:1!important;filter:none!important;transform:none!important}';document.head.appendChild(st)})()`);
  await sleep(300);
}

const SCAN = `(() => {
  const parse = (s) => {
    if (!s) return null;
    const m = s.match(/rgba?\\(([^)]+)\\)/);
    if (m) { const p = m[1].split(',').map(Number); return { r:p[0], g:p[1], b:p[2], a:p[3]===undefined?1:p[3] }; }
    const o = s.match(/oklch\\(([^)]+)\\)/);
    if (o) { // convert via canvas
      const c = document.createElement('canvas').getContext('2d');
      c.fillStyle = s; const v = c.fillStyle;
      const m2 = v.match(/#(..)(..)(..)/);
      if (m2) return { r:parseInt(m2[1],16), g:parseInt(m2[2],16), b:parseInt(m2[3],16), a:1 };
      const m3 = v.match(/rgba?\\(([^)]+)\\)/);
      if (m3) { const p=m3[1].split(',').map(Number); return {r:p[0],g:p[1],b:p[2],a:p[3]===undefined?1:p[3]}; }
    }
    return null;
  };
  const lum = ({r,g,b}) => {
    const f = (v) => { v/=255; return v<=0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055,2.4); };
    return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b);
  };
  const over = (fg, bg) => ({ r: fg.r*fg.a+bg.r*(1-fg.a), g: fg.g*fg.a+bg.g*(1-fg.a), b: fg.b*fg.a+bg.b*(1-fg.a), a:1 });
  const ratio = (a,b) => { const [l1,l2]=[lum(a),lum(b)].sort((x,y)=>y-x); return (l1+0.05)/(l2+0.05); };
  const hex = (c) => '#'+[c.r,c.g,c.b].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
  // nền thật: composite từ ancestor xa nhất xuống; gradient/ảnh -> ghi chú, nền gốc plum
  function bgOf(el) {
    const layers = []; let gradient = false;
    for (let n = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') gradient = true;
      const c = parse(cs.backgroundColor);
      if (c && c.a > 0) layers.push(c);
      if (c && c.a >= 0.999) break;
    }
    let bg = { r:22, g:13, b:18, a:1 }; // #160d12 body
    for (let i = layers.length-1; i >= 0; i--) bg = over(layers[i], bg);
    return { bg, gradient };
  }
  function opacityChain(el) {
    let o = 1;
    for (let n = el; n; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity || '1');
    return o;
  }
  const cls0 = (e) => (e.className && typeof e.className === 'string') ? e.className : '';
  const out = [];
  const els = document.querySelectorAll('body *');
  for (const el of els) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    if (el.closest('[aria-hidden="true"]')) continue;
    if (el.disabled) continue;
    if (/(^| )sr-only( |$)/.test(cls0(el))) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    const cls = (el.className && typeof el.className === 'string') ? el.className : '';
    const directText = [...el.childNodes].some(n => n.nodeType===3 && n.textContent.trim().length>0);
    const isInput = ['INPUT','TEXTAREA','SELECT'].includes(el.tagName);
    const placeholder = isInput ? el.getAttribute('placeholder') : null;
    if (!directText && !placeholder && !isInput) {
      // pill/chip nền sáng lạc tông kể cả không chữ trực tiếp
      if (!/(chip|pill|btn-secondary)/.test(cls)) continue;
    }
    const op = opacityChain(el);
    if (op < 0.05) continue; // intentionally hidden (e.g. sticky CTA before scroll)
    const { bg, gradient } = bgOf(el);
    const fontSize = parseFloat(cs.fontSize);
    const bold = parseInt(cs.fontWeight) >= 700;
    const large = fontSize >= 24 || (fontSize >= 18.66 && bold);
    const need = large ? 3 : 4.5;
    const text = (el.textContent || '').trim().slice(0, 60);
    const base = { tag: el.tagName.toLowerCase(), cls: cls.slice(0,120), text, fontSize, bg: hex(bg), gradient, disabled: !!el.disabled };
    if (directText || isInput) {
      let fg = parse(cs.color);
      if (fg) {
        fg = { ...fg, a: fg.a * op };
        const eff = over(fg, bg);
        const r = ratio(eff, bg);
        if (r < need) out.push({ ...base, kind:'text', fg: hex(eff), ratio: +r.toFixed(2), need });
      }
    }
    if (placeholder) {
      const pcs = getComputedStyle(el, '::placeholder');
      let fg = parse(pcs.color);
      if (fg) {
        fg = { ...fg, a: fg.a * parseFloat(pcs.opacity || '1') * op };
        const eff = over(fg, bg);
        const r = ratio(eff, bg);
        if (r < 4.5) out.push({ ...base, kind:'placeholder', text: placeholder.slice(0,60), fg: hex(eff), ratio: +r.toFixed(2), need: 4.5 });
      }
    }
    // nền sáng lạc tông: bề mặt sáng lớn trên web tối (trừ nút vàng/chữ tối chủ đích vẫn ghi để rà)
    const own = parse(cs.backgroundColor);
    if (own && own.a > 0.5 && lum(own) > 0.45 && rect.width > 40 && rect.height > 18) {
      out.push({ ...base, kind:'light-surface', fg: hex(parse(cs.color)||{r:0,g:0,b:0}), ratio: null, need: null, w: Math.round(rect.width), h: Math.round(rect.height) });
    }
  }
  return out;
})()`;

const results = {};
async function scanAll(label, pages) {
  for (const p of pages) {
    await go(p);
    const v = await evalJs(SCAN);
    results[`${label} ${p}`] = v || [];
    const t = (v||[]).filter(x=>x.kind!=='light-surface').length;
    const l = (v||[]).filter(x=>x.kind==='light-surface').length;
    console.log(`${label} ${p}: contrast=${t} light=${l}`);
    if (SHOTS) {
      const { data } = await send('Page.captureScreenshot', { format: 'png' });
      const name = `${label}${p.replace(/\//g,'-') || '-home'}.png`;
      writeFileSync(`${SHOTS}/${name}`, Buffer.from(data, 'base64'));
    }
  }
}

for (const [label, w, h, mobile] of [['desktop',1440,1000,false],['mobile',390,844,true]]) {
  await send('Emulation.setDeviceMetricsOverride', { width:w, height:h, deviceScaleFactor:1, mobile });
  await scanAll(label, PUBLIC);
  await go('/login');
  const demo = await evalJs(`fetch('/api/auth/demo',{method:'POST'}).then(r=>r.status)`);
  console.log(label, 'demo', demo);
  await scanAll(label, APP);
}
// Vietnamese at Safari/MacBook + small-phone widths on key pages.
for (const [label, w, h, mobile] of [['w320',320,780,true],['w768',768,900,false],['w1024',1024,900,false],['w1280',1280,900,false]]) {
  await send('Emulation.setDeviceMetricsOverride', { width:w, height:h, deviceScaleFactor:1, mobile });
  await send('Network.setCookie', { name:'polisha_locale', value:'vi', url: BASE });
  await scanAll(`${label}-vi`, ['/', '/login', '/app', '/app/rebook', '/app/settings']);
}
writeFileSync(OUT, JSON.stringify(results, null, 1));
let tc=0, tl=0;
for (const v of Object.values(results)) { tc += v.filter(x=>x.kind!=='light-surface').length; tl += v.filter(x=>x.kind==='light-surface').length; }
console.log('TOTAL contrast violations:', tc, 'light surfaces:', tl);
cleanup();
process.exit(tc > 0 || tl > 0 ? 1 : 0);
