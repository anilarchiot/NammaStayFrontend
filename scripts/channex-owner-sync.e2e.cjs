// Headless phone-size (390x844) check of the three owner-UI Channex flows, in the app's demo mode, talking to the REAL
// `channex` edge function through the local bridge (backend repo: supabase/functions/channex/e2e/server.ts, port 4400)
// with Supabase and Channex faked. Usage:  BASE=http://localhost:4173 OUT=/tmp/shots node scripts/channex-owner-sync.e2e.cjs
// Exit code 0 only if: (a) new 1-night booking -> 1 availability call for that night only, (b) editing the dates -> 1 availability call
// covering the old AND new night, (c) "Sync now" -> exactly 2 calls (availability + rates & restrictions) and visible feedback.
const puppeteer = require('/workspace/node_modules/puppeteer-core');
const fs = require('fs'); const path = require('path');
const BASE = process.env.BASE || 'http://localhost:4173'; const OUT = process.env.OUT || '/tmp/cx-owner-shots'; const BRIDGE = 'http://127.0.0.1:4400';
fs.mkdirSync(OUT, { recursive: true });
const ymd = (d) => d.toISOString().slice(0, 10);
const day = (n) => ymd(new Date(Date.now() + n * 864e5));
const IN = day(60), OUT_ = day(61), IN2 = day(67), OUT2 = day(68);   // 1 night, then moved +7 days (a window with no seeded demo bookings)
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const results = []; const check = (name, ok, detail) => { results.push({ name, ok: !!ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`); };

const SHIM = `
;window.__nsDemo = { get DB() { return DB; }, load };
RPC.ota_addon_status = () => ({ active: true });
RPC.ota_overview = () => { load(); return DB.beds.filter((b) => b.is_active).map((b) => ({ bed_id: b.id, id: b.id, label: b.label, room: (DB.rooms.find((r) => r.id === b.room_id) || {}).name, room_id: b.room_id, feeds: [], export_url: 'https://example.test/' + b.id + '.ics', token: 't' })); };
RPC.cx_status = () => { load(); const rooms = DB.rooms.slice(0, 2);
  return { link: { cx_property_id: 'f3c19b7b-3082-41e4-aae0-1c73140e0b96', enabled: true, last_push_at: new Date(Date.now() - 3600e3).toISOString(), last_pull_at: null, last_error: null },
    maps: rooms.map((r, i) => ({ group_key: r.id, title: r.name, rate_paise: 70000, beds: DB.beds.filter((b) => b.room_id === r.id).length, cx_room_type_id: 'cx-' + i, cx_rate_plan_id: 'rp-' + i })), groups: [], bookings: [] }; };
`;
const INVOKE = `window.__cxInvoke = async (name, opts) => {
  const d = window.__nsDemo; d.load(); const DB = d.DB; const rooms = DB.rooms.slice(0, 2); const keys = ['double', 'twin'];
  const beds = {}; rooms.forEach((r, i) => { beds[keys[i]] = DB.beds.filter((b) => b.room_id === r.id && b.is_active).map((b) => b.id); });
  const ctx = { property_id: DB.properties[0].id, tz: 'Asia/Kolkata', beds, bookings: DB.bookings };
  const body = { ...opts.body, property_id: opts.body.property_id || ctx.property_id };
  const { ok, j } = await window.__bridge(JSON.stringify(ctx), JSON.stringify(body));   // exposed by the test runner (the page's CSP blocks direct calls)
  return ok ? { data: j, error: null } : { data: j, error: { message: j.error, context: { json: async () => j } } }; };`;

(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.setUserAgent('Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36');
  const errors = []; p.on('pageerror', (e) => errors.push(e.message)); if (process.env.DBG) p.on('console', (m) => console.log('CONSOLE', m.text().slice(0,200)));
  const invokes = [];
  await p.exposeFunction('__bridge', async (ctx, body) => { try { invokes.push(JSON.parse(body)); const r = await fetch(BRIDGE + '/fn', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ctx: JSON.parse(ctx), body: JSON.parse(body) }) }); const j = await r.json(); if (process.env.DBG) console.log('BRIDGE', r.status, JSON.stringify(j).slice(0,300)); return { ok: r.ok, j }; } catch (e) { console.log('BRIDGE ERR', e.message); throw e; } });
  await p.setRequestInterception(true);
  p.on('request', (rq) => {
    const u = rq.url();
    if (u.endsWith('/assets/js/demo-backend.js') || u.includes('/assets/js/demo-backend.js?')) {
      fetch(u.replace(/\?.*/, '')).then((r) => r.text()).then((src) => {
        src = src.replace("functions: { invoke: async (name, opts) => { await new Promise((r) => setTimeout(r, 250));", "functions: { invoke: async (name, opts) => { if (name === 'channex') return window.__cxInvoke(name, opts); await new Promise((r) => setTimeout(r, 250));");
        if (!src.includes('window.__cxInvoke')) throw new Error('shim anchor not found');
        rq.respond({ status: 200, contentType: 'text/javascript', body: src + SHIM });
      }).catch((e) => { console.log('SHIM FAIL', e.message); rq.abort(); });
    } else rq.continue();
  });
  await p.evaluateOnNewDocument((invokeSrc) => {
    localStorage.setItem('ns.demo.on', '1'); localStorage.setItem('ns.demo.session', 'owner@demo.test'); window.NS_CX_TEST = true;
    // eslint-disable-next-line no-eval
    eval(invokeSrc);
  }, INVOKE);
  const log = async () => (await (await fetch(BRIDGE + '/log')).json()).filter((x) => x.method === 'POST' && (x.path === '/availability' || x.path === '/restrictions'));
  await fetch(BRIDGE + '/reset', { method: 'POST' });
  const shot = (n) => p.screenshot({ path: path.join(OUT, n + '.png') });

  // ---------------------------------------------------------------- (a) new 1-night booking
  await p.goto(BASE + '/check-in.html?new=1', { waitUntil: 'networkidle2' }); await p.waitForSelector('#save-confirmed');
  const setv = (sel, v) => p.$eval(sel, (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  await setv('[name="full_name"]', 'Channex Live Test'); await setv('[name="phone"]', '+919840012233');
  await setv('[name="check_in_at"]', IN + 'T14:00'); await setv('[name="check_out_at"]', OUT_ + 'T11:00'); await wait(600);
  const unitVal = await p.$eval('[name="unit"]', (s) => { const o = [...s.options].find((x) => x.value); s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); return o.value; });
  await wait(300); await shot('a1-new-booking-form');
  await p.click('#save-confirmed'); await p.waitForFunction(() => location.pathname.includes('booking-detail'), { timeout: 15000 }); await wait(800);
  const bookingId = new URL(p.url()).searchParams.get('id');
  if (process.env.DBG) console.log('INVOKES', JSON.stringify(invokes));
  let calls = await log();
  check('(a) create → exactly 1 Channex call', calls.length === 1, `calls=${calls.length}`);
  const a = calls[0]?.body?.values || [];
  check('(a) create → /availability, one value, only the booked night', calls[0]?.path === '/availability' && a.length === 1 && a[0].date_from === IN && a[0].date_to === IN, JSON.stringify(a));
  const roomBeds = await p.evaluate((id) => { const d = window.__nsDemo; d.load(); const bk = d.DB.bookings.find((k) => k.id === id); const bed = d.DB.beds.find((x) => x.id === bk.bed_id); return d.DB.beds.filter((x) => x.room_id === bed.room_id && x.is_active).length; }, bookingId);
  check('(a) create → availability = beds in room − 1', a[0] && a[0].availability === roomBeds - 1, `availability=${a[0] && a[0].availability} beds=${roomBeds}`);
  await shot('a2-after-save-booking-detail');

  // ---------------------------------------------------------------- (b) edit the stay dates +7 days
  // the 'Booking saved ✓ — send on WhatsApp?' dialog opens after a new booking: dismiss it like the owner would
  await p.evaluate(() => { [...document.querySelectorAll('.ns-modal button, .ns-modal .ns-x')].find((x) => /not now|×|close/i.test(x.textContent))?.click(); }); await wait(500);
  await p.waitForSelector('#save'); await setv('[name="check_in_at"]', IN2 + 'T14:00'); await setv('[name="check_out_at"]', OUT2 + 'T11:00');
  await shot('b1-edit-dates'); await p.click('#save'); await wait(2500); if (process.env.DBG) { console.log('DB', JSON.stringify(await p.evaluate(() => { const d = window.__nsDemo; d.load(); return d.DB.bookings.filter((k) => new Date(k.check_in_at) > new Date('2026-12-08')).map((k) => [k.bed_id.slice(0,4), k.status, k.check_in_at, k.check_out_at]); })));  console.log('INVOKES-b', JSON.stringify(invokes)); }
  calls = await log(); const b2 = calls[1]?.body?.values || [];
  check('(b) edit → exactly 1 additional Channex call', calls.length === 2, `calls=${calls.length}`);
  const dates = b2.map((v) => v.date_from + '..' + v.date_to).sort();
  check('(b) edit → covers BOTH the original and the new night', JSON.stringify(dates) === JSON.stringify([IN + '..' + IN, IN2 + '..' + IN2].sort()), JSON.stringify(b2.map((v) => [v.date_from, v.date_to, v.availability])));
  const orig = b2.find((v) => v.date_from === IN), moved = b2.find((v) => v.date_from === IN2);
  check('(b) edit → original night re-opened, new night closed', orig && moved && orig.availability === roomBeds && moved.availability === roomBeds - 1, `beds=${roomBeds} old=${orig?.availability} new=${moved?.availability}`);

  // ---------------------------------------------------------------- (c) Sync now on /ota.html
  await p.goto(BASE + '/ota.html', { waitUntil: 'networkidle2' }); await wait(1000);
  const hasBtn = !!(await p.$('#cx-sync'));
  if (!hasBtn) { await shot('c0-ota-no-card'); check('(c) Sync now button present', false, 'card did not render'); }
  else {
    await shot('c1-ota-card');
    const before = (await log()).length;
    await p.$eval('#cx-sync', (e) => e.scrollIntoView({ block: 'center' })); await p.click('#cx-sync');
    await p.waitForSelector('.ns-toast', { timeout: 10000 }); await wait(300);
    const toastText = await p.$eval('.ns-toast', (t) => t.textContent); await shot('c2-sync-toast');
    calls = await log();
    check('(c) Sync now → exactly 2 Channex calls', calls.length - before === 2, `new calls=${calls.length - before}`);
    check('(c) Sync now → availability then rates & restrictions', calls.slice(before).map((x) => x.path).join() === '/availability,/restrictions', calls.slice(before).map((x) => x.path).join());
    const rs = calls[before + 1]?.body?.values?.[0] || {};
    check('(c) restrictions carry every field', ['rate', 'min_stay_arrival', 'min_stay_through', 'max_stay', 'closed_to_arrival', 'closed_to_departure', 'stop_sell'].every((k) => k in rs));
    check('(c) visible toast confirms the sync', /Synced to Channex/.test(toastText), toastText);
    await wait(900); const last = await p.$('#cx-last'); const lastText = last ? await p.$eval('#cx-last', (e) => e.textContent) : '';
    check('(c) status line shows the last send with task IDs', /Full sync/.test(lastText) && /task/.test(lastText), lastText);
    await shot('c3-after-sync');
  }
  check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  const horizontalScroll = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  check('phone layout: no horizontal overflow on /ota.html', !horizontalScroll);
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ base: BASE, viewport: '390x844', bookingId, unitVal, results }, null, 1));
  await b.close();
  process.exit(results.every((r) => r.ok) ? 0 : 1);
})().catch((e) => { console.error('E2E ERROR', e); process.exit(2); });
