// Contrast audit: quét computed style mọi phần tử chữ/placeholder/pill/chip
// trên mọi trang, tính contrast ratio so nền thật (composite ancestor backgrounds).
// Usage: node contrast-audit.mjs [out.json] [--shots dir]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const CHROME = process.env.HOME + '/workspace/.chrome/opt/google/chrome/chrome';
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
  '/empty-chair-calculator', '/login', '/signup', '/forgot-password',
  '/privacy', '/terms', '/polisha-vs-booking-software', '/polisha-vs-fresha',
  '/polisha-vs-glossgenius', '/polisha-vs-vagaro', '/polisha-vs-benadep',
  '/polisha-vs-gostartop', '/nail-salon-marketing',
  '/vietnamese-nail-salon-marketing',
];
const APP = ['/app', '/app/create', '/app/campaigns', '/app/reviews', '/app/rebook', '/app/library', '/app/settings', '/app/welcome'];

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  '--remote-debugging-port=9231', '--window-size=1440,1000',
  '--user-data-dir=/tmp/polisha-contrast-chrome', 'about:blank',
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(2500);
const targets = await (await fetch('http://127.0.0.1:9231/json')).json();
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise((res) => {
  const i = ++id; pending.set(i, res);
  ws.send(JSON.stringify({ id: i, method, params }));
});
await send('Page.enable'); await send('Runtime.enable');
async function evalJs(expression) {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r?.exceptionDetails) console.error('eval error', JSON.stringify(r.exceptionDetails).slice(0, 300));
  return r?.result?.value;
}
async function go(path) {
  await send('Page.navigate', { url: BASE + path });
  await sleep(1600);
  // cuộn hết trang để reveal animation chạy xong, rồi về đầu
  await evalJs(`(()=>{const st=document.createElement('style');st.textContent='.reveal,.sticky-cta,.hero-in{animation:none!important;opacity:1!important;filter:none!important;transform:none!important}';document.head.appendChild(st)})()`);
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
    const { bg, gradient } = bgOf(el);
    const op = opacityChain(el);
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
writeFileSync(OUT, JSON.stringify(results, null, 1));
let tc=0, tl=0;
for (const v of Object.values(results)) { tc += v.filter(x=>x.kind!=='light-surface').length; tl += v.filter(x=>x.kind==='light-surface').length; }
console.log('TOTAL contrast violations:', tc, 'light surfaces:', tl);
ws.close(); chrome.kill();
