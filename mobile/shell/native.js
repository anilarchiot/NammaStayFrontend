/* Native TheNammaStay app. Every screen reads and writes the same Supabase API as the web app (assets/js/core.js). */
import { sb, rpc, q, esc, rupees, toPaise, titleCase, fmtDay, fmtDate, fmtTime, fmtDayTime, ymd, addDays, toInputDT, fromInputDT, setKind, permDefault, compressImage } from '../js/core.js';

const app = document.getElementById('app');
const root = document.documentElement;
const THEME_KEY = 'ns.theme';
const PROP_KEY = 'ns.property';
const X = { pid: null, role: 'owner', name: '', prop: null, pg: false, resort: false, props: [], perms: {} };
const TABS = [['home', 'Home', 'home'], ['bookings', 'Bookings', 'list'], 'fab', ['rooms', 'Rooms', 'bed'], ['more', 'More', 'grid']];
const TAB_IDS = ['home', 'bookings', 'rooms', 'more'];
let stack = [];
let token = 0;

/* ---------- small helpers ---------- */
const safe = (p) => Promise.resolve(p).catch(() => null);
const d = (x) => (x ? fmtDay(x) : '—');
const dt = (x) => (x ? fmtDayTime(x) : '—');
const hue = (s) => [...String(s || '?')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
const ini = (n) => { const p = String(n || '?').trim().split(/\s+/); return esc(((p[0] || '?')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase()); };
const AV = new Map(); let UID = null;
const avUrl = (k) => sb.storage.from('avatars').getPublicUrl(`${k[0] === 'g' ? 'g' : 'u'}/${k.slice(2)}.jpg`).data.publicUrl + '?v=' + encodeURIComponent(AV.get(k) || '');
const avt = (n, cls, key) => (key && AV.has(key)
  ? `<span class="md-av ${cls || ''} has-img" style="--h:${hue(n)}"><img src="${esc(avUrl(key))}" alt="" loading="lazy" onerror="this.remove()">${esc(ini(n))}</span>`
  : av(ini(n), hue(n), cls || ''));
const avBtn = (n, key, cls) => `<button type="button" class="nv-avbtn" data-do="photo" data-arg="${key}" aria-label="Change photo">${avt(n, cls, key)}<i>${ic('plus', 14)}</i></button>`;
async function loadAvatars() {
  AV.clear();
  for (const f of ['g', 'u']) {
    try { const { data } = await sb.storage.from('avatars').list(f, { limit: 1000 }); (data || []).forEach((o) => { if (/\.jpg$/.test(o.name)) AV.set(`${f}:${o.name.replace(/\.jpg$/, '')}`, o.updated_at || o.created_at || '1'); }); } catch (e) { /* bucket not available */ }
  }
}
const ib = (icon, g) => `<span class="md-ib${g ? ' g' : ''}">${ic(icon, 20)}</span>`;
const chev = () => ic('chev', 18);
const STATUS_KIND = { confirmed: 's-confirmed', pending: 's-pending', checked_in: 's-in', checked_out: 's-out', cancelled: 's-cancel', no_show: 's-noshow', arrived: 's-in', expected: 's-confirmed', paid: 'pay-paid' };
const spill = (s) => pill(esc(titleCase(s)), STATUS_KIND[s] || 'muted');
const dueOrPaid = (b) => (Number(b.balance_paise) > 0 ? pill(`${rupees(b.balance_paise)} due`, Number(b.paid_paise) > 0 ? 'pay-part' : 'pay-due') : pill('Paid', 'pay-paid'));
const isMgr = () => X.role === 'owner' || X.role === 'manager';
const empty = (t, s) => `<div class="md-sec"><div class="md-card nv-empty"><b>${esc(t)}</b>${s ? `<span>${esc(s)}</span>` : ''}</div></div>`;
const skel = () => '<div class="md-sec"><i class="md-skel nv-skel"></i></div><div class="md-sec"><i class="md-skel nv-skel"></i></div>';
const istHour = () => Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23' }).format(new Date()));
const greet = () => { const h = istHour(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
const opts = (list, on) => list.map(([v, l]) => `<option value="${esc(v)}"${v === on ? ' selected' : ''}>${esc(l)}</option>`).join('');
const fld = (label, inner) => `<label class="nv-f"><span>${esc(label)}</span>${inner}</label>`;
const inp = (name, val = '', attrs = '') => `<input class="nv-in" name="${name}" value="${esc(val)}" ${attrs}>`;
const rangeOf = (k) => {
  const t = ymd(); const [y, m] = t.split('-').map(Number);
  if (k === 'today') return [t, t];
  if (k === '7d') return [addDays(t, -6), t];
  if (k === '90d') return [addDays(t, -89), t];
  if (k === 'last') { const a = new Date(Date.UTC(y, m - 2, 1)); const z = new Date(Date.UTC(y, m - 1, 0)); return [a.toISOString().slice(0, 10), z.toISOString().slice(0, 10)]; }
  if (k === 'fy') return [`${m >= 4 ? y : y - 1}-04-01`, t];
  return [`${t.slice(0, 7)}-01`, t];
};
const PERIODS = [['month', 'This month'], ['last', 'Last month'], ['90d', '90 days'], ['fy', 'This year']];
const periodChips = (act, on, list = PERIODS) => `<div class="md-chips">${list.map(([k, l]) => `<button class="md-chip${k === on ? ' on' : ''}" data-do="${act}" data-arg="${k}">${l}</button>`).join('')}</div>`;
const kvs = (rows) => rows.filter(Boolean).map(([k, v, c]) => kv(esc(k), v, c || '')).join('');

function toast(msg, bad) {
  let t = document.getElementById('nv-toast');
  if (!t) { t = document.createElement('div'); t.id = 'nv-toast'; document.body.appendChild(t); }
  t.textContent = msg; t.className = bad ? 'bad show' : 'show';
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), bad ? 4500 : 2600);
}
const fail = (e) => toast(e && e.message ? e.message : String(e), true);
const confirmAsk = (msg) => window.confirm(msg);

/* ---------- theme ---------- */
const theme = () => { try { return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch (e) { return 'light'; } };
function applyTheme() { if (theme() === 'dark') root.dataset.theme = 'dark'; else delete root.dataset.theme; }
function setTheme(t) { try { if (t === 'dark') localStorage.setItem(THEME_KEY, 'dark'); else localStorage.removeItem(THEME_KEY); } catch (e) { /* ignore */ } applyTheme(); app.querySelectorAll('[data-theme-pick]').forEach((b) => b.classList.toggle('on', b.dataset.themePick === t)); }
applyTheme();

/* ---------- session and property context ---------- */
async function boot() {
  app.innerHTML = '<div class="nv-boot"><i class="md-skel nv-skel"></i></div>';
  const { data } = await sb.auth.getSession();
  if (!data || !data.session) { location.replace('login.html?next=app.html'); return false; }
  let mem = [];
  try { mem = (await rpc('my_memberships')) || []; } catch (e) { mem = []; }
  X.props = mem; UID = data.session.user.id;
  if (!mem.length) { app.innerHTML = `<div class="nv-boot"><div class="md-card nv-empty"><b>No property yet</b><span>This account isn’t linked to a property. Ask the owner to add you as team, or finish setup with the owner account.</span><button class="md-btn" data-do="signout">Sign out</button></div></div>`; return false; }
  const saved = localStorage.getItem(PROP_KEY);
  const cur = mem.find((m) => m.property_id === saved) || mem[0];
  X.pid = cur.property_id; X.role = cur.role; X.name = cur.display_name || ''; localStorage.setItem(PROP_KEY, X.pid);
  const [prop, pg, resort] = await Promise.all([
    safe(q(sb.from('properties').select('id, name, kind, city, role_permissions').eq('id', X.pid).single())),
    safe(rpc('pg_mode', { p_property: X.pid })), safe(rpc('resort_mode', { p_property: X.pid }))]);
  X.prop = prop || { name: cur.property_name }; X.pg = !!pg; X.resort = !!resort;
  X.perms = (prop && prop.role_permissions) || {};
  try { setKind(X.resort ? 'resort' : (prop && prop.kind) || 'hostel'); } catch (e) { /* ignore */ }
  await loadAvatars();
  return true;
}
const P = () => ({ p_property: X.pid });
const allow = (perm) => (X.role === 'owner' ? true : typeof (X.perms[X.role] || {})[perm] === 'boolean' ? X.perms[X.role][perm] : permDefault(X.role, perm));
const unitWord = () => (X.prop && X.prop.kind && X.prop.kind !== 'hostel' ? 'room' : 'bed');

/* ---------- router ---------- */
const S = {};
function tabBar(id) {
  const on = TAB_IDS.includes(id) ? id : (S[id] && S[id].tab) || null;
  return `<nav class="md-tabbar" aria-label="Main">${TABS.map((t) => t === 'fab'
    ? `<button class="md-fab" data-sheet="quick" aria-label="Quick actions">${ic('plus', 26)}</button>`
    : `<button class="md-tab" data-go="${t[0]}"${t[0] === on ? ' aria-current="page"' : ''}><i>${ic(t[2])}</i>${t[1]}</button>`).join('')}</nav>`;
}
const SHEET = '<div class="md-sheet-wrap" aria-hidden="true"><button class="md-scrim" data-close aria-label="Close"></button><div class="md-sheet" role="dialog" aria-modal="true"><div class="md-grab"></div><div class="md-sheet-c"></div></div></div>';
function frame(id, m) {
  const push = !TAB_IDS.includes(id);
  const left = push ? `<button class="md-icbtn" data-back aria-label="Back">${ic('back')}</button>${m.left || ''}` : (m.left || '');
  return `<div class="md-top${push ? ' is-push' : ''}"><div class="md-top-l">${left}</div><div class="md-top-t">${esc(m.title || '')}</div><div class="md-top-r">${m.right || ''}</div></div>
    <div class="md-body${push ? ' is-push' : ''}">${m.body}</div>${m.bar ? `<div class="md-actionbar">${m.bar}</div>` : ''}${push ? '' : tabBar(id)}${SHEET}`;
}
async function render(id, arg, keepScroll) {
  const my = ++token;
  const scroll = keepScroll ? (app.querySelector('.md-body') || {}).scrollTop : 0;
  if (!keepScroll) app.innerHTML = frame(id, { title: '', body: skel() });
  let m;
  try { m = await S[id](arg); } catch (e) { m = { title: 'Something went wrong', body: `<div class="md-sec"><div class="md-card" style="display:flex;gap:var(--s3);align-items:center;padding:var(--s4)">${avBtn(X.name || 'Me', 'u:' + UID, 'lg')}<div><b>${esc(X.name || 'My profile')}</b><div class="md-muted">Tap your photo to change it</div></div></div></div><div class="md-sec"><div class="md-card nv-empty"><b>Couldn’t load</b><span>${esc(e.message || e)}</span><button class="md-btn sm" data-do="retry">Try again</button></div></div>` }; }
  if (my !== token) return;
  app.dataset.screen = id;
  app.innerHTML = frame(id, m);
  const body = app.querySelector('.md-body'); const top = app.querySelector('.md-top');
  if (body && top) body.addEventListener('scroll', () => top.classList.toggle('is-solid', body.scrollTop > 34), { passive: true });
  if (body && scroll) body.scrollTop = scroll;
  if (m.wire) m.wire(app);
}
function go(id, arg) {
  if (!S[id]) return;
  if (TAB_IDS.includes(id)) stack = [{ id, arg }];
  else { stack.push({ id, arg }); history.pushState({ nv: 1 }, ''); }
  render(id, arg);
}
function back() { if (stack.length > 1) { stack.pop(); const t = stack[stack.length - 1]; render(t.id, t.arg); } }
const reload = () => { const t = stack[stack.length - 1]; return render(t.id, t.arg, true); };
window.addEventListener('popstate', () => { if (!closeSheet()) back(); });

/* ---------- sheets ---------- */
function openSheet(html, wire) {
  const wrap = app.querySelector('.md-sheet-wrap'); if (!wrap) return;
  const c = wrap.querySelector('.md-sheet-c'); c.innerHTML = html;
  wrap.classList.add('open'); wrap.setAttribute('aria-hidden', 'false');
  if (wire) wire(c);
}
function closeSheet() {
  const wrap = app.querySelector('.md-sheet-wrap'); if (!wrap) return false;
  const was = wrap.classList.contains('open'); wrap.classList.remove('open'); wrap.setAttribute('aria-hidden', 'true'); return was;
}
const vals = (el) => Object.fromEntries([...el.querySelectorAll('[name]')].map((i) => [i.name, i.type === 'checkbox' ? i.checked : i.value.trim()]));
async function busy(btn, fn) {
  if (btn) btn.disabled = true;
  try { await fn(); } catch (e) { fail(e); } finally { if (btn) btn.disabled = false; }
}

/* ================= HOME ================= */
const header = () => ({
  left: `<button class="md-switch" data-sheet="property" aria-label="Switch property"><i translate="no">${ini(X.prop.name)}</i><span>${esc(X.prop.name || 'Property')}</span>${ic('down', 16)}</button>`,
  right: `<button class="md-icbtn" data-go="notifications" aria-label="Notifications">${ic('bell')}<span class="md-dot" id="nv-dot" hidden></span></button>`
});
let ac, lastUnread = null, bellTimer;
function chime() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    [[880, 0], [1318, 0.16]].forEach(([f, at]) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
      o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.75);
    });
    navigator.vibrate && navigator.vibrate([120, 80, 120]);
  } catch (e) { /* audio blocked until first tap */ }
}
document.addEventListener('pointerdown', () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) { /* ignore */ } }, { once: true });
async function bellDot() {
  const r = await safe(q(sb.from('notifications').select('id', { count: 'exact', head: true }).eq('property_id', X.pid).is('read_at', null), { withCount: true }));
  const n = r ? r.count || 0 : 0;
  const dot = document.getElementById('nv-dot'); if (dot) dot.hidden = !(n > 0);
  if (lastUnread !== null && n > lastUnread) chime();
  lastUnread = n;
  if (!bellTimer) bellTimer = setInterval(bellDot, 20000);
}
const arrRow = (b, kind) => row(avt(b.guest, '', b.guest_id ? 'g:' + b.guest_id : ''), esc(b.guest), `${esc(b.bed ? b.room + ' · ' + b.bed : b.room || '')} · ${kind === 'out' ? 'by ' + fmtTime(b.check_out_at) : fmtTime(b.check_in_at)}`,
  kind === 'in' ? `<span class="md-btn sm" data-do="act" data-act="check_in" data-arg="${b.id}">Check in</span>` : kind === 'out' ? (b.overdue ? pill('Overdue', 'bad') : `<span class="md-btn sm" data-do="act" data-act="check_out" data-arg="${b.id}">Check out</span>`) : pill(esc(titleCase(b.status)), STATUS_KIND[b.status] || 'muted')).replace('<button class="md-row"', `<button class="md-row" data-go="booking" data-arg="${b.id}"`);

S.home = async () => {
  if (X.pg) return pgHome();
  const [s, hk, fc, sp] = await Promise.all([rpc('dashboard_summary', P()), safe(rpc('hk_counts', P())), safe(rpc('formc_due_count', P())), safe(rpc('setup_progress', P()))]);
  setTimeout(bellDot, 0);
  const occ = s.beds_total ? Math.round(100 * s.beds_occupied / s.beds_total) : 0;
  const delta = s.revenue_yesterday ? Math.round(100 * (s.revenue_today - s.revenue_yesterday) / s.revenue_yesterday) : null;
  const toClean = hk ? (hk.dirty || 0) + (hk.cleaning || 0) : null;
  const inHouse = (s.arriving || []).filter((b) => b.status === 'checked_in');
  const arriving = (s.arriving || []).filter((b) => b.status !== 'checked_in');
  const steps = sp && !sp.done_at ? [['Property details', sp.details], [`${titleCase(unitWord())}s`, sp.rooms], ['UPI ID', sp.upi], ['First booking', sp.booking]] : [];
  const done = steps.filter((x) => x[1]).length;
  const m = {
    title: 'Today', ...header(),
    body: `${LT('Today', `${fmtDay(s.today)} · ${greet()}${X.name ? ', ' + esc(X.name.split(' ')[0]) : ''}`)}
      <div class="md-sec"><div class="md-hero"><div><div class="md-hero-k">Occupancy tonight</div><div class="md-hero-n">${s.beds_occupied} / ${s.beds_total}</div>
        <div class="md-hero-s">${rupees(s.revenue_today)} collected today${delta === null ? '' : ` · ${delta >= 0 ? '▲' : '▼'} ${Math.abs(delta)}% vs yesterday`}</div></div>${ring(occ)}</div></div>
      <div class="md-sec"><div class="md-bento">
        <button class="md-tile" data-seg-jump="today:0">${ic('checkin')}<span><span class="md-tile-n">${s.checkins_today}</span><br><span class="md-tile-l">Arrivals · ${s.checkins_today - s.checkins_pending} done</span></span></button>
        <button class="md-tile" data-seg-jump="today:1">${ic('checkout')}<span><span class="md-tile-n">${s.checkouts_today}</span><br><span class="md-tile-l">Departures${s.checkouts_late ? ' · ' + s.checkouts_late + ' late' : ''}</span></span></button>
        <button class="md-tile warn" data-go="rooms">${ic('sparkle')}<span><span class="md-tile-n">${toClean === null ? '—' : toClean}</span><br><span class="md-tile-l">To clean</span></span></button>
        <button class="md-tile warn" data-go="payments">${ic('wallet')}<span><span class="md-tile-n">${rupees(s.dues_paise)}</span><br><span class="md-tile-l">Balance due · ${s.dues_count} guest${s.dues_count === 1 ? '' : 's'}</span></span></button></div></div>
      ${fc > 0 ? `<div class="md-sec"><button class="md-ai nv-ai" data-go="formc"><span class="md-ai-i">${ic('doc', 18)}</span><div><p><b>Form C:</b> ${fc} foreign guest${fc === 1 ? '' : 's'} to report.</p></div></button></div>` : ''}
      ${steps.length ? `<div class="md-sec">${secH('Finish setting up', `${done}/${steps.length}`)}<div class="md-card">${steps.map(([l, ok]) => `<div class="nv-chk">${ic(ok ? 'check' : 'x', 16)}<span class="${ok ? 'md-muted' : ''}">${esc(l)}</span></div>`).join('')}<div class="md-progress"><i style="width:${Math.round(100 * done / steps.length)}%"></i></div></div></div>` : ''}
      ${seg('today', ['Arrivals', 'Departures', 'In-house'])}
      ${panel('today', 0, arriving.length ? `<div class="md-group md-card">${arriving.map((b) => arrRow(b, 'in')).join('')}</div>` : empty('No arrivals', 'Nothing pending for today.'))}
      ${panel('today', 1, (s.departing || []).length ? `<div class="md-group md-card">${s.departing.map((b) => arrRow(b, 'out')).join('')}</div>` : empty('No departures', 'No one is due to leave today.'))}
      ${panel('today', 2, inHouse.length ? `<div class="md-group md-card">${inHouse.map((b) => arrRow(b, 'house')).join('')}</div>` : empty('No one in-house', 'Checked-in guests appear here.'))}
      ${s.series && s.series.length ? `<div class="md-sec">${secH('Next 7 days')}<div class="md-card"><div class="nv-bars">${s.series.map((x) => `<div><i style="height:${s.beds_total ? Math.max(4, Math.round(100 * x.occupied / s.beds_total)) : 4}%"></i><small>${new Date(x.day + 'T12:00:00Z').toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' }).slice(0, 2)}</small></div>`).join('')}</div></div></div>` : ''}`
  };
  return m;
};
async function pgHome() {
  const s = await rpc('pg_dashboard', P());
  setTimeout(bellDot, 0);
  const occ = s.beds_total ? Math.round(100 * s.beds_occupied / s.beds_total) : 0;
  return {
    title: 'Today', ...header(),
    body: `${LT('Today', `${fmtDay(s.today)} · ${greet()}${X.name ? ', ' + esc(X.name.split(' ')[0]) : ''}`)}
      <div class="md-sec"><div class="md-hero"><div><div class="md-hero-k">Beds occupied</div><div class="md-hero-n">${s.beds_occupied} / ${s.beds_total}</div><div class="md-hero-s">${rupees(s.collected_month_paise)} collected this month</div></div>${ring(occ)}</div></div>
      <div class="md-sec"><div class="md-bento">
        <button class="md-tile warn" data-go="pgpay">${ic('wallet')}<span><span class="md-tile-n">${rupees(s.due_now_paise)}</span><br><span class="md-tile-l">Rent due now</span></span></button>
        <button class="md-tile warn" data-go="tenants">${ic('flag')}<span><span class="md-tile-n">${rupees(s.overdue_paise)}</span><br><span class="md-tile-l">Overdue</span></span></button>
        <button class="md-tile" data-go="tenants">${ic('people')}<span><span class="md-tile-n">${s.tenants}</span><br><span class="md-tile-l">Tenants · ${s.on_notice} on notice</span></span></button>
        <button class="md-tile" data-go="tenants">${ic('bed')}<span><span class="md-tile-n">${(s.vacant || []).length}</span><br><span class="md-tile-l">Vacant beds</span></span></button></div></div>
      <div class="md-sec">${secH('Rent to collect')}${(s.dues || []).length ? `<div class="md-group md-card">${s.dues.map((t) => row(avt(t.name), esc(t.name), `${esc(t.bed)} · since ${d(t.oldest)}`, pill(rupees(t.due_paise), t.late ? 'bad' : 'warn'), 'tenants').replace('<button class="md-row"', `<button class="md-row" data-do="tenant" data-arg="${t.id}"`).replace(' data-go="tenants"', '')).join('')}</div>` : empty('All rent collected', '')}</div>
      ${(s.rent_days || []).length ? `<div class="md-sec">${secH('Rent due this week')}<div class="md-group md-card">${s.rent_days.map((t) => row(avt(t.name), esc(t.name), `${esc(t.bed)} · ${d(t.day)}`, `<b>${rupees(t.amount_paise)}</b>`)).join('')}</div></div>` : ''}
      ${(s.leaving || []).length ? `<div class="md-sec">${secH('Leaving soon')}<div class="md-group md-card">${s.leaving.map((t) => row(avt(t.name), esc(t.name), `${esc(t.bed)} · ${d(t.day)}`, pill('Notice', 'warn'))).join('')}</div></div>` : ''}
      ${(s.recent || []).length ? `<div class="md-sec">${secH('Recent payments', 'All', 'pgpay')}<div class="md-group md-card">${s.recent.map((p) => row(ib(p.method === 'cash' ? 'cash' : 'upi', 1), esc(p.name), `${esc(p.code)} · ${esc(p.method)}${p.for ? ' · ' + esc(p.for) : ''}`, `<b>${p.kind === 'refund' ? '−' : ''}${rupees(p.amount_paise)}</b>`)).join('')}</div></div>` : ''}`
  };
}

/* ================= BOOKINGS ================= */
const BK = { status: null, q: '', rows: [], done: false, counts: null };
S.bookings = async () => {
  if (X.pg) return S.tenants();
  BK.counts = await safe(rpc('booking_status_counts', P()));
  BK.rows = []; BK.done = false;
  const c = BK.counts || {};
  const items = [[null, 'All', c.all], ['pending', 'Pending', c.pending], ['confirmed', 'Confirmed', c.confirmed], ['checked_in', 'In-house', c.checked_in], ['checked_out', 'Checked out', c.checked_out], ['cancelled', 'Cancelled', c.cancelled]];
  return {
    title: 'Bookings', right: `<button class="md-icbtn" data-go="newbooking" aria-label="New booking">${ic('plus')}</button>`,
    body: `${LT('Bookings', c.all !== undefined ? `${c.all} total${c.pending ? ' · ' + c.pending + ' pending' : ''}` : '')}
      <div class="md-search">${ic('search', 20)}<input class="nv-search" id="bk-q" type="search" placeholder="Search name, phone or code" value="${esc(BK.q)}"></div>
      <div class="md-chips">${items.map(([k, l, n]) => `<button class="md-chip${k === BK.status ? ' on' : ''}" data-do="bkstatus" data-arg="${k || ''}">${l}${n !== undefined ? ` <em>${n}</em>` : ''}</button>`).join('')}</div>
      <div id="bk-list"></div><div class="md-sec" id="bk-more" hidden><button class="md-btn ghost block" data-do="bkmore">Load more</button></div>`,
    wire: (el) => {
      let tm; el.querySelector('#bk-q').addEventListener('input', (e) => { clearTimeout(tm); tm = setTimeout(() => { BK.q = e.target.value.trim(); loadBk(true); }, 350); });
      loadBk(true);
    }
  };
};
async function loadBk(reset) {
  const list = document.getElementById('bk-list'); if (!list) return;
  if (reset) { BK.rows = []; BK.done = false; list.innerHTML = skel(); }
  const last = BK.rows[BK.rows.length - 1];
  try {
    const rows = await rpc('list_bookings', { p_property: X.pid, p_status: BK.status, p_q: BK.q || null, p_cursor_check_in: last ? last.check_in_at : null, p_cursor_id: last ? last.id : null, p_limit: 25 });
    BK.rows = BK.rows.concat(rows || []); BK.done = !rows || rows.length < 25;
  } catch (e) { list.innerHTML = empty('Couldn’t load bookings', e.message); return; }
  const groups = new Map();
  BK.rows.forEach((b) => { const k = ymd(b.check_in_at); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(b); });
  list.innerHTML = BK.rows.length ? [...groups].map(([k, rows]) => `<div class="md-date">${k === ymd() ? 'Today · ' : ''}${fmtDay(k + 'T12:00:00+05:30')}</div><div class="md-group">${rows.map(bkRow).join('')}</div>`).join('') : empty('No bookings found', BK.q ? 'Try another search.' : 'New bookings will show up here.');
  const more = document.getElementById('bk-more'); if (more) more.hidden = BK.done;
}
const bkRow = (b) => row(avt(b.guest_name, '', b.guest_id ? 'g:' + b.guest_id : ''), esc(b.guest_name), `${esc(b.code)} · ${esc([b.room_name, b.bed_label].filter(Boolean).join(' '))} · ${d(b.check_in_at)}–${d(b.check_out_at)}`,
  `<b>${rupees(b.total_paise)}</b>${spill(b.status)}${(b.status === 'confirmed' || b.status === 'checked_in') && Number(b.balance_paise) > 0 ? ' ' + dueOrPaid(b) : ''}`).replace('<button class="md-row"', `<button class="md-row" data-go="booking" data-arg="${b.id}"`);

S.booking = async (id) => {
  const [b, charges] = await Promise.all([rpc('booking_detail', { p_booking: id }), safe(q(sb.from('booking_charges').select('*').eq('booking_id', id)))]);
  const bk = b.booking; const g = b.guest || {}; const pays = b.payments || [];
  const total = Number(bk.total_paise || 0); const paid = pays.reduce((s, p) => s + (p.kind === 'refund' ? -Number(p.amount_paise) : Number(p.amount_paise)), 0);
  const bal = Number(bk.balance_paise !== undefined ? bk.balance_paise : total - paid);
  const st = bk.status; const flow = ['Booked', 'Confirmed', 'Check-in', 'Check-out'];
  const at = { pending: 0, confirmed: 1, checked_in: 2, checked_out: 3 }[st];
  const nextAct = { pending: ['confirm', 'Confirm', 'check'], confirmed: ['check_in', 'Check in', 'checkin'], checked_in: ['check_out', 'Check out', 'checkout'] }[st];
  const phone = g.phone ? String(g.phone).replace(/[^\d+]/g, '') : '';
  const wa = phone ? `https://wa.me/${phone.replace(/^\+/, '').replace(/^(\d{10})$/, '91$1')}?text=${encodeURIComponent(`Hi ${g.full_name || ''}, your booking ${bk.code} at ${(b.property || {}).name || ''} is ${st.replace('_', ' ')}. Balance: ${rupees(bal)}.`)}` : '';
  return {
    title: bk.code, tab: 'bookings',
    right: phone ? `<a class="md-icbtn" href="tel:${esc(phone)}" aria-label="Call guest">${ic('phone', 20)}</a><a class="md-icbtn" href="${esc(wa)}" aria-label="WhatsApp guest">${ic('share', 20)}</a>` : '',
    body: `<div class="md-sec" style="display:flex;gap:var(--s3);align-items:center;margin-top:var(--s2)">${avBtn(g.full_name, 'g:' + (g.id || bk.guest_id), 'lg')}<div><h2 style="font-family:var(--font-head);font-size:var(--fs-h2);font-weight:var(--fw-heading)">${esc(g.full_name || 'Guest')}</h2><div class="md-muted">${esc([g.nationality, g.phone].filter(Boolean).join(' · '))}${bk.visitors ? ` · ${bk.visitors} guest${bk.visitors > 1 ? 's' : ''}` : ''}</div><div style="margin-top:6px;display:flex;gap:6px">${spill(st)}${bal > 0 && st !== 'cancelled' ? pill(`${rupees(bal)} due`, paid > 0 ? 'pay-part' : 'pay-due') : ''}</div></div></div>
      ${at !== undefined ? `<div class="md-sec"><div class="md-steps">${flow.map((l, i) => `<div class="md-step${i < at ? ' done' : i === at ? ' now' : ''}"><i>${i < at ? ic('check', 14) : ''}</i>${l}</div>`).join('')}</div></div>` : ''}
      <div class="md-sec"><div class="md-card">${kvs([['Check-in', dt(bk.check_in_at)], ['Check-out', dt(bk.check_out_at)], [titleCase(unitWord()), esc([(b.bed || {}).room, (b.bed || {}).label].filter(Boolean).join(' · ') || '—')], ['Source', esc(titleCase(bk.source || 'direct'))], bk.note ? ['Note', esc(bk.note)] : null])}</div></div>
      <div class="md-sec">${secH('Payment')}<div class="md-card">${kvs([['Total', rupees(total)], ...((charges || []).map((c) => [esc(c.name || 'Charge') + (c.qty > 1 ? ` × ${c.qty}` : ''), rupees((c.unit_price_paise || 0) * (c.qty || 1))])), ['Paid', rupees(paid)]])}<div class="md-progress" style="margin:var(--s2) 0"><i style="width:${total ? Math.min(100, Math.round(100 * paid / total)) : 0}%"></i></div>${kv('Balance', rupees(bal), 'total')}</div></div>
      ${pays.length ? `<div class="md-sec">${secH('Payments')}<div class="md-group md-card">${pays.map((p) => row(ib(p.method === 'cash' ? 'cash' : p.method === 'card' ? 'card' : 'upi', 1), `${p.kind === 'refund' ? 'Refund' : 'Payment'} · ${esc(titleCase(p.method))}`, `${dt(p.received_at)}${p.reference ? ' · ' + esc(p.reference) : ''}`, `<b>${p.kind === 'refund' ? '−' : ''}${rupees(p.amount_paise)}</b>`)).join('')}</div></div>` : ''}
      ${(b.activity || []).length ? `<div class="md-sec">${secH('Activity')}<div class="md-card">${b.activity.slice(0, 8).map((a) => `<div class="nv-chk"><span>${esc(a.summary || a.action || a.note || titleCase(a.kind || ''))}</span><small class="md-muted">${a.at || a.created_at ? dt(a.at || a.created_at) : ''}</small></div>`).join('')}</div></div>` : ''}`,
    bar: `<button class="md-btn ghost" data-do="bkmenu" data-arg="${bk.id}" data-st="${st}" data-bal="${bal}">${ic('dots', 20)}More</button>${nextAct ? `<button class="md-btn" data-do="act" data-act="${nextAct[0]}" data-arg="${bk.id}">${ic(nextAct[2], 20)}${nextAct[1]}</button>` : `<button class="md-btn" data-do="paysheet" data-arg="${bk.id}" data-bal="${bal}">${ic('wallet', 20)}Payment</button>`}`
  };
};
async function bookingAction(id, action, btn) {
  await busy(btn, async () => {
    try { await rpc('booking_action', { p_booking: id, p_action: action, p_force: false }); }
    catch (e) {
      if (action === 'check_out' && /balance/i.test(e.message) && confirmAsk(`${e.message}\n\nCheck out anyway?`)) await rpc('booking_action', { p_booking: id, p_action: action, p_force: true });
      else throw e;
    }
    toast(`${titleCase(action)} done`); closeSheet(); await reload();
  });
}
function paySheet(id, bal) {
  openSheet(`<h3>Record payment</h3><div class="nv-form">
    <div class="md-seg nv-kind"><button class="on" data-kind="payment" type="button">Payment</button><button data-kind="refund" type="button">Refund</button></div>
    ${fld('Amount (₹)', inp('amount', Math.max(0, bal) / 100 || '', 'type="number" inputmode="decimal" min="0"'))}
    ${fld('Method', `<select class="nv-in" name="method">${opts([['upi', 'UPI'], ['cash', 'Cash'], ['card', 'Card'], ['bank', 'Bank transfer']], 'upi')}</select>`)}
    ${fld('UPI reference / UTR (UPI only)', inp('reference', '', 'autocapitalize="characters"'))}
    ${fld('Note', inp('note'))}
    <button class="md-btn block" data-save>Save</button></div>`, (c) => {
    let kind = 'payment';
    c.querySelectorAll('[data-kind]').forEach((b) => b.addEventListener('click', () => { kind = b.dataset.kind; c.querySelectorAll('[data-kind]').forEach((x) => x.classList.toggle('on', x === b)); }));
    c.querySelector('[data-save]').addEventListener('click', (e) => busy(e.target, async () => {
      const v = vals(c); const amt = toPaise(v.amount);
      if (!(amt > 0)) throw new Error('Enter an amount.');
      if (v.method === 'upi' && !/^[A-Za-z0-9]{6,35}$/.test(v.reference)) throw new Error('Enter the 6–35 character UPI reference (UTR).');
      await rpc('record_payment', { p_booking: id, p_amount_paise: amt, p_method: v.method, p_reference: v.reference || null, p_kind: kind, p_note: v.note || null });
      toast('Saved'); closeSheet(); await reload();
    }));
  });
}
function bkMenu(id, st, bal) {
  const it = (act, icon, t, s) => row(ib(icon), t, s || '', chev()).replace('<button class="md-row"', `<button class="md-row" data-do="${act}" data-arg="${id}" data-bal="${bal}"`);
  openSheet(`<h3>Booking actions</h3><div class="md-group">${it('paysheet', 'wallet', 'Record payment or refund')}${it('discount', 'receipt', 'Apply discount')}${it('charge', 'plus', 'Add a charge')}
    ${st === 'pending' || st === 'confirmed' ? row(ib('x'), 'Cancel booking', '', chev()).replace('<button class="md-row"', `<button class="md-row" data-do="act" data-act="cancel" data-arg="${id}"`) : ''}
    ${st === 'confirmed' ? row(ib('block'), 'Mark no-show', '', chev()).replace('<button class="md-row"', `<button class="md-row" data-do="act" data-act="no_show" data-arg="${id}"`) : ''}</div>`);
}
function discountSheet(id) {
  openSheet(`<h3>Discount</h3><div class="nv-form">${fld('Discount (%)', inp('pct', '', 'type="number" min="0" max="100" inputmode="decimal"'))}<button class="md-btn block" data-save>Apply</button></div>`, (c) => c.querySelector('[data-save]').addEventListener('click', (e) => busy(e.target, async () => {
    const p = Number(vals(c).pct); if (!(p >= 0 && p <= 100)) throw new Error('Enter 0 to 100.');
    await rpc('set_booking_discount', { p_booking: id, p_pct: p }); toast('Discount applied'); closeSheet(); await reload();
  })));
}
function chargeSheet(id) {
  openSheet(`<h3>Add a charge</h3><div class="nv-form">${fld('What for', inp('name', '', 'placeholder="Laundry, breakfast…"'))}${fld('Price (₹)', inp('price', '', 'type="number" inputmode="decimal" min="0"'))}${fld('Quantity', inp('qty', '1', 'type="number" min="1"'))}<button class="md-btn block" data-save>Add</button></div>`, (c) => c.querySelector('[data-save]').addEventListener('click', (e) => busy(e.target, async () => {
    const v = vals(c); const pr = toPaise(v.price); if (!v.name || !(pr > 0)) throw new Error('Enter a name and price.');
    await rpc('add_charge', { p_booking: id, p: { name: v.name, unit_price_paise: pr, qty: Math.max(1, parseInt(v.qty, 10) || 1), note: null, category: 'other' } });
    toast('Charge added'); closeSheet(); await reload();
  })));
}

/* ---------- new booking / walk-in ---------- */
const NB = { guest: null, beds: [], bed: null };
S.newbooking = async (arg) => {
  const walk = arg === 'walkin';
  const now = new Date(); const t0 = walk ? toInputDT(now) : `${ymd()}T14:00`; const t1 = `${addDays(ymd(), 1)}T11:00`;
  NB.guest = null; NB.beds = []; NB.bed = NB.pre || null; NB.pre = null;
  return {
    title: walk ? 'Walk-in' : 'New booking', tab: 'bookings',
    body: `<div class="md-sec nv-form" id="nb" style="margin-top:var(--s2)">
      <div class="md-card nv-form">
        ${fld('Check-in', inp('cin', t0, 'type="datetime-local"'))}${fld('Check-out', inp('cout', t1, 'type="datetime-local"'))}
        ${fld('Guests', inp('visitors', '1', 'type="number" min="1"'))}
        <button class="md-btn ghost block" data-do="findbeds">${ic('search', 18)}Find available ${unitWord()}s</button></div>
      <div id="nb-beds"></div>
      <div class="md-card nv-form">${fld('Guest name', inp('name', '', 'autocomplete="off" placeholder="Search or type a new name"'))}<div id="nb-sug"></div>
        ${fld('Phone', inp('phone', '', 'type="tel" inputmode="tel"'))}</div>
      <div class="md-card nv-form">${fld('Advance paid (₹, optional)', inp('adv', '', 'type="number" inputmode="decimal" min="0"'))}
        ${fld('Method', `<select class="nv-in" name="method">${opts([['upi', 'UPI'], ['cash', 'Cash'], ['card', 'Card'], ['bank', 'Bank transfer']], 'cash')}</select>`)}
        ${fld('UPI reference (UPI only)', inp('ref'))}
        ${fld('Status', `<select class="nv-in" name="status">${opts([['pending', 'Booked'], ['confirmed', 'Confirmed'], ['checked_in', 'Check in now']], walk ? 'checked_in' : 'confirmed')}</select>`)}
        ${fld('Note', inp('note'))}</div></div>`,
    bar: `<button class="md-btn" data-do="savebooking">${ic('check', 20)}Create booking</button>`,
    wire: (el) => {
      let tm; const nm = el.querySelector('[name=name]');
      nm.addEventListener('input', () => {
        NB.guest = null; clearTimeout(tm);
        tm = setTimeout(async () => {
          const box = el.querySelector('#nb-sug'); if (nm.value.trim().length < 3) { box.innerHTML = ''; return; }
          const r = await safe(rpc('search_guests', { p_property: X.pid, p_q: nm.value.trim() }));
          box.innerHTML = (r || []).slice(0, 5).map((g) => row(avt(g.full_name, '', 'g:' + g.id), esc(g.full_name), esc(g.phone || ''), '').replace('<button class="md-row"', `<button type="button" class="md-row" data-do="pickguest" data-arg='${esc(JSON.stringify({ id: g.id, n: g.full_name, p: g.phone || '' }))}'`)).join('');
        }, 300);
      });
    }
  };
};
async function findBeds() {
  const v = vals(document.getElementById('nb'));
  if (!v.cin || !v.cout || v.cout <= v.cin) throw new Error('Check-out must be after check-in.');
  const beds = await rpc('available_beds', { p_property: X.pid, p_in: fromInputDT(v.cin), p_out: fromInputDT(v.cout) });
  NB.beds = beds || []; NB.bed = null;
  const box = document.getElementById('nb-beds');
  box.innerHTML = NB.beds.length ? `<div class="md-sec" style="padding:0">${secH(`${NB.beds.length} available`)}<div class="md-group md-card">${NB.beds.map((b) => row(ib('bed', 1), esc(b.label), esc(b.room_name || ''), `<b>${rupees(b.rate_paise)}</b>`).replace('<button class="md-row"', `<button type="button" class="md-row nv-pick" data-do="pickbed" data-arg="${b.id}"`)).join('')}</div></div>` : empty('Nothing available', 'Try other dates.');
}
async function saveBooking(btn) {
  const v = vals(document.getElementById('nb'));
  if (!NB.bed) throw new Error(`Choose a ${unitWord()} first (tap Find available).`);
  if (!NB.guest && v.name.length < 2) throw new Error('Enter the guest’s name.');
  const adv = toPaise(v.adv); const p = {
    property_id: X.pid, bed_id: NB.bed, guest_id: NB.guest, guest: NB.guest ? null : { full_name: v.name, phone: v.phone || null },
    check_in_at: fromInputDT(v.cin), check_out_at: fromInputDT(v.cout), visitors: parseInt(v.visitors, 10) || 1, children: 0, source: 'direct', status: v.status, note: v.note || null
  };
  if (adv > 0) { if (v.method === 'upi' && !/^[A-Za-z0-9]{6,35}$/.test(v.ref)) throw new Error('Enter the UPI reference (UTR).'); p.payment = { amount_paise: adv, method: v.method, reference: v.ref || null }; }
  const r = await rpc('create_booking', { p });
  toast(`Booking ${r.code || ''} created`);
  stack = [{ id: 'bookings' }]; go('booking', r.id);
}

/* ================= ROOMS ================= */
const HK = { dirty: ['Dirty', 'bad'], cleaning: ['Cleaning', 'info'], inspect: ['Inspect', 'warn'], clean: ['Ready', 'ok'] };
S.rooms = async () => {
  const [rooms, hk] = await Promise.all([rpc('bed_board', P()), safe(rpc('hk_board', P()))]);
  const hkBy = new Map((hk || []).map((h) => [h.id, h]));
  const free = rooms.reduce((n, r) => n + r.beds.filter((b) => b.is_active && !b.booking && !b.block).length, 0);
  const total = rooms.reduce((n, r) => n + r.beds.filter((b) => b.is_active).length, 0);
  const tile = (b) => {
    const h = hkBy.get(b.id); let c = 'st-free'; let s = rupees(b.rate_paise);
    if (b.block) { c = 'st-blk'; s = 'Blocked'; } else if (b.booking && b.booking.status === 'checked_in') { c = 'st-occ'; s = ini(b.booking.guest); } else if (b.booking && b.booking.status === 'pending') { c = 'st-pen'; s = ini(b.booking.guest); } else if (b.booking) { c = 'st-arr'; s = ini(b.booking.guest); } else if (h && (h.status === 'dirty' || h.status === 'cleaning')) { c = 'st-cln'; s = HK[h.status][0]; }
    return `<button class="md-bedt ${c}" data-do="bedsheet" data-arg="${b.id}"><span>${esc(b.label)}</span><small>${s}</small></button>`;
  };
  S._board = { rooms, hk: hkBy };
  return {
    title: 'Rooms', right: '',
    body: `${LT('Rooms', `${esc(X.prop.name || '')} · ${total} ${unitWord()}s · ${free} free`)}
      ${seg('rm', ['Beds', 'Housekeeping'])}
      ${panel('rm', 0, `<div class="md-legend"><span><i class="st-free"></i>Free</span><span><i class="st-occ"></i>In-house</span><span><i class="st-arr"></i>Confirmed</span><span><i class="st-pen"></i>Pending</span><span><i class="st-cln"></i>Cleaning</span><span><i class="st-blk"></i>Blocked</span></div>
        ${rooms.length ? rooms.map((r) => `<div class="md-sec">${secH(esc(r.name), `${r.beds.filter((b) => b.is_active).length}`)}<div class="md-beds">${r.beds.filter((b) => b.is_active).map(tile).join('')}</div></div>`).join('') : empty('No rooms yet', 'Add rooms from Settings on the website for now.')}`)}
      ${panel('rm', 1, hk ? (hk.length ? `<div class="md-group md-card">${hk.map((h) => { const [l, k] = HK[h.status] || HK.clean; return row(ib(h.status === 'clean' ? 'check' : 'sparkle', h.status === 'clean'), `${esc(h.label)} · ${esc(h.room)}`, h.in_house ? (h.in_house.leaving_today ? 'Leaving today' : 'In-house') : h.arriving ? `Arriving ${fmtTime(h.arriving.at)}` : esc(h.note || 'Vacant'), pill(l, k)).replace('<button class="md-row"', `<button class="md-row" data-do="hksheet" data-arg="${h.id}"`); }).join('')}</div>` : empty('Nothing to show', '')) : empty('Housekeeping is off', 'The housekeeping add-on isn’t active for this property.'))}`
  };
};
function bedSheet(id) {
  const room = S._board.rooms.find((r) => r.beds.some((b) => b.id === id)); const b = room.beds.find((x) => x.id === id);
  const act = (a, icon, t, s) => row(ib(icon), t, s || '', chev()).replace('<button class="md-row"', `<button class="md-row" data-do="${a}" data-arg="${id}"`);
  openSheet(`<h3>${esc(b.label)} · ${esc(room.name)}</h3><p class="md-muted">${rupees(b.rate_paise)} per night</p><div class="md-group">
    ${b.booking ? row(avt(b.booking.guest), esc(b.booking.guest), `${titleCase(b.booking.status)} · until ${dt(b.booking.check_out_at)}`, chev()).replace('<button class="md-row"', `<button class="md-row" data-go="booking" data-arg="${b.booking.id}"`) : act('bookbed', 'plus', 'Book this ' + unitWord())}
    ${b.block ? act('unblock', 'check', 'Remove block') : act('blocksheet', 'block', 'Block for repair')}
    ${isMgr() ? act('ratesheet', 'wallet', 'Change rate') : ''}</div>`);
}
function blockSheet(id) {
  openSheet(`<h3>Block ${unitWord()}</h3><div class="nv-form">${fld('From', inp('from', `${ymd()}T12:00`, 'type="datetime-local"'))}${fld('Until', inp('to', `${addDays(ymd(), 2)}T12:00`, 'type="datetime-local"'))}${fld('Reason', inp('reason', '', 'placeholder="AC repair"'))}<button class="md-btn block" data-save>Block</button></div>`, (c) => c.querySelector('[data-save]').addEventListener('click', (e) => busy(e.target, async () => {
    const v = vals(c); if (v.to <= v.from) throw new Error('End must be after start.');
    await rpc('set_bed_block', { p_bed: id, p_from: fromInputDT(v.from), p_to: fromInputDT(v.to), p_reason: v.reason || null }); toast('Blocked'); closeSheet(); await reload();
  })));
}
function rateSheet(id) {
  const b = S._board.rooms.flatMap((r) => r.beds).find((x) => x.id === id);
  openSheet(`<h3>Rate per night</h3><div class="nv-form">${fld('Rate (₹)', inp('rate', (b.rate_paise || 0) / 100, 'type="number" inputmode="decimal" min="0"'))}<button class="md-btn block" data-save>Save</button></div>`, (c) => c.querySelector('[data-save]').addEventListener('click', (e) => busy(e.target, async () => {
    const r = toPaise(vals(c).rate); if (!(r >= 0)) throw new Error('Enter a valid rate.');
    await q(sb.from('beds').update({ rate_paise: r }).eq('id', id)); toast('Saved'); closeSheet(); await reload();
  })));
}
function hkSheet(id) {
  const h = S._board.hk.get(id);
  openSheet(`<h3>${esc(h.label)} · ${esc(h.room)}</h3><div class="md-group">${Object.entries(HK).map(([k, [l]]) => `<button class="md-pay${h.status === k ? ' on' : ''}" data-do="hkset" data-arg="${id}" data-st="${k}"><b>${l}</b><i class="md-radio"></i></button>`).join('')}</div>`);
}

/* ================= MORE & small screens ================= */
S.more = async () => {
  const it = (icon, t, go, hot) => `<button class="${hot ? 'hot' : ''}" data-go="${go}"><i>${ic(icon)}</i>${t}</button>`;
  const front = [it('calendar', 'Calendar', 'calendar', 1), it('wallet', 'Payments', X.pg ? 'pgpay' : 'payments', 1), !X.pg && it('sparkle', 'House-keeping', 'rooms'), !X.pg && it('doc', 'Form C', 'formc'), it('user', 'Guests', 'guests'), X.resort && it('people', 'Groups', 'groups'), X.resort && it('star', 'Events', 'events'), X.resort && it('checkin', 'Day visitors', 'dayvisits'), X.pg && it('people', 'Tenants', 'tenants')].filter(Boolean);
  const money = [it('chart', 'Reports', 'reports', 1), it('receipt', 'Expenses', 'expenses')];
  const setup = [it('link', 'OTAs', 'ota'), it('building', 'Branches', 'branches'), isMgr() && it('users', 'Team', 'team'), isMgr() && it('sliders', 'Settings', 'settings')].filter(Boolean);
  const me = X.props.find((p) => p.property_id === X.pid) || {};
  return {
    title: 'More',
    body: `${LT('More')}
      <div class="md-sec"><button class="md-card md-row" data-go="settings" style="padding:var(--s3) var(--s4)">${avt(X.name || me.display_name || 'Me', '', 'u:' + UID)}<span class="md-row-m"><span class="md-row-t">${esc(X.name || me.display_name || 'Account')}</span><span class="md-row-s">${esc(titleCase(X.role))} · ${X.props.length} propert${X.props.length === 1 ? 'y' : 'ies'}</span></span>${chev()}</button></div>
      <div class="md-sec">${secH('Front desk')}<div class="md-card"><div class="md-grid4">${front.join('')}</div></div></div>
      <div class="md-sec">${secH('Money')}<div class="md-card"><div class="md-grid4">${money.join('')}</div></div></div>
      <div class="md-sec">${secH('Setup')}<div class="md-card"><div class="md-grid4">${setup.join('')}</div></div></div>
      <div class="md-group md-card">
        ${row(ib('bell'), 'Notifications', 'Alerts for this property', chev(), 'notifications')}
        ${row(ib('sparkle'), 'Appearance', theme() === 'dark' ? 'Dark' : 'Light', chev()).replace('<button class="md-row"', '<button class="md-row" data-sheet="appearance"')}
        ${row(ib('help'), 'Help & support', 'Call, email or WhatsApp us', chev(), 'help')}
        ${row(ib('logout'), 'Sign out', '', '').replace('<button class="md-row"', '<button class="md-row" data-do="signout"')}</div>`
  };
};
S.help = async () => ({
  title: 'Help & support', body: `${LT('Help & support', 'We reply fast')}<div class="md-sec"><div class="md-group md-card">
    <a class="md-row" href="tel:+918098566636">${ib('phone')}<span class="md-row-m"><span class="md-row-t">Call us</span><span class="md-row-s">+91 80985 66636</span></span></a>
    <a class="md-row" href="https://wa.me/918098566636">${ib('share')}<span class="md-row-m"><span class="md-row-t">WhatsApp</span><span class="md-row-s">+91 80985 66636</span></span></a>
    <a class="md-row" href="mailto:thenammastay@gmail.com">${ib('doc')}<span class="md-row-m"><span class="md-row-t">Email</span><span class="md-row-s">thenammastay@gmail.com</span></span></a></div></div>`
});
S.notifications = async () => {
  const rows = await q(sb.from('notifications').select('id, title, body, booking_id, created_at, read_at').eq('property_id', X.pid).order('created_at', { ascending: false }).limit(50));
  const unread = rows.some((r) => !r.read_at);
  if (unread) safe(rpc('mark_notifications_read', P()));
  return { title: 'Notifications', tab: 'more', body: `${LT('Notifications', unread ? 'New alerts below' : 'You’re all caught up')}${rows.length ? `<div class="md-sec"><div class="md-group md-card">${rows.map((n) => row(ib('bell', !n.read_at), esc(n.title), `${esc(n.body || '')} · ${dt(n.created_at)}`, n.read_at ? '' : pill('New', 'info'), n.booking_id ? '' : '').replace('<button class="md-row"', n.booking_id ? `<button class="md-row" data-go="booking" data-arg="${n.booking_id}"` : '<button class="md-row"')).join('')}</div></div>` : empty('No notifications', 'Booking and payment alerts appear here.')}` };
};

/* ---------- calendar ---------- */
let calFrom = null;
S.calendar = async (shift) => {
  if (!calFrom || shift === 'reset') calFrom = ymd();
  else if (shift) calFrom = addDays(calFrom, Number(shift) * 7);
  const r = await rpc('calendar_range', { p_property: X.pid, p_from: calFrom, p_days: 7 });
  const days = Array.from({ length: 7 }, (_, i) => addDays(calFrom, i));
  const col = (iso) => Math.max(0, Math.min(7, Math.floor((new Date(iso) - new Date(calFrom + 'T00:00:00+05:30')) / 86400000)));
  const cls = { checked_in: 'st-occ', confirmed: 'st-arr', pending: 'st-pen', checked_out: 'st-out', cancelled: 'st-can', no_show: 'st-can' };
  const beds = r.beds || [];
  const cells = beds.map((b, i) => {
    const bars = (r.bookings || []).filter((x) => x.bed_id === b.id && x.status !== 'cancelled' && x.status !== 'no_show').map((x) => {
      const s = col(x.check_in_at); const e = Math.max(s + 1, Math.min(7, Math.ceil((new Date(x.check_out_at) - new Date(calFrom + 'T00:00:00+05:30')) / 86400000)));
      if (e <= 0 || s >= 7) return '';
      return `<div class="md-bar ${cls[x.status] || 'st-occ'}" data-go="booking" data-arg="${x.id}" style="grid-row:${i + 2};grid-column:${s + 2}/${e + 2}">${esc((x.guest || '').split(' ')[0])}</div>`;
    }).join('');
    return `<b style="grid-row:${i + 2}">${esc(b.label)}</b>${bars}`;
  }).join('');
  return {
    title: 'Calendar', tab: 'more',
    right: `<button class="md-icbtn" data-do="calnav" data-arg="-1" aria-label="Previous week">${ic('back')}</button><button class="md-icbtn" data-do="calnav" data-arg="reset" aria-label="Today">${ic('calendar')}</button><button class="md-icbtn" data-do="calnav" data-arg="1" aria-label="Next week">${ic('chev')}</button>`,
    body: `${LT('Calendar', `${fmtDay(calFrom + 'T12:00:00+05:30')} – ${fmtDay(days[6] + 'T12:00:00+05:30')}`)}
      <div class="md-wk"><span></span>${days.map((x) => `<span${x === ymd() ? ' class="today"' : ''}>${Number(x.slice(8))}</span>`).join('')}${cells}</div>
      ${beds.length ? '' : empty('No rooms', '')}<p class="md-muted" style="padding:var(--s3) var(--s4)">Tap a bar to open the booking.</p>`
  };
};

/* ---------- payments ---------- */
const PAY = { period: 'month', method: null };
S.payments = async () => {
  const [from, to] = rangeOf(PAY.period);
  const [sum, list] = await Promise.all([rpc('payment_summary', { p_property: X.pid, p_from: from, p_to: to }), rpc('list_payments', { p_property: X.pid, p_method: PAY.method, p_from: from, p_to: to, p_cursor_at: null, p_cursor_id: null, p_limit: 40 })]);
  const m = (k, l) => `<button class="md-chip${PAY.method === k ? ' on' : ''}" data-do="paymethod" data-arg="${k || ''}">${l}</button>`;
  return {
    title: 'Payments', tab: 'more',
    body: `${LT('Payments', `${d(from)} – ${d(to)}`)}${periodChips('payperiod', PAY.period, [['today', 'Today'], ['7d', '7 days'], ...PERIODS.slice(0, 2)])}
      <div class="md-sec"><div class="md-hero" style="grid-template-columns:1fr"><div><div class="md-hero-k">Collected</div><div class="md-hero-n">${rupees(sum.revenue)}</div><div class="md-hero-s">${sum.previous !== undefined ? `Previous period ${rupees(sum.previous)} · ` : ''}${rupees(sum.dues_paise)} still due</div></div></div></div>
      <div class="md-sec"><div class="md-bento">${[['upi', 'UPI', 'upi'], ['cash', 'Cash', 'cash'], ['card', 'Card', 'card'], ['bank', 'Bank', 'wallet']].map(([k, l, i]) => `<div class="md-tile">${ic(i)}<span><span class="md-tile-n">${rupees(sum[k])}</span><br><span class="md-tile-l">${l}</span></span></div>`).join('')}</div></div>
      <div class="md-chips">${m(null, 'All')}${m('upi', 'UPI')}${m('cash', 'Cash')}${m('card', 'Card')}${m('bank', 'Bank')}</div>
      <div class="md-sec">${(list || []).length ? `<div class="md-group md-card">${list.map((p) => row(ib(p.method === 'cash' ? 'cash' : p.method === 'card' ? 'card' : 'upi', 1), esc(p.guest_name || 'Guest'), `${esc(p.booking_code || p.code)} · ${esc(titleCase(p.method))} · ${dt(p.received_at)}`, `<b>${p.kind === 'refund' ? '−' : ''}${rupees(p.amount_paise)}</b>`).replace('<button class="md-row"', `<button class="md-row" data-go="booking" data-arg="${p.booking_id}"`)).join('')}</div>` : empty('No payments', 'Nothing received in this period.')}</div>`
  };
};

/* ---------- reports ---------- */
const RP = { period: 'month' };
S.reports = async () => {
  if (X.pg) return pgReport();
  const [from, to] = rangeOf(RP.period);
  const r = await rpc('report_summary', { p_property: X.pid, p_from: from, p_to: to });
  const occ = Math.round(100 * (r.occupancy || 0));
  const src = Object.entries(r.sources || {});
  return {
    title: 'Reports', tab: 'more',
    body: `${LT('Reports', `${d(from)} – ${d(to)}`)}${periodChips('rpperiod', RP.period)}
      <div class="md-sec"><div class="md-hero"><div><div class="md-hero-k">Revenue</div><div class="md-hero-n">${rupees(r.revenue)}</div><div class="md-hero-s">${r.days} days · ${r.beds} ${unitWord()}s</div></div>${ring(occ)}</div></div>
      <div class="md-sec"><div class="md-bento"><div class="md-tile">${ic('trend')}<span><span class="md-tile-n">${rupees(r.revpab)}</span><br><span class="md-tile-l">Per ${unitWord()} per night</span></span></div><div class="md-tile">${ic('calendar')}<span><span class="md-tile-n">${Number(r.alos || 0).toFixed(1)}</span><br><span class="md-tile-l">Avg. nights</span></span></div></div></div>
      ${(r.weekly || []).length ? `<div class="md-sec">${secH('Weekly collections')}<div class="md-card">${r.weekly.map((w) => kv(d(w.start), rupees((w.digital || 0) + (w.cash || 0)))).join('')}</div></div>` : ''}
      ${(r.rooms || []).length ? `<div class="md-sec">${secH('By room')}<div class="md-group md-card">${r.rooms.map((x) => row(ib('bed'), esc(x.name), `${x.beds} ${unitWord()}s · ${Math.round(100 * (x.occupancy || 0))}% occupied`, `<b>${rupees(x.revenue)}</b>`)).join('')}</div></div>` : ''}
      ${src.length ? `<div class="md-sec">${secH('Booking sources')}<div class="md-card">${src.map(([k, v]) => kv(esc(titleCase(k)), String(typeof v === 'object' ? v.n ?? v.count ?? '' : v))).join('')}</div></div>` : ''}
      ${(r.nationalities || []).length ? `<div class="md-sec">${secH('Guests by country')}<div class="md-card">${r.nationalities.slice(0, 8).map((n) => kv(esc(n.name), String(n.n))).join('')}</div></div>` : ''}`
  };
};
async function pgReport() {
  const r = await rpc('pg_report', { p_months: 6 });
  return { title: 'Reports', tab: 'more', body: `${LT('Reports', 'Last 6 months')}<div class="md-sec"><div class="md-group md-card">${(r.months || []).slice().reverse().map((m) => row(ib('chart'), esc(m.month), `Billed ${rupees(m.billed_paise)} · ${m.occupied}/${r.beds_total} occupied`, `<b>${rupees(m.collected_paise)}</b>`)).join('')}</div></div>` };
}

/* ---------- expenses ---------- */
const EXP_CATS = [['rent', 'Rent'], ['salaries', 'Salaries'], ['electricity', 'Electricity'], ['water', 'Water'], ['internet', 'Internet & phone'], ['supplies', 'Supplies & toiletries'], ['laundry', 'Laundry & linen'], ['repairs', 'Repairs & maintenance'], ['ota_commission', 'OTA commission'], ['marketing', 'Marketing'], ['food', 'Food & kitchen'], ['taxes', 'Taxes & fees'], ['other', 'Other']];
const CATN = Object.fromEntries(EXP_CATS);
const EX = { period: 'month', rows: [] };
S.expenses = async () => {
  const [from, to] = rangeOf(EX.period);
  const [sum, rows] = await Promise.all([rpc('profit_summary', { p_property: X.pid, p_from: from, p_to: to }), q(sb.from('expenses').select('*').eq('property_id', X.pid).gte('spent_on', from).lte('spent_on', to).order('spent_on', { ascending: false }))]);
  EX.rows = rows || [];
  return {
    title: 'Expenses', tab: 'more', right: `<button class="md-icbtn" data-do="expsheet" aria-label="Add expense">${ic('plus')}</button>`,
    body: `${LT('Expenses', `${d(from)} – ${d(to)}`)}${periodChips('expperiod', EX.period)}
      <div class="md-sec"><div class="md-hero" style="grid-template-columns:1fr"><div><div class="md-hero-k">Profit</div><div class="md-hero-n">${rupees(sum.profit_paise)}</div><div class="md-hero-s">${rupees(sum.revenue_paise)} in · ${rupees(sum.expenses_paise)} out</div></div></div></div>
      ${(sum.by_category || []).length ? `<div class="md-sec">${secH('Where it went')}<div class="md-card">${sum.by_category.map((c) => kv(esc(CATN[c.category] || titleCase(c.category)), rupees(c.total_paise))).join('')}</div></div>` : ''}
      <div class="md-sec">${secH('Expenses')}${EX.rows.length ? `<div class="md-group md-card">${EX.rows.map((x) => row(ib('receipt'), esc(CATN[x.category] || titleCase(x.category)), `${d(x.spent_on)}${x.vendor ? ' · ' + esc(x.vendor) : ''} · ${esc(titleCase(x.method || ''))}`, `<b>${rupees(x.amount_paise)}</b>`).replace('<button class="md-row"', `<button class="md-row" data-do="expsheet" data-arg="${x.id}"`)).join('')}</div>` : empty('No expenses', 'Tap + to add one.')}</div>`
  };
};
function expSheet(id) {
  const x = EX.rows.find((r) => r.id === id) || {};
  openSheet(`<h3>${id ? 'Edit expense' : 'Add expense'}</h3><div class="nv-form">
    ${fld('Amount (₹)', inp('amount', x.amount_paise ? x.amount_paise / 100 : '', 'type="number" inputmode="decimal" min="0"'))}
    ${fld('Category', `<select class="nv-in" name="category">${opts(EXP_CATS, x.category || 'supplies')}</select>`)}
    ${fld('Date', inp('spent_on', x.spent_on || ymd(), 'type="date"'))}
    ${fld('Paid by', `<select class="nv-in" name="method">${opts([['cash', 'Cash'], ['upi', 'UPI'], ['card', 'Card'], ['bank', 'Bank transfer']], x.method || 'cash')}</select>`)}
    ${fld('Vendor', inp('vendor', x.vendor || ''))}${fld('Note', inp('note', x.note || ''))}
    <button class="md-btn block" data-save>Save</button>${id ? '<button class="md-btn ghost block" data-del>Delete</button>' : ''}</div>`, (c) => {
    c.querySelector('[data-save]').addEventListener('click', (e) => busy(e.target, async () => {
      const v = vals(c); const a = toPaise(v.amount); if (!(a > 0)) throw new Error('Enter an amount.');
      await rpc('save_expense', { p_property: X.pid, p: { id: id || null, amount_paise: a, spent_on: v.spent_on, category: v.category, method: v.method, vendor: v.vendor || null, note: v.note || null } });
      toast('Saved'); closeSheet(); await reload();
    }));
    const del = c.querySelector('[data-del]');
    if (del) del.addEventListener('click', (e) => { if (confirmAsk('Delete this expense?')) busy(e.target, async () => { await rpc('delete_expense', { p_id: id }); toast('Deleted'); closeSheet(); await reload(); }); });
  });
}

/* ---------- Form C ---------- */
S.formc = async () => {
  const rows = await rpc('formc_list', { p_property: X.pid, p_days: 60 });
  const foreign = (rows || []).filter((r) => r.foreign !== false);
  const arrDue = foreign.filter((r) => r.status === 'checked_in' && !r.arrival_at);
  const depDue = foreign.filter((r) => r.status === 'checked_out' && r.arrival_at && !r.departure_at);
  const done = foreign.filter((r) => !arrDue.includes(r) && !depDue.includes(r));
  const line = (r, kind) => row(avt(r.guest && r.guest.full_name), esc((r.guest || {}).full_name || 'Guest'), `${esc(r.code)} · ${esc((r.guest || {}).nationality || '')} · ${esc([r.room, r.bed].filter(Boolean).join(' '))}`, kind ? `<span class="md-btn sm" data-do="formcmark" data-arg="${r.booking_id}" data-kind="${kind}">Mark ${kind}</span>` : pill('Reported'));
  return {
    title: 'Form C', tab: 'more',
    body: `${LT('Form C', 'Foreign guest reports')}${seg('fc', [`Arrival ${arrDue.length}`, `Departure ${depDue.length}`, 'Done'])}
      ${panel('fc', 0, arrDue.length ? `<div class="md-group md-card">${arrDue.map((r) => line(r, 'arrival')).join('')}</div>` : empty('All arrivals reported', ''))}
      ${panel('fc', 1, depDue.length ? `<div class="md-group md-card">${depDue.map((r) => line(r, 'departure')).join('')}</div>` : empty('All departures reported', ''))}
      ${panel('fc', 2, done.length ? `<div class="md-group md-card">${done.map((r) => line(r)).join('')}</div>` : empty('Nothing yet', ''))}`
  };
};
function formcSheet(id, kind) {
  openSheet(`<h3>Mark ${kind} reported</h3><div class="nv-form">${fld('Reference number from the portal', inp('ref'))}<button class="md-btn block" data-save>Save</button></div>`, (c) => c.querySelector('[data-save]').addEventListener('click', (e) => busy(e.target, async () => {
    const ref = vals(c).ref; if (!ref) throw new Error('Enter the reference number.');
    await rpc('formc_mark', { p_booking: id, p_kind: kind, p_ref: ref }); toast('Marked'); closeSheet(); await reload();
  })));
}

/* ---------- guests ---------- */
const GS = { q: '' };
S.guests = async () => ({
  title: 'Guests', tab: 'more',
  body: `${LT('Guests', 'Everyone who has stayed')}<div class="md-search">${ic('search', 20)}<input class="nv-search" id="gs-q" type="search" placeholder="Search name or phone" value="${esc(GS.q)}"></div><div id="gs-list">${skel()}</div>`,
  wire: (el) => { let tm; el.querySelector('#gs-q').addEventListener('input', (e) => { clearTimeout(tm); tm = setTimeout(() => { GS.q = e.target.value.trim(); loadGuests(); }, 350); }); loadGuests(); }
});
async function loadGuests() {
  const box = document.getElementById('gs-list'); if (!box) return;
  try {
    let qy = sb.from('guests').select('id, full_name, phone, nationality, created_at').eq('property_id', X.pid).order('created_at', { ascending: false }).limit(50);
    if (GS.q) qy = qy.or(`full_name.ilike.%${GS.q.replace(/[%,()]/g, '')}%,phone.ilike.%${GS.q.replace(/[%,()]/g, '')}%`);
    const rows = await q(qy);
    box.innerHTML = rows.length ? `<div class="md-sec"><div class="md-group md-card">${rows.map((g) => row(avt(g.full_name, '', 'g:' + g.id), esc(g.full_name), esc([g.nationality, g.phone].filter(Boolean).join(' · ')), '').replace('<button class="md-row"', `<button class="md-row" data-go="guest" data-arg="${g.id}"`)).join('')}</div></div>` : empty('No guests found', '');
  } catch (e) { box.innerHTML = empty('Couldn’t load guests', e.message); }
}
S.guest = async (id) => {
  const p = await rpc('guest_profile', { p_guest: id }); const g = p.guest || {};
  return {
    title: g.full_name || 'Guest', tab: 'more',
    right: g.phone ? `<a class="md-icbtn" href="tel:${esc(g.phone)}" aria-label="Call">${ic('phone', 20)}</a>` : '',
    body: `<div class="md-sec" style="display:flex;gap:var(--s3);align-items:center;margin-top:var(--s2)">${avBtn(g.full_name, 'g:' + id, 'lg')}<div><h2 style="font-family:var(--font-head);font-size:var(--fs-h2);font-weight:var(--fw-heading)">${esc(g.full_name)}</h2><div class="md-muted">${esc([g.nationality, g.phone, g.email].filter(Boolean).join(' · '))}</div></div></div>
      <div class="md-sec"><div class="md-bento"><div class="md-tile">${ic('calendar')}<span><span class="md-tile-n">${p.visits || 0}</span><br><span class="md-tile-l">Visits</span></span></div><div class="md-tile">${ic('wallet')}<span><span class="md-tile-n">${rupees(p.spend_paise)}</span><br><span class="md-tile-l">Total spend</span></span></div></div></div>
      <div class="md-sec">${secH('Notes')}<div class="md-card nv-form"><textarea class="nv-in" name="notes" rows="3" placeholder="Preferences, allergies…">${esc(g.notes || '')}</textarea><button class="md-btn sm" data-do="savenotes" data-arg="${id}">Save notes</button></div></div>
      <div class="md-sec">${secH('Stays')}${(p.stays || []).length ? `<div class="md-group md-card">${p.stays.map((s) => row(ib('bed'), esc(s.code || 'Stay'), `${d(s.check_in_at)}–${d(s.check_out_at)} · ${esc([s.room, s.bed].filter(Boolean).join(' '))}`, spill(s.status)).replace('<button class="md-row"', `<button class="md-row" data-go="booking" data-arg="${s.id}"`)).join('')}</div>` : empty('No stays', '')}</div>`
  };
};

/* ---------- team & settings ---------- */
S.team = async () => {
  const m = await rpc('list_members', P());
  return {
    title: 'Team', tab: 'more', right: X.role === 'owner' ? `<button class="md-icbtn" data-do="addmember" aria-label="Add member">${ic('plus')}</button>` : '',
    body: `${LT('Team', `${m.length} member${m.length === 1 ? '' : 's'}`)}<div class="md-sec"><div class="md-group md-card">${m.map((x) => row(avt(x.display_name || x.email, '', 'u:' + x.user_id), esc(x.display_name || x.email), `${esc(x.email || '')}${x.last_seen_at ? ' · seen ' + d(x.last_seen_at) : ''}`, pill(esc(titleCase(x.role)), x.role === 'owner' ? 'ok' : 'muted')).replace('<button class="md-row"', X.role === 'owner' && x.role !== 'owner' ? `<button class="md-row" data-do="removemember" data-arg="${x.user_id}" data-n="${esc(x.display_name || x.email)}"` : '<button class="md-row"')).join('')}</div></div>${X.role === 'owner' ? '<p class="md-muted" style="padding:0 var(--s4)">Tap a member to remove them.</p>' : ''}`
  };
};
function addMemberSheet() {
  openSheet(`<h3>Add team member</h3><div class="nv-form">${fld('Name', inp('name'))}${fld('Email', inp('email', '', 'type="email" autocapitalize="none"'))}${fld('Role', `<select class="nv-in" name="role">${opts([['manager', 'Manager'], ['front_desk', 'Front desk'], ['accountant', 'Accountant']], 'front_desk')}</select>`)}<button class="md-btn block" data-save>Add</button></div>`, (c) => c.querySelector('[data-save]').addEventListener('click', (e) => busy(e.target, async () => {
    const v = vals(c); if (!v.email) throw new Error('Enter an email.');
    await rpc('add_member', { p_property: X.pid, p_email: v.email, p_role: v.role, p_name: v.name || v.email.split('@')[0] }); toast('Added'); closeSheet(); await reload();
  })));
}
S.settings = async () => {
  const p = await q(sb.from('properties').select('*').eq('id', X.pid).single());
  const f = [['name', 'Property name'], ['phone', 'Phone'], ['email', 'Email'], ['address', 'Address'], ['city', 'City'], ['upi_id', 'UPI ID']].filter(([k]) => k in p);
  return {
    title: 'Settings', tab: 'more',
    body: `${LT('Settings', esc(p.name))}<div class="md-sec"><div class="md-card nv-form" id="st">${f.map(([k, l]) => fld(l, inp(k, p[k] || ''))).join('')}<button class="md-btn block" data-do="saveprop">Save changes</button></div></div>
      <div class="md-group md-card">${row(ib('building'), 'Branches', 'All your properties', chev(), 'branches')}${row(ib('link'), 'OTA calendars', 'Channel sync status', chev(), 'ota')}</div>`
  };
};

/* ---------- branches, OTA, resort ---------- */
S.branches = async () => {
  const r = await rpc('branches_overview');
  const B = r.branches || [];
  return {
    title: 'Branches', tab: 'more',
    body: `${LT('Branches', `${B.length} propert${B.length === 1 ? 'y' : 'ies'}`)}<div class="md-sec"><div class="md-group md-card">${B.map((b) => row(ib('building', b.id === X.pid), esc(b.name), `${b.tonight}/${b.units} tonight · ${b.arriving} arriving · ${rupees(b.collected_today)} today`, b.id === X.pid ? pill('Current') : chev()).replace('<button class="md-row"', `<button class="md-row" data-do="switchprop" data-arg="${b.id}"`)).join('')}</div></div>
      ${B.length ? `<div class="md-sec">${secH('This month')}<div class="md-card">${B.map((b) => kv(esc(b.name), `${rupees(b.month && b.month.profit)} profit`)).join('')}</div></div>` : ''}`
  };
};
S.ota = async () => {
  const beds = await rpc('ota_overview', P());
  const feeds = beds.flatMap((b) => b.feeds || []);
  const err = feeds.filter((f) => f.last_status === 'error').length;
  const last = feeds.map((f) => f.last_synced_at).filter(Boolean).sort().pop();
  return {
    title: 'OTA sync', tab: 'more',
    body: `${LT('OTA sync', `${feeds.length} calendar${feeds.length === 1 ? '' : 's'} connected${last ? ' · last sync ' + dt(last) : ''}`)}${err ? `<div class="md-sec"><div class="md-ai"><span class="md-ai-i">${ic('flag', 18)}</span><div><p>${err} calendar${err === 1 ? ' needs' : 's need'} attention.</p></div></div></div>` : ''}
      <div class="md-sec"><div class="md-group md-card">${beds.filter((b) => (b.feeds || []).length).map((b) => row(ib('link'), esc(`${b.label} · ${b.room}`), (b.feeds || []).map((f) => esc(titleCase(f.channel))).join(', '), (b.feeds || []).some((f) => f.last_status === 'error') ? pill('Error', 'bad') : pill('Synced'))).join('') || empty('No OTA calendars', 'Add calendar links from the website to start syncing.')}</div></div>`
  };
};
S.groups = async () => {
  const g = await rpc('groups_list', P());
  return { title: 'Groups', tab: 'more', body: `${LT('Groups', `${g.length} group booking${g.length === 1 ? '' : 's'}`)}${g.length ? `<div class="md-sec"><div class="md-group md-card">${g.map((x) => row(ib('people', 1), esc(x.name), `${x.rooms} rooms · ${x.guests} guests · ${d(x.check_in_at)}–${d(x.check_out_at)}`, x.balance_paise > 0 ? pill(`${rupees(x.balance_paise)} due`, 'warn') : pill('Paid'))).join('')}</div></div>` : empty('No groups', '')}` };
};
S.dayvisits = async () => {
  const r = await rpc('day_visits_list', { p_property: X.pid, p_day: ymd() });
  const t = r.totals || {};
  return {
    title: 'Day visitors', tab: 'more',
    body: `${LT('Day visitors', fmtDay(r.day + 'T12:00:00+05:30'))}<div class="md-sec"><div class="md-bento"><div class="md-tile">${ic('users')}<span><span class="md-tile-n">${t.people || 0}</span><br><span class="md-tile-l">People today</span></span></div><div class="md-tile">${ic('wallet')}<span><span class="md-tile-n">${rupees(t.collected_paise)}</span><br><span class="md-tile-l">of ${rupees(t.billed_paise)}</span></span></div></div></div>
      ${(r.visits || []).length ? `<div class="md-sec"><div class="md-group md-card">${r.visits.map((v) => row(avt(v.guest_name || v.guest), esc(v.guest_name || v.guest || 'Visitor'), `${esc(v.code || '')} · ${(v.adults || 0) + (v.children || 0)} people`, spill(v.status))).join('')}</div></div>` : empty('No day visitors today', '')}`
  };
};
S.events = async () => {
  const a = await rpc('activities_list', P());
  return { title: 'Events & activities', tab: 'more', body: `${LT('Activities', `${a.length} on offer`)}${a.length ? `<div class="md-sec"><div class="md-group md-card">${a.map((x) => row(ib('star', 1), esc(x.name), `${esc(titleCase(x.category))} · ${x.duration_min} min · ${(x.slots || []).join(', ')}`, `<b>${rupees(x.price_paise)}</b>`)).join('')}</div></div>` : empty('No activities', '')}` };
};

/* ---------- PG ---------- */
S.tenants = async () => {
  const r = await rpc('pg_tenants');
  const live = r.tenants.filter((t) => t.status !== 'moved_out');
  S._tenants = r.tenants;
  return {
    title: 'Tenants', tab: 'bookings',
    body: `${LT('Tenants', `${r.summary.active} active · ${r.summary.notice} on notice`)}
      <div class="md-sec"><div class="md-bento"><div class="md-tile warn">${ic('wallet')}<span><span class="md-tile-n">${rupees(r.summary.due_now_paise)}</span><br><span class="md-tile-l">Due · ${r.summary.tenants_due} tenants</span></span></div><div class="md-tile">${ic('trend')}<span><span class="md-tile-n">${rupees(r.summary.collected_month_paise)}</span><br><span class="md-tile-l">Collected this month</span></span></div></div></div>
      <div class="md-sec">${live.length ? `<div class="md-group md-card">${live.map((t) => row(avt(t.guest.full_name), esc(t.guest.full_name), `${esc(t.bed.room)} · ${esc(t.bed.label)} · ${rupees(t.rent_paise + t.food_paise)}/mo`, t.due_paise > 0 ? pill(`${rupees(t.due_paise)} due`, t.overdue_paise > 0 ? 'bad' : 'warn') : pill('Clear')).replace('<button class="md-row"', `<button class="md-row" data-do="tenant" data-arg="${t.id}"`)).join('')}</div>` : empty('No tenants', '')}</div>`
  };
};
function tenantSheet(id) {
  const t = (S._tenants || []).find((x) => x.id === id) || { guest: {}, bed: {} };
  openSheet(`<h3>${esc(t.guest.full_name || 'Tenant')}</h3><p class="md-muted">${esc((t.bed.room || '') + ' · ' + (t.bed.label || ''))} · due ${rupees(t.due_paise)}</p><div class="nv-form">
    ${fld('Amount received (₹)', inp('amount', (t.due_paise || 0) / 100 || '', 'type="number" inputmode="decimal" min="0"'))}
    ${fld('Method', `<select class="nv-in" name="method">${opts([['upi', 'UPI'], ['cash', 'Cash'], ['card', 'Card'], ['bank', 'Bank transfer']], 'upi')}</select>`)}${fld('Reference', inp('reference'))}
    <button class="md-btn block" data-save>Record payment</button>${t.guest.phone ? `<a class="md-btn ghost block" href="tel:${esc(t.guest.phone)}">${ic('phone', 18)}Call</a>` : ''}</div>`, (c) => c.querySelector('[data-save]').addEventListener('click', (e) => busy(e.target, async () => {
    const v = vals(c); const a = toPaise(v.amount); if (!(a > 0)) throw new Error('Enter an amount.');
    const r = await rpc('pg_pay', { p_tenancy: id, p: { amount_paise: a, method: v.method, reference: v.reference } });
    toast(`${rupees(a)} received${r && r.receipts ? ' · ' + r.receipts.join(', ') : ''}`); closeSheet(); await reload();
  })));
}
const PGP = { period: 'month' };
S.pgpay = async () => {
  const [from, to] = rangeOf(PGP.period); const r = await rpc('pg_payments', { p_from: from, p_to: to }); const t = r.totals || {};
  return {
    title: 'Rent payments', tab: 'more',
    body: `${LT('Rent payments', `${d(from)} – ${d(to)}`)}${periodChips('pgperiod', PGP.period)}
      <div class="md-sec"><div class="md-hero" style="grid-template-columns:1fr"><div><div class="md-hero-k">Rent collected</div><div class="md-hero-n">${rupees(t.rent_paise)}</div><div class="md-hero-s">UPI ${rupees(t.upi_paise)} · Cash ${rupees(t.cash_paise)}</div></div></div></div>
      <div class="md-sec">${(r.rows || []).length ? `<div class="md-group md-card">${r.rows.map((p) => row(ib(p.method === 'cash' ? 'cash' : 'upi', 1), esc(p.name), `${esc(p.code)} · ${esc(p.bed)} · ${dt(p.received_at)}`, `<b>${p.kind === 'refund' ? '−' : ''}${rupees(p.amount_paise)}</b>`)).join('')}</div>` : empty('No payments', '')}</div>`
  };
};

/* ---------- sheets ---------- */
const SHEETS = {
  quick: () => `<h3>Quick actions</h3><div class="md-qa">
    <button data-go="newbooking"><i>${ic('plus', 24)}</i>New booking</button><button data-go="newbooking" data-arg="walkin"><i>${ic('checkin', 24)}</i>Walk-in</button>
    <button data-go="bookings"><i>${ic('wallet', 24)}</i>Take payment</button><button data-do="expsheet"><i>${ic('receipt', 24)}</i>Add expense</button></div>`,
  appearance: () => `<h3>Appearance</h3>${['light', 'dark'].map((t) => `<button class="md-pay${theme() === t ? ' on' : ''}" data-theme-pick="${t}"><span class="md-ib${t === 'dark' ? '' : ' g'}">${ic(t === 'dark' ? 'shield' : 'sparkle', 20)}</span><span><b>${t === 'dark' ? 'Dark' : 'Light'}</b></span><i class="md-radio"></i></button>`).join('')}`,
  property: () => `<h3>Switch property</h3><div class="md-group">${X.props.map((p) => row(av(ini(p.property_name), hue(p.property_name)), esc(p.property_name), esc(titleCase(p.role)), p.property_id === X.pid ? pill('Current') : '').replace('<button class="md-row"', `<button class="md-row" data-do="switchprop" data-arg="${p.property_id}"`)).join('')}</div>`
};

/* ---------- actions ---------- */
const ACT = {
  retry: () => reload(),
  signout: async () => {
    try { await sb.auth.signOut(); } catch (e) { /* ignore */ }
    try { Object.keys(localStorage).filter((k) => k === 'ns.demo.session' || k === 'ns.temp.session' || /^sb-.+-auth-token$/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* ignore */ }
    location.replace('login.html');
  },
  act: (id, el) => bookingAction(id, el.dataset.act, el),
  paysheet: (id, el) => paySheet(id, Number(el.dataset.bal || 0)),
  bkmenu: (id, el) => bkMenu(id, el.dataset.st, Number(el.dataset.bal || 0)),
  discount: (id) => discountSheet(id),
  charge: (id) => chargeSheet(id),
  bkstatus: (v) => { BK.status = v || null; document.querySelectorAll('[data-do=bkstatus]').forEach((b) => b.classList.toggle('on', b.dataset.arg === v)); loadBk(true); },
  bkmore: () => loadBk(false),
  findbeds: (a, el) => busy(el, findBeds),
  pickbed: (id, el) => { NB.bed = id; document.querySelectorAll('.nv-pick').forEach((b) => b.classList.toggle('sel', b === el)); toast('Selected'); },
  pickguest: (a) => { const g = JSON.parse(a); NB.guest = g.id; const f = document.getElementById('nb'); f.querySelector('[name=name]').value = g.n; f.querySelector('[name=phone]').value = g.p; document.getElementById('nb-sug').innerHTML = ''; },
  savebooking: (a, el) => busy(el, () => saveBooking(el)),
  bedsheet: (id) => bedSheet(id),
  bookbed: (id) => { closeSheet(); NB.pre = id; go('newbooking'); },
  blocksheet: (id) => blockSheet(id),
  unblock: (id) => busy(null, async () => { await q(sb.from('bed_blocks').delete().eq('bed_id', id)); toast('Unblocked'); closeSheet(); await reload(); }),
  ratesheet: (id) => rateSheet(id),
  hksheet: (id) => hkSheet(id),
  hkset: (id, el) => busy(el, async () => { await rpc('hk_set', { p_bed: id, p_status: el.dataset.st, p_note: null }); toast('Updated'); closeSheet(); await reload(); }),
  calnav: (v) => go('calendar', v),
  paymethod: (v) => { PAY.method = v || null; reload(); },
  payperiod: (v) => { PAY.period = v; reload(); },
  rpperiod: (v) => { RP.period = v; reload(); },
  expperiod: (v) => { EX.period = v; reload(); },
  pgperiod: (v) => { PGP.period = v; reload(); },
  expsheet: (id) => expSheet(id || null),
  formcmark: (id, el) => formcSheet(id, el.dataset.kind),
  photo: (key) => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => { const f = inp.files && inp.files[0]; if (!f) return; busy(null, async () => {
      const img = await compressImage(f, 512, 0.82);
      const { error } = await sb.storage.from('avatars').upload(`${key[0]}/${key.slice(2)}.jpg`, img, { upsert: true, contentType: 'image/jpeg', cacheControl: '60' });
      if (error) throw new Error(/row-level|not found|bucket/i.test(error.message) ? 'Photos aren’t enabled yet on this server.' : error.message);
      AV.set(key, String(Date.now())); toast('Photo updated'); await reload();
    }); };
    inp.click();
  },
  savenotes: (id, el) => busy(el, async () => { await q(sb.from('guests').update({ notes: app.querySelector('[name=notes]').value }).eq('id', id)); toast('Saved'); }),
  addmember: () => addMemberSheet(),
  removemember: (id, el) => { if (confirmAsk(`Remove ${el.dataset.n}?`)) busy(null, async () => { await rpc('remove_member', { p_property: X.pid, p_user: id }); toast('Removed'); await reload(); }); },
  saveprop: (a, el) => busy(el, async () => {
    const v = vals(document.getElementById('st')); Object.keys(v).forEach((k) => { v[k] = v[k] || null; });
    if (!v.name) throw new Error('Property name can’t be empty.');
    await q(sb.from('properties').update(v).eq('id', X.pid)); X.prop.name = v.name; toast('Saved');
  }),
  switchprop: (id) => { localStorage.setItem(PROP_KEY, id); location.reload(); },
  tenant: (id) => tenantSheet(id)
};

function setSeg(key) {
  const [grp, i] = key.split(':');
  app.querySelectorAll(`[data-seg^="${grp}:"]`).forEach((b) => { const on = b.dataset.seg === key; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  app.querySelectorAll(`[data-panel^="${grp}:"]`).forEach((p) => { p.hidden = p.dataset.panel !== `${grp}:${i}`; });
}
document.addEventListener('click', (e) => {
  const t = e.target; let el;
  if (t.closest('.md-sheet-c') === null && t.closest('.md-sheet-wrap') && t.closest('[data-close]')) { closeSheet(); return; }
  if ((el = t.closest('[data-theme-pick]'))) { setTheme(el.dataset.themePick); return; }
  if ((el = t.closest('[data-close]'))) { closeSheet(); return; }
  if ((el = t.closest('[data-seg]'))) { setSeg(el.dataset.seg); return; }
  if ((el = t.closest('[data-seg-jump]'))) { setSeg(el.dataset.segJump); return; }
  if (t.closest('[data-back]')) { if (history.state && history.state.nv) history.back(); else back(); return; }
  if ((el = t.closest('[data-sheet]'))) { if (SHEETS[el.dataset.sheet]) openSheet(SHEETS[el.dataset.sheet]()); return; }
  if ((el = t.closest('[data-do]'))) { const fn = ACT[el.dataset.do]; if (fn) { e.preventDefault(); const r = fn(el.dataset.arg, el); if (r && r.catch) r.catch(fail); } return; }
  if ((el = t.closest('[data-go]'))) { if (!el.closest('.md-sheet-c') || true) closeSheet(); go(el.dataset.go, el.dataset.arg); }
});

boot().then((ok) => { if (!ok) return; const s = new URLSearchParams(location.search).get('screen'); stack = [{ id: S[s] ? s : 'home' }]; render(stack[0].id); }).catch((e) => { app.innerHTML = `<div class="nv-boot"><div class="md-card nv-empty"><b>Couldn’t start</b><span>${esc(e.message || e)}</span><button class="md-btn" onclick="location.reload()">Try again</button></div></div>`; });
