/* Screen definitions for docs/mobile-design.html. Plain data + template strings; the engine lives in mobile-design.js. */
const I = {
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  bed:'<path d="M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11.5" r="2"/>',
  grid:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  bag:'<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M9 7V5.5a3 3 0 0 1 6 0V7"/>',
  chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  chart:'<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6 6 0 0 1 3.5 5.8"/>',
  pulse:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  inbox:'<path d="M3 13 6 5h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
  bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7"/>',
  checkin:'<path d="M14 3h5v18h-5M9.5 17l5-5-5-5M14.5 12H3"/>',
  checkout:'<path d="M10 3H5v18h5M15.5 17l5-5-5-5M20.5 12H9"/>',
  wallet:'<rect x="3" y="6" width="18" height="14" rx="2.5"/><path d="M3 10h18M16 15h2"/>',
  sparkle:'<path d="m12 3 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M19 16v4M17 18h4"/>',
  moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  doc:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7L12 6.3"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  sliders:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.3"/><circle cx="15" cy="17" r="2.3"/>',
  building:'<path d="M4 21V6l8-3 8 3v15M9.5 21v-4h5v4M8 9h.01M12 9h.01M16 9h.01M8 13h.01M12 13h.01M16 13h.01"/>',
  map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  pin:'<path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8L3.5 9.7l5.9-.8z"/>',
  scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10"/>',
  back:'<path d="M15 5l-7 7 7 7"/>',
  chev:'<path d="m9 5 7 7-7 7"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  filter:'<path d="M4 5h16l-6 8v6l-4-2v-4z"/>',
  phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  share:'<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.4 13.4 7.2 4.2M15.6 6.4l-7.2 4.2"/>',
  shield:'<path d="M12 3 20 6v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  orbit:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="9" ry="3.6"/>',
  wifi:'<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.8 16a4.8 4.8 0 0 1 6.4 0M12 19.5h.01"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  card:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
  cash:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v.01M17.5 14.5v.01"/>',
  upi:'<path d="m7 4 5 8-5 8M13 4l5 8-5 8"/>',
  logout:'<path d="M10 3H5v18h5M15.5 17l5-5-5-5M20.5 12H9"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h.01"/>',
  tool:'<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5a4 4 0 0 0-2-2z"/>',
  block:'<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
  trend:'<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',
  pg:'<path d="M3 21V9l9-6 9 6v12"/><path d="M9 21v-6h6v6"/>',
  people:'<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2.5 19a5.5 5.5 0 0 1 11 0M10.5 19a5.5 5.5 0 0 1 11 0"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  dots:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>'
};
const ic = (n, s = 22, cls = '') => `<svg class="md-ic ${cls}" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${I[n]}</svg>`;
const av = (t, h, cls = '') => `<span class="md-av ${cls}" style="--h:${h}" translate="no">${t}</span>`;
const LT = (t, p) => `<div class="md-lt"><h1>${t}</h1>${p ? `<p>${p}</p>` : ''}</div>`;
const pill = (t, k = 'ok') => `<span class="md-pill ${k}">${t}</span>`;
const secH = (t, link, go) => `<div class="md-sec-h"><h2>${t}</h2>${link ? `<button class="md-link" ${go ? `data-go="${go}"` : ''}>${link}</button>` : ''}</div>`;
const chips = (items, on = 0) => `<div class="md-chips">${items.map((c, i) => `<button class="md-chip ${i === on ? 'on' : ''}" data-chip>${c}</button>`).join('')}</div>`;
const seg = (grp, items, on = 0) => `<div class="md-seg" role="tablist">${items.map((t, i) => `<button role="tab" class="${i === on ? 'on' : ''}" data-seg="${grp}:${i}">${t}</button>`).join('')}</div>`;
const panel = (grp, i, html, on = 0) => `<div data-panel="${grp}:${i}" ${i === on ? '' : 'hidden'}>${html}</div>`;
const row = (left, t, s, right, go) => `<button class="md-row" ${go ? `data-go="${go}"` : ''}>${left}<span class="md-row-m"><span class="md-row-t">${t}</span><span class="md-row-s">${s}</span></span>${right ? `<span class="md-row-r">${right}</span>` : ''}</button>`;
const ring = (p) => { const c = 2 * Math.PI * 34; return `<svg viewBox="0 0 89 89" aria-hidden="true"><circle cx="44.5" cy="44.5" r="34" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="10"/><circle cx="44.5" cy="44.5" r="34" fill="none" stroke="#2FBF88" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(c * p / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 44.5 44.5)"/><text x="44.5" y="50" text-anchor="middle" fill="#FBF3DE" style="font:var(--fw-heading) var(--fs-h3) var(--font-head)">${p}%</text></svg>`; };
const G = {
  sunset:'linear-gradient(160deg,#F7C873 0%,#E9825A 52%,#7B3F61 100%)',
  sea:'linear-gradient(160deg,#9ED8DB 0%,#3E8EA8 55%,#1E3A64 100%)',
  forest:'linear-gradient(160deg,#C9E4A6 0%,#5C9A6B 55%,#1F4B3F 100%)',
  dusk:'linear-gradient(160deg,#C7B8F5 0%,#7B6FD6 50%,#2B2A6B 100%)',
  sand:'linear-gradient(160deg,#F6E3B4 0%,#D7A55A 55%,#8A5A2B 100%)',
  city:'linear-gradient(160deg,#B9C6DA 0%,#6D7FA3 55%,#27324F 100%)'
};
const photo = (g, inner = '', cls = '', style = '') => `<div class="md-photo ${cls}" style="--g:${g};${style}">${inner}</div>`;
const field = (k, v) => `<div class="md-field"><span>${k}</span>${v ? `<b>${v}</b>` : '<i class="md-skel"></i>'}</div>`;
const kv = (k, v, cls = '') => `<div class="md-kv ${cls}"><span>${k}</span><b>${v}</b></div>`;
const quickLink = (i, t, go) => `<button class="md-bubble" data-go="${go}"><i>${ic(i, 22)}</i><span>${t}</span></button>`;

const APPS = {};
const previewAssistantName = () => {
  try { return localStorage.getItem('ns.preview.assistantName') || 'Purni'; }
  catch (error) { console.warn('Preview assistant name could not be loaded', error); return 'Purni'; }
};
const previewEscape = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const localePill = () => {
  const code = window.NS_LOCALE?.current?.() || localStorage.getItem('ns.lang') || 'en';
  const lang = window.NS_LOCALE?.languages?.find((l) => l.code === code);
  return `${lang?.short || lang?.native || code.toUpperCase()} · ₹`;
};

/* ===================== Marketing and login ===================== */
APPS.marketing = {
  label: 'Marketing',
  note: 'The public TheNammaStay website shown as a mobile screen. The marketing page leads to sign-in and the free-trial flow.',
  tabs: [],
  screens: {
    marketing: {
      title: 'TheNammaStay', full: true,
      body: () => `<div class="nv-marketing">
        <div class="nv-marketing-nav"><b>TheNamma<span>Stay</span></b><button class="md-icbtn" aria-label="Open menu">${ic('grid', 20)}</button></div>
        <div class="nv-marketing-hero">
          <span class="nv-marketing-kicker"><i></i> Made in India for hotels, resorts, PGs & homestays</span>
          <h1>Run your property <em>from your phone.</em></h1>
          <p>Bookings, bed calendar, online guest check-in and UPI payments in one simple app.</p>
          <div class="nv-marketing-actions"><button class="md-btn" data-go="login">Start free trial</button><button class="md-btn ghost" data-go="login">Sign in</button></div>
          <small>No card needed · One flat price per property · Pay by UPI</small>
        </div>
        <div class="nv-marketing-preview"><div class="nv-marketing-preview-h"><i></i><i></i><i></i><span>TheNammaStay dashboard</span></div>
          <div class="nv-marketing-preview-b"><div><b>41 / 50</b><span>Beds occupied</span></div><div><b>₹38.4k</b><span>Collected today</span></div><div><b>6</b><span>Arrivals</span></div></div>
          <div class="nv-marketing-chart"><i style="height:45%"></i><i style="height:58%"></i><i style="height:52%"></i><i style="height:72%"></i><i style="height:64%"></i><i style="height:86%"></i><i style="height:78%"></i></div>
        </div>
        <div class="nv-marketing-proof"><div><b>7 days</b><span>Free trial</span></div><div><b>3+</b><span>Properties supported</span></div><div><b>₹</b><span>UPI-ready payments</span></div></div>
        <div class="nv-marketing-section"><span>Everything in one app</span><h2>Less admin. More happy guests.</h2>
          <div class="nv-marketing-features"><div>${ic('calendar', 22)}<b>Bookings & calendar</b><p>Every bed and stay in one clear view.</p></div><div>${ic('scan', 22)}<b>Online check-in</b><p>Scan ID, fill details and start Form C.</p></div><div>${ic('wallet', 22)}<b>UPI payments</b><p>Record payments and send reminders.</p></div></div>
        </div>
      </div>`
    },
    login: {
      title: 'Sign in', full: true,
      body: () => `<div class="nv-login">
        <div class="nv-login-brand"><b>TheNamma<span>Stay</span></b><button class="nv-login-locale" data-sheet="language" aria-label="Language and currency">${ic('globe', 18)}<span>${localePill()}</span></button></div>
        <div class="nv-login-copy"><h1>Welcome back</h1><p>Sign in to your TheNammaStay account.</p></div>
        <div class="nv-login-form">
          <label><span>Email or phone</span><input type="text" placeholder="you@nammastay.com"></label>
          <label><span>Password</span><input type="password" placeholder="••••••••"></label>
          <label class="nv-login-check"><input type="checkbox" checked><span>Keep me signed in on this device</span></label>
          <button class="md-btn block">Sign in</button>
          <button class="md-btn ghost block">Forgot password?</button>
        </div>
        <div class="nv-login-note">Staff & owner access only</div>
        <div class="nv-login-new">New property? <button class="md-link">Get set up</button></div>
        <button class="md-btn ghost block">${ic('shield', 18)}TheNammaStay admin login</button>
      </div>`
    }
  },
  sheets: {
    language: () => {
      const langs = window.NS_LOCALE?.languages || [
        ['en', 'English'], ['hi', 'हिन्दी'], ['kn', 'ಕನ್ನಡ'], ['ta', 'தமிழ்'], ['te', 'తెలుగు'], ['ml', 'മലയാളം'], ['mr', 'मराठी'],
        ['bn', 'বাংলা'], ['gu', 'ગુજરાતી'], ['si', 'සිංහල'], ['ar', 'العربية'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch']
      ].map(([code, native]) => ({ code, native, name: native }));
      const current = window.NS_LOCALE?.current?.() || localStorage.getItem('ns.lang') || 'en';
      return `<h3>Language &amp; currency</h3><div class="nv-language-list">${langs.map((l) =>
        `<button class="md-pay${l.code === current ? ' on' : ''}" data-lang="${l.code}" data-pay>
          <span class="md-ib${l.code === current ? ' g' : ''}">${ic('globe', 20)}</span>
          <span><b>${l.native === l.name ? l.native : l.native + ' — ' + l.name}</b><br><span class="md-muted">${l.code === 'en' ? 'Recommended for India' : 'Interface language'}</span></span><i class="md-radio"></i></button>`).join('')}</div>
        <button class="md-btn block" data-close>Done</button>`;
    }
  },
  flow: [
    { screen: 'marketing', cap: 'Marketing page', desc: 'Public mobile marketing page with product benefits and trial/sign-in actions.' },
    { screen: 'login', cap: 'Login', desc: 'Owner and staff sign-in with email/phone, password and account setup links.' }
  ],
  map: [
    ['home', 'Public', ['Marketing page', 'Sign in', 'Free trial', 'Admin login']]
  ]
};

/* ===================== Owner & staff app ===================== */
APPS.owner = {
  label: 'Owner & staff',
  note: 'The Capacitor app in /mobile. Front-desk staff live in the first two tabs. The centre "+" covers every create action, and the existing 30+ desktop pages sit under a searchable "More". Detail screens and flows hide the tabs so the team can focus.',
  tabs: [['home', 'Home', 'home'], ['bookings', 'Bookings', 'list'], 'fab', ['rooms', 'Rooms', 'bed'], ['more', 'More', 'grid']],
  fab: 'quick',
  screens: {
    home: {
      title: 'Today', large: true,
      left: `<button class="md-switch" data-sheet="property" aria-label="Switch property"><i translate="no">SB</i><span>Social Backpackers</span>${ic('down', 16)}</button>`,
      right: `<button class="md-icbtn" aria-label="Notifications, 3 new">${ic('bell')}<span class="md-dot"></span></button>`,
      body: () => `${LT('Today', 'Thu 15 Oct · Good morning, Anil')}
        <div class="md-sec"><div class="md-hero"><div><div class="md-hero-k">Occupancy tonight</div><div class="md-hero-n">41 / 50</div><div class="md-hero-s">₹38,400 expected · ▲ 6% vs last Thu</div></div>${ring(82)}</div></div>
        <div class="md-sec"><div class="md-sec-h"><h2>Quick links</h2></div><div class="md-bubbles">
          ${quickLink('calendar', 'Calendar', 'calendar')}
          ${quickLink('wallet', 'Payments', 'payments')}
          ${quickLink('sparkle', 'Housekeeping', 'housekeeping')}
          ${quickLink('chart', 'Reports', 'reports')}
          ${quickLink('user', 'Guests', 'guests')}
          ${quickLink('sliders', 'Settings', 'settings')}
        </div></div>
        <div class="md-sec"><div class="md-bento">
          <button class="md-tile" data-seg-jump="today:0">${ic('checkin')}<span><span class="md-tile-n">6</span><br><span class="md-tile-l">Arrivals · 2 done</span></span></button>
          <button class="md-tile" data-seg-jump="today:1">${ic('checkout')}<span><span class="md-tile-n">4</span><br><span class="md-tile-l">Departures</span></span></button>
          <button class="md-tile warn" data-go="rooms">${ic('sparkle')}<span><span class="md-tile-n">5</span><br><span class="md-tile-l">To clean</span></span></button>
          <button class="md-tile warn" data-go="bookings">${ic('wallet')}<span><span class="md-tile-n">₹7.2k</span><br><span class="md-tile-l">Balance due · 3 guests</span></span></button>
        </div></div>
        <div class="md-sec"><div class="md-ai"><span class="md-ai-i">${ic('sparkle', 18)}</span><div><p><b>${previewEscape(previewAssistantName())}:</b> 3 guests check out today with a balance. Send them a UPI link on WhatsApp?</p><button class="md-btn sm">Send links</button> <button class="md-btn sm ghost">Later</button></div></div></div>
        ${seg('today', ['Arrivals', 'Departures', 'In-house'])}
        ${panel('today', 0, `<div class="md-group md-card">
          ${row(av('ER', 150), 'Elena Rossi', 'Lower B1 · Female dorm · 2:00 PM', `<span class="md-btn sm" data-go="checkin">Check in</span>`, 'detail')}
          ${row(av('MD', 30), 'Malik Diallo', 'Upper A2 · Mixed dorm · 4:30 PM', pill('Paid', 'pay-paid'), 'detail')}
          ${row(av('KM', 210), 'Kenji Mori', 'Private room 2 · 6:00 PM', pill('₹1,400 due', 'pay-part'), 'detail')}
          ${row(av('PN', 330), 'Priya Nair', 'Lower C3 · Late arrival', pill('Online check-in ✓', 'info'), 'detail')}</div>`)}
        ${panel('today', 1, `<div class="md-group md-card">
          ${row(av('AM', 90), 'Arjun Mehta', 'Lower A1 · by 11:00 AM', pill('₹1,400 due', 'pay-part'), 'detail')}
          ${row(av('SL', 270), 'Sofia Lind', 'Upper B4 · by 11:00 AM', pill('Paid', 'pay-paid'), 'detail')}</div>`)}
        ${panel('today', 2, `<div class="md-group md-card">
          ${row(av('VR', 190), 'Vikram Rao', 'Lower C1 · night 2 of 4', pill('Paid', 'pay-paid'), 'detail')}
          ${row(av('NT', 0), 'Noah Turner', 'Private room 1 · night 1 of 3', pill('Paid', 'pay-paid'), 'detail')}</div>`)}`
    },
    bookings: {
      title: 'Bookings', large: true,
      right: `<button class="md-icbtn" aria-label="Filters">${ic('filter')}</button>`,
      body: () => `${LT('Bookings', '128 this month · 9 unpaid')}
        <div class="md-search">${ic('search', 20)}<span>Search name, phone or NS-code</span><button class="md-icbtn" aria-label="Voice search">${ic('mic', 18)}</button></div>
        ${seg('bk', ['List', 'Calendar'])}
        ${panel('bk', 0, `${chips(['All <em>128</em>', 'Today <em>10</em>', 'Upcoming', 'Unpaid <em>9</em>', 'OTA', 'Cancelled'])}
          <div class="md-date">Today · Thu 15 Oct</div>
          <div class="md-group">
          ${row(av('ER', 150), 'Elena Rossi', 'NS-1042 · Lower B1 · 15–18 Oct', `<b>₹2,400</b>${pill('Confirmed', 's-confirmed')}`, 'detail')}
          ${row(av('KM', 210), 'Kenji Mori', 'NS-1038 · Private 2 · Booking.com', `<b>₹4,200</b>${pill('Part-paid', 'pay-part')}`, 'detail')}
          ${row(av('PN', 330), 'Priya Nair', 'NS-1046 · Lower C3 · Direct', `<b>₹1,950</b>${pill('Paid', 'pay-paid')}`, 'detail')}</div>
          <div class="md-date">Tomorrow · Fri 16 Oct</div>
          <div class="md-group">
          ${row(av('LB', 45), 'Lucas Brandt', 'NS-1047 · Upper A3 · Hostelworld', `<b>₹1,300</b>${pill('Unpaid', 'pay-due')}`, 'detail')}
          ${row(av('AS', 120), 'Ananya Shah', 'NS-1048 · Female dorm · 3 beds', `<b>₹3,900</b>${pill('Confirmed', 's-confirmed')}`, 'detail')}
          ${row(av('TO', 250), 'Tom O’Neill', 'NS-1049 · Private 1 · Airbnb', `<b>₹5,100</b>${pill('Paid', 'pay-paid')}`, 'detail')}</div>
          <p class="md-muted" style="padding:0 var(--s4)">Tip: swipe a row right to check in, left to take a payment. The same actions are on the booking screen.</p>`)}
        ${panel('bk', 1, `<div class="md-wk"><span></span><span>14</span><span class="today">15</span><span>16</span><span>17</span><span>18</span><span>19</span><span>20</span>
          ${[['A1', [['st-occ', 1, 3, 'Arjun', 'Arjun Mehta'], ['st-arr', 4, 7, 'Lucas', 'Lucas Brandt']]], ['A2', [['st-occ', 1, 4, 'Malik', 'Malik Diallo'], ['st-free', 5, 8, 'free']]], ['B1', [['st-arr', 2, 6, 'Elena', 'Elena Rossi']]], ['B4', [['st-occ', 1, 3, 'Sofia', 'Sofia Lind'], ['st-cln', 3, 4, '']]], ['C1', [['st-occ', 1, 5, 'Vikram', 'Vikram Rao']]], ['P2', [['st-arr', 2, 5, 'Kenji', 'Kenji Mori'], ['st-blk', 6, 8, '']]]]
            .map(([b, bars], r) => `<b style="grid-row:${r + 2}">${b}</b>${Array.from({ length: 7 }, (_, day) =>
              `<span class="md-cal-cell" data-bed="${b}" data-row="${r + 2}" data-day="${day}" style="grid-row:${r + 2};grid-column:${day + 2}"></span>`).join('')}${bars.map(([c, s, e, n, guest]) =>
              `<div class="md-bar ${c}" data-cal-bar ${guest ? `data-go="detail" data-guest="${guest}"` : ''} data-bed="${b}" data-start="${s - 1}" data-end="${e - 1}" style="grid-row:${r + 2};grid-column:${s + 1}/${e + 1}">${n}${guest ? '<span class="md-cal-resize" data-cal-resize aria-label="Drag to extend stay"></span>' : ''}</div>`).join('')}`).join('')}</div>
          <p class="md-muted" style="padding:var(--s3) var(--s4)">Drag a stay to another bed or date. Drag the right edge to extend it. Tap a stay to open the guest.</p>`)}`
    },
    detail: {
      title: (guest) => guest || 'NS-1042', push: true, back: 'bookings', tab: 'bookings',
      right: `<button class="md-icbtn" aria-label="Call guest">${ic('phone', 20)}</button><button class="md-icbtn" aria-label="Share on WhatsApp">${ic('share', 20)}</button>`,
      body: (guest) => {
        const name = guest || 'Elena Rossi';
        const initials = name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
        return `<div class="md-sec" style="display:flex;gap:var(--s3);align-items:center;margin-top:var(--s2)"><span class="nv-avbtn">${av(initials, 150, 'lg')}<i>${ic('plus', 14)}</i></span><div><h2 style="font-family:var(--font-head);font-size:var(--fs-h2);font-weight:var(--fw-heading)">${name}</h2><div class="md-muted">Guest · booking details · 2 guests</div><div style="margin-top:6px;display:flex;gap:6px">${pill('Confirmed', 's-confirmed')}${pill('₹1,800 due', 'pay-part')}${pill('Repeat guest', 'info')}</div></div></div>
        <div class="md-sec"><div class="md-steps"><div class="md-step done k-pending"><i>${ic('check', 14)}</i>Booked</div><div class="md-step done k-part"><i>${ic('check', 14)}</i>Part-paid</div><div class="md-step now k-in"><i></i>Check-in</div><div class="md-step k-out"><i></i>Check-out</div></div></div>
        <div class="md-sec"><div class="md-card">${kv('Stay', 'Thu 15 → Sun 18 Oct · 3 nights')}${kv('Bed', 'Lower B1 · Female dorm')}${kv('Source', 'Direct · WhatsApp')}${kv('ID', 'Passport · Form C needed')}</div></div>
        <div class="md-sec">${secH('Payment', 'History')}<div class="md-card">${kv('Total', '₹2,400')}${kv('Paid · UPI 15 Oct', '₹1,200')}<div class="md-progress" style="margin:var(--s2) 0"><i style="width:50%"></i></div>${kv('Balance', '₹1,200', 'total')}</div></div>
        <div class="md-sec">${secH('Notes')}<div class="md-card md-muted">Arriving by airport bus; asked for a locker and late breakfast.</div></div>`;
      },
      bar: `<button class="md-btn ghost" data-sheet="pay">${ic('wallet', 20)}Payment</button><button class="md-btn" data-go="checkin">${ic('checkin', 20)}Check in</button>`
    },
    checkin: {
      title: 'Check in · Elena', push: true, back: 'detail', tab: 'bookings',
      body: () => `<div class="md-sec" style="margin-top:var(--s2)"><div class="md-steps"><div class="md-step now"><i>1</i>Scan ID</div><div class="md-step"><i>2</i>Details</div><div class="md-step"><i>3</i>Pay &amp; key</div></div>
          <div class="md-vf"><div class="md-vf-card"></div><i class="md-vf-c a"></i><i class="md-vf-c b"></i><i class="md-vf-c c"></i><i class="md-vf-c d"></i><i class="md-vf-line"></i></div>
          <p class="md-muted" style="text-align:center;margin:var(--s3) 0 0">Hold the passport photo page inside the frame</p></div>
        <div class="md-sec">${secH('Filled in from the ID')}<div class="md-card">${field('Full name', 'Elena Rossi')}${field('Nationality', 'Italy')}${field('Passport no.')}${field('Date of birth')}${field('Visa')}</div></div>
        <div class="md-sec"><div class="md-ai"><span class="md-ai-i">${ic('doc', 18)}</span><div><p style="margin:0">Foreign guest: the Form C draft is created automatically and due within 24 h.</p></div></div></div>`,
      bar: `<button class="md-btn ghost">Type it in</button><button class="md-btn">${ic('scan', 20)}Capture</button>`
    },
    rooms: {
      title: 'Rooms', large: true,
      right: `<button class="md-icbtn" aria-label="Search beds">${ic('search')}</button>`,
      body: () => {
        const t = (c, b, s) => `<button class="md-bedt ${c}" data-go="${c === 'st-occ' || c === 'st-arr' ? 'detail' : 'rooms'}"><span>${b}</span><small>${s}</small></button>`;
        return `${LT('Rooms', 'Social Backpackers · 50 beds · 9 free')}
        ${seg('rm', ['Beds', 'Housekeeping'])}
        ${panel('rm', 0, `${chips(['All floors', 'Ground', 'First', 'Terrace'])}
          <div class="md-legend"><span><i class="st-free"></i>Free</span><span><i class="st-occ"></i>In-house</span><span><i class="st-arr"></i>Arriving</span><span><i class="st-cln"></i>Cleaning</span><span><i class="st-blk"></i>Blocked</span></div>
          <div class="md-sec">${secH('Mixed dorm A · 6 beds', '6/6')}<div class="md-beds">${t('st-occ', 'A1', 'AM')}${t('st-occ', 'A2', 'MD')}${t('st-arr', 'A3', '4 PM')}${t('st-free', 'A4', '₹650')}${t('st-cln', 'A5', 'Dirty')}${t('st-occ', 'A6', 'JK')}</div></div>
          <div class="md-sec">${secH('Female dorm B · 4 beds')}<div class="md-beds">${t('st-arr', 'B1', '2 PM')}${t('st-free', 'B2', '₹700')}${t('st-occ', 'B3', 'RS')}${t('st-cln', 'B4', 'Dirty')}</div></div>
          <div class="md-sec">${secH('Private rooms')}<div class="md-beds">${t('st-occ', 'P1', 'NT')}${t('st-arr', 'P2', '6 PM')}${t('st-blk', 'P3', 'Repair')}${t('st-free', 'P4', '₹2.1k')}</div></div>`)}
        ${panel('rm', 1, `<div class="md-group md-card">
          ${row(`<span class="md-ib">${ic('sparkle', 20)}</span>`, 'A5 · Mixed dorm A', 'Checked out 10:40 · Ravi', pill('Dirty', 'bad'))}
          ${row(`<span class="md-ib">${ic('sparkle', 20)}</span>`, 'B4 · Female dorm B', 'Checked out 11:05 · Meena', pill('Cleaning', 'info'))}
          ${row(`<span class="md-ib g">${ic('check', 20)}</span>`, 'P2 · Private room', 'Ready for 6 PM arrival', pill('Ready'))}
          ${row(`<span class="md-ib">${ic('tool', 20)}</span>`, 'P3 · Private room', 'AC repair until Sat', pill('Blocked', 'muted'))}</div>`)}`;
      }
    },
    more: {
      title: 'More', large: true,
      body: () => {
        const it = (i, t, hot, go) => `<button class="${hot ? 'hot' : ''}" ${go ? `data-go="${go}"` : ''}><i>${ic(i)}</i>${t}</button>`;
        return `${LT('More')}
        <div class="md-search">${ic('search', 20)}<span>Find any page or setting</span></div>
        <div class="md-sec"><button class="md-card md-row" data-go="settings" style="padding:var(--s3) var(--s4)">${av('AK', 160)}<span class="md-row-m"><span class="md-row-t">Anil Kumar</span><span class="md-row-s">Owner · 2 properties · Pro plan</span></span>${ic('chev', 18)}</button></div>
        <div class="md-sec">${secH('Front desk')}<div class="md-card"><div class="md-grid4">${it('calendar', 'Calendar', 1, 'calendar')}${it('wallet', 'Payments', 1, 'payments')}${it('sparkle', 'House-keeping', 0, 'housekeeping')}${it('doc', 'Form C', 0, 'formc')}${it('people', 'Groups', 0, 'groups')}${it('user', 'Guests', 0, 'guests')}${it('star', 'Events', 0, 'events')}${it('checkin', 'Day visitors', 0, 'dayvisits')}</div></div></div>
        <div class="md-sec">${secH('Money')}<div class="md-card"><div class="md-grid4">${it('chart', 'Reports', 1, 'reports')}${it('pulse', 'Business health', 0, 'health')}${it('trend', 'Revenue', 0, 'reports')}${it('receipt', 'Expenses', 0, 'expenses')}${it('pg', 'PG rent', 0, 'pgrent')}</div></div></div>
        <div class="md-sec">${secH('Channels')}<div class="md-card"><div class="md-grid4">${it('link', 'Channel manager', 0, 'channels')}${it('globe', 'OTAs', 0, 'channels')}${it('map', 'Listing', 0, 'listing')}${it('chat', 'WhatsApp', 0, 'whatsapp')}</div></div></div>
        <div class="md-sec">${secH('Setup')}<div class="md-card"><div class="md-grid4">${it('bed', 'Rooms &amp; beds', 0, 'roomsetup')}${it('building', 'Branches', 0, 'branches')}${it('users', 'Team', 0, 'team')}${it('sliders', 'Settings', 0, 'settings')}</div></div></div>
        <div class="md-group md-card">
          ${row(`<span class="md-ib">${ic('globe', 20)}</span>`, 'Language &amp; currency', 'Deutsch · € (follows your location)', ic('chev', 18), 'appearance')}
          ${row(`<span class="md-ib">${ic('help', 20)}</span>`, `Help &amp; Ask ${previewEscape(previewAssistantName())}`, 'Chat, guides, WhatsApp support', ic('chev', 18), 'help')}
          ${row(`<span class="md-ib">${ic('bell', 20)}</span>`, 'Notifications', '3 new', ic('chev', 18), 'notifications')}
          ${row(`<span class="md-ib">${ic('sparkle', 20)}</span>`, 'Appearance', 'Light · Dark', ic('chev', 18), 'appearance')}
          ${row(`<span class="md-ib">${ic('logout', 20)}</span>`, 'Sign out', '', '')}</div>`;
      }
    },
    calendar: {
      title: 'Calendar', push: true, back: 'more', tab: 'more',
      right: `<button class="md-icbtn" aria-label="Filters">${ic('filter')}</button>`,
      body: () => `${LT('October 2025', '50 beds · 41 occupied tonight')}
        ${chips(['This week', 'Next 14 days', 'Month'])}
        <div class="md-wk"><span></span><span>14</span><span class="today">15</span><span>16</span><span>17</span><span>18</span><span>19</span><span>20</span>
          ${[['A1', [['st-occ', 1, 3, 'Arjun'], ['st-arr', 4, 7, 'Lucas']]], ['A2', [['st-occ', 1, 4, 'Malik'], ['st-free', 5, 8, 'free']]], ['A3', [['st-arr', 2, 5, 'Ananya']]], ['B1', [['st-arr', 2, 6, 'Elena']]], ['B4', [['st-occ', 1, 3, 'Sofia'], ['st-cln', 3, 4, '']]], ['C1', [['st-occ', 1, 5, 'Vikram']]], ['P2', [['st-arr', 2, 5, 'Kenji'], ['st-blk', 6, 8, '']]]]
            .map(([b, bars], r) => `<b style="grid-row:${r + 2}">${b}</b>${bars.map(([c, s, e, n]) => `<div class="md-bar ${c}" style="grid-row:${r + 2};grid-column:${s + 1}/${e + 1}">${n}</div>`).join('')}`).join('')}</div>
        <div class="md-legend"><span><i class="st-free"></i>Free</span><span><i class="st-occ"></i>In-house</span><span><i class="st-arr"></i>Arriving</span><span><i class="st-cln"></i>Cleaning</span><span><i class="st-blk"></i>Blocked</span></div>
        <p class="md-muted" style="padding:0 var(--s4)">Tap a bar to open the booking; long-press an empty cell to book or block.</p>`
    },
    payments: {
      title: 'Payments', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Payments', 'This month · 128 bookings')}
        <div class="md-sec"><div class="md-bento">
          <div class="md-tile">${ic('wallet')}<span><span class="md-tile-n">₹3.82L</span><br><span class="md-tile-l">Collected</span></span></div>
          <div class="md-tile warn">${ic('receipt')}<span><span class="md-tile-n">₹41k</span><br><span class="md-tile-l">Outstanding</span></span></div></div></div>
        ${chips(['All', 'UPI', 'Cash', 'Card', 'OTA'])}
        <div class="md-date">Today</div><div class="md-group md-card">
          ${row(`<span class="md-ib g">${ic('upi', 20)}</span>`, 'Elena Rossi', 'NS-1042 · UPI · 11:20', '<b>₹1,200</b>', 'detail')}
          ${row(`<span class="md-ib g">${ic('cash', 20)}</span>`, 'Priya Nair', 'NS-1046 · Cash · 10:05', '<b>₹1,950</b>', 'detail')}
          ${row(`<span class="md-ib g">${ic('card', 20)}</span>`, 'Malik Diallo', 'NS-1040 · Card · 09:40', '<b>₹3,100</b>', 'detail')}</div>
        <div class="md-date">Yesterday</div><div class="md-group md-card">
          ${row(`<span class="md-ib g">${ic('upi', 20)}</span>`, 'Sofia Lind', 'NS-1031 · UPI', '<b>₹2,600</b>', 'detail')}
          ${row(`<span class="md-ib">${ic('cash', 20)}</span>`, 'Arjun Mehta', 'NS-1029 · Cash · part-paid', pill('₹1,400 due', 'warn'), 'detail')}</div>`,
      bar: `<button class="md-btn" data-sheet="pay">${ic('plus', 20)}Take payment</button>`
    },
    housekeeping: {
      title: 'Housekeeping', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Housekeeping', '5 to clean · 2 in progress · 12 ready')}
        <div class="md-sec"><div class="md-bento">
          <div class="md-tile warn">${ic('sparkle')}<span><span class="md-tile-n">5</span><br><span class="md-tile-l">Dirty</span></span></div>
          <div class="md-tile">${ic('tool')}<span><span class="md-tile-n">2</span><br><span class="md-tile-l">Cleaning</span></span></div></div></div>
        ${chips(['All', 'Dirty', 'Cleaning', 'Ready', 'Blocked'])}
        <div class="md-group md-card">
          ${row(`<span class="md-ib">${ic('sparkle', 20)}</span>`, 'A5 · Mixed dorm A', 'Checked out 10:40 · Ravi', `<span class="md-btn sm">Start</span>`)}
          ${row(`<span class="md-ib">${ic('sparkle', 20)}</span>`, 'B4 · Female dorm B', 'Checked out 11:05 · Meena', `<span class="md-btn sm">Done</span>`)}
          ${row(`<span class="md-ib">${ic('sparkle', 20)}</span>`, 'C2 · Mixed dorm C', 'Checked out 09:15', `<span class="md-btn sm">Start</span>`)}
          ${row(`<span class="md-ib g">${ic('check', 20)}</span>`, 'P2 · Private room', 'Ready for 6 PM arrival', pill('Ready'))}
          ${row(`<span class="md-ib">${ic('tool', 20)}</span>`, 'P3 · Private room', 'AC repair until Sat', pill('Blocked', 'muted'))}</div>`
    },
    formc: {
      title: 'Form C', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Form C', 'Foreign guests · due within 24 h')}
        <div class="md-sec"><div class="md-ai"><span class="md-ai-i">${ic('doc', 18)}</span><div><p style="margin:0"><b>2 forms due today.</b> Drafts are created from the ID scan; review and mark them filed.</p></div></div></div>
        ${chips(['Due <em>2</em>', 'Filed', 'All'])}
        <div class="md-group md-card">
          ${row(av('ER', 150), 'Elena Rossi', 'Italy · Passport · arrived 15 Oct', pill('Due today', 'bad'), 'detail')}
          ${row(av('KM', 210), 'Kenji Mori', 'Japan · Passport · arrives 6 PM', pill('Due 16 Oct', 'warn'), 'detail')}
          ${row(av('SL', 270), 'Sofia Lind', 'Sweden · Passport · 12 Oct', pill('Filed'), 'detail')}
          ${row(av('NT', 0), 'Noah Turner', 'UK · Passport · 13 Oct', pill('Filed'), 'detail')}</div>`,
      bar: `<button class="md-btn block">${ic('check', 20)}Mark selected as filed</button>`
    },
    groups: {
      title: 'Groups', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Groups', 'Multi-room and multi-guest stays')}
        <div class="md-group md-card">
          ${row(`<span class="md-ib">${ic('people', 20)}</span>`, 'Bengaluru Trekkers', '4 rooms · 12 guests · 17–20 Oct', `<b>₹38,400</b>${pill('₹12,000 due', 'warn')}`, 'detail')}
          ${row(`<span class="md-ib">${ic('people', 20)}</span>`, 'Infosys offsite', '6 rooms · 14 guests · 24–26 Oct', `<b>₹52,000</b>${pill('Paid')}`, 'detail')}
          ${row(`<span class="md-ib">${ic('people', 20)}</span>`, 'Wedding party · Mehta', '5 rooms · 10 guests · 1–3 Nov', `<b>₹44,500</b>${pill('Advance paid', 'info')}`, 'detail')}</div>`,
      bar: `<button class="md-btn block">${ic('plus', 20)}New group booking</button>`
    },
    guests: {
      title: 'Guests', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Guests', '1,204 guests · 188 repeat')}
        <div class="md-search">${ic('search', 20)}<span>Search name, phone or email</span></div>
        ${chips(['All', 'Repeat', 'Foreign', 'Blocked'])}
        <div class="md-group md-card">
          ${row(av('ER', 150), 'Elena Rossi', 'Italy · 3 stays · ₹7,200 spent', ic('chev', 18), 'guestprofile')}
          ${row(av('AM', 90), 'Arjun Mehta', 'Mumbai · 5 stays · ₹11,400 spent', ic('chev', 18), 'guestprofile')}
          ${row(av('KM', 210), 'Kenji Mori', 'Japan · 1 stay', ic('chev', 18), 'guestprofile')}
          ${row(av('PN', 330), 'Priya Nair', 'Kochi · 2 stays', ic('chev', 18), 'guestprofile')}
          ${row(av('VR', 190), 'Vikram Rao', 'Hyderabad · 4 stays', ic('chev', 18), 'guestprofile')}</div>`
    },
    guestprofile: {
      title: 'Guest', push: true, back: 'guests', tab: 'more',
      right: `<button class="md-icbtn" aria-label="Call guest">${ic('phone', 20)}</button><button class="md-icbtn" aria-label="WhatsApp">${ic('chat', 20)}</button>`,
      body: () => `<div class="md-sec" style="display:flex;gap:var(--s3);align-items:center;margin-top:var(--s2)"><span class="nv-avbtn">${av('ER', 150, 'lg')}<i>${ic('plus', 14)}</i></span><div><h2 style="font-family:var(--font-head);font-size:var(--fs-h2);font-weight:var(--fw-heading)">Elena Rossi</h2><div class="md-muted">Italy · +39 347 •••• 12</div><div style="margin-top:6px;display:flex;gap:6px">${pill('Repeat guest', 'info')}</div></div></div>
        <div class="md-sec"><div class="md-card">${kv('Stays', '3')}${kv('Nights', '9')}${kv('Total spent', '₹7,200')}${kv('Last stay', '15 Oct 2025')}${kv('ID', 'Passport on file')}</div></div>
        <div class="md-sec">${secH('Stay history')}<div class="md-group md-card">
          ${row(`<span class="md-ib">${ic('bed', 20)}</span>`, 'NS-1042 · Lower B1', '15–18 Oct 2025', '<b>₹2,400</b>', 'detail')}
          ${row(`<span class="md-ib">${ic('bed', 20)}</span>`, 'NS-0871 · Lower B2', '2–5 Mar 2025', '<b>₹2,100</b>', 'detail')}</div></div>`,
      bar: `<button class="md-btn block" data-go="newbooking">${ic('plus', 20)}New booking</button>`
    },
    events: {
      title: 'Events &amp; activities', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Events &amp; activities', 'Sell experiences to guests')}
        ${seg('ev', ['Upcoming', 'Activities'])}
        ${panel('ev', 0, `<div class="md-group md-card">
          ${row(`<span class="md-ib">${ic('star', 20)}</span>`, 'Rooftop open mic', 'Fri 17 Oct · 8 PM · 24 going', '<b>₹300</b>')}
          ${row(`<span class="md-ib">${ic('star', 20)}</span>`, 'Sunday brunch &amp; walk', 'Sun 19 Oct · 10 AM · 11 going', '<b>₹450</b>')}</div>`)}
        ${panel('ev', 1, `<div class="md-group md-card">
          ${row(`<span class="md-ib">${ic('pin', 20)}</span>`, 'Nandi Hills sunrise', '6 h · 8 slots left', '<b>₹1,200</b>')}
          ${row(`<span class="md-ib">${ic('pin', 20)}</span>`, 'Heritage food walk', '3 h · 5 slots left', '<b>₹800</b>')}</div>`)}`,
      bar: `<button class="md-btn block">${ic('plus', 20)}Add event</button>`
    },
    dayvisits: {
      title: 'Day visitors', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Day visitors', 'Thu 15 Oct')}
        <div class="md-sec"><div class="md-bento">
          <div class="md-tile">${ic('user')}<span><span class="md-tile-n">18</span><br><span class="md-tile-l">People · 7 visits</span></span></div>
          <div class="md-tile">${ic('wallet')}<span><span class="md-tile-n">₹6.4k</span><br><span class="md-tile-l">Collected</span></span></div></div></div>
        <div class="md-group md-card">
          ${row(av('RK', 20), 'Rahul K. · 4 people', 'Lunch + pool · 12:30 PM', pill('Arrived'))}
          ${row(av('DS', 300), 'Divya S. · 2 people', 'Day pass · 2:00 PM', pill('Expected', 'info'))}
          ${row(av('TG', 140), 'Team Gaia · 8 people', 'Workshop + lunch · 1:00 PM', pill('₹2,000 due', 'warn'))}</div>`,
      bar: `<button class="md-btn block">${ic('plus', 20)}Add visit</button>`
    },
    reports: {
      title: 'Reports', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Reports', 'October 2025')}
        ${chips(['This month', 'Last month', '90 days', 'Year'])}
        <div class="md-sec"><div class="md-hero"><div><div class="md-hero-k">Revenue</div><div class="md-hero-n">₹3.82L</div><div class="md-hero-s">▲ 12% vs September · 78% occupancy</div></div>${ring(78)}</div></div>
        <div class="md-sec"><div class="md-card">${kv('Room revenue', '₹3.41L')}${kv('Extras &amp; food', '₹41,000')}${kv('Expenses', '₹1.12L')}${kv('Profit', '₹2.70L', 'total')}</div></div>
        <div class="md-sec">${secH('Revenue by source')}<div class="md-card">
          ${kv('Direct', '₹1.62L')}<div class="md-progress"><i style="width:42%"></i></div>${kv('Booking.com', '₹1.05L')}<div class="md-progress"><i style="width:28%"></i></div>${kv('Hostelworld', '₹0.88L')}<div class="md-progress"><i style="width:23%"></i></div></div></div>`
    },
    investment: {
      title: 'My business', push: true, back: 'more', tab: 'more',
      right: `<button class="md-icbtn" aria-label="Add investment">${ic('plus')}</button>`,
      body: () => `${LT('My business', 'Only you (owner) can see this page')}
        ${seg('inv', ['Payback', 'Loans & lease', 'Documents'])}
        ${panel('inv', 0, `<div class="md-sec"><div class="md-hero nv-invest-hero"><div><div class="md-hero-k">Money back from profit</div><div class="md-hero-n">₹1,73,755</div><div class="md-hero-s">of ₹5,21,000 invested</div></div>${ring(33)}</div></div>
          <div class="md-sec"><div class="nv-invest-road"><i style="width:33%"></i>${[10,25,50,75,100].map((v) => `<span style="left:${v}%"><b>${v === 100 ? 'Break-even' : v + '%'}</b></span>`).join('')}</div></div>
          <div class="md-sec"><div class="md-bento">
            <div class="md-tile">${ic('calendar')}<span><span class="md-tile-n">Mar 2028</span><br><span class="md-tile-l">Break-even</span></span></div>
            <div class="md-tile">${ic('target')}<span><span class="md-tile-n">₹3,47,245</span><br><span class="md-tile-l">Still to recover</span></span></div></div></div>
          <div class="md-sec"><div class="md-bento">
            <div class="md-tile">${ic('trend')}<span><span class="md-tile-n">₹23,450</span><br><span class="md-tile-l">Avg profit / month</span></span></div>
            <div class="md-tile">${ic('clock')}<span><span class="md-tile-n">15</span><br><span class="md-tile-l">Months to break-even</span></span></div></div></div>
          <div class="md-sec">${secH('Milestones')}<div class="md-card nv-invest-milestones">
            ${['First booking','First month in profit','10% paid back','25% paid back','Half way: 50% paid back'].map((t, i) => `<div class="nv-invest-milestone ${i < 3 ? 'done' : i === 3 ? 'next' : ''}"><i>${ic(i < 3 ? 'check' : i === 3 ? 'star' : 'lock', 14)}</i><div><b>${t}</b><span>${i < 3 ? 'Achieved' : i === 3 ? 'Next milestone' : 'Locked'}</span></div></div>`).join('')}</div></div>
          <div class="md-sec">${secH('Profit each month')}<div class="md-card"><div class="nv-invest-chart">${[42,55,48,68,62,76,71,84,79,92,88,96].map((v, i) => `<div><i style="height:${v}%"></i><span>${['J','F','M','A','M','J','J','A','S','O','N','D'][i]}</span></div>`).join('')}</div></div></div>
          <div class="md-sec">${secH('What you invested')}<div class="md-group md-card">
            ${row(`<span class="md-ib">${ic('receipt', 20)}</span>`, 'Interiors & furniture', '10 Feb 2025', '<b>₹6.5L</b>')}
            ${row(`<span class="md-ib">${ic('receipt', 20)}</span>`, 'Rental deposit', '2 Feb 2025', '<b>₹3L</b>')}
            ${row(`<span class="md-ib">${ic('receipt', 20)}</span>`, 'Beds & lockers', '20 Feb 2025', '<b>₹2.4L</b>')}</div></div>`)}
        ${panel('inv', 1, `<div class="md-sec"><div class="md-card">${kv('Loan', 'Not answered')}${kv('Partners', 'Not answered')}${kv('Rented / leased', 'Yes')}</div></div>
          <div class="md-sec">${secH('Lease')}<div class="md-card">${kv('Ends', '31 Mar 2028')}${kv('Monthly rent', '₹82,000')}${kv('Verdict', 'At risk', 'total')}</div></div>`)}
        ${panel('inv', 2, `<div class="md-sec">${secH('Legal documents')}<div class="md-group md-card">
          ${row(`<span class="md-ib">${ic('doc', 20)}</span>`, 'Fire NOC', 'Expires 16 Jan 2027', pill('Due soon', 'warn'))}
          ${row(`<span class="md-ib">${ic('doc', 20)}</span>`, 'Trade licence', 'Expires 29 Jan 2027', pill('Due soon', 'warn'))}
          ${row(`<span class="md-ib">${ic('doc', 20)}</span>`, 'Property insurance', 'Expires 23 Mar 2027', pill('Valid', 'ok'))}</div></div>`)}`
    },
    health: {
      title: 'Business health', push: true, back: 'more', tab: 'more',
      right: `<button class="md-icbtn" aria-label="Download summary">${ic('doc', 20)}</button>`,
      body: () => `${LT('Business health', 'Social Backpackers · last 30 days')}
        <div class="md-sec"><div class="md-hero nv-health-hero"><div><div class="md-hero-k">Business health</div><div class="md-hero-n">78</div><div class="md-hero-s">Healthy · ▲ 4 vs last week</div></div>${ring(78)}</div></div>
        <div class="md-sec"><div class="md-bento">
          <div class="md-tile">${ic('check')}<span><span class="md-tile-n">4</span><br><span class="md-tile-l">Good</span></span></div>
          <div class="md-tile warn">${ic('pulse')}<span><span class="md-tile-n">3</span><br><span class="md-tile-l">Need attention</span></span></div></div></div>
        <div class="md-sec">${secH('Top things to do')}<div class="md-card nv-health-actions">
          <div class="nv-health-action bad"><b>1</b><div><span>Unpaid dues</span><p>Send WhatsApp payment reminders today and take advance payments at booking.</p><button class="md-link" data-go="payments">See payments →</button></div></div>
          <div class="nv-health-action warn"><b>2</b><div><span>Cancellations & repeat guests</span><p>Many cancellations: take a small advance and confirm 24 hours before arrival.</p><button class="md-link" data-go="guests">See guests →</button></div></div>
          <div class="nv-health-action warn"><b>3</b><div><span>Profit</span><p>Add rent, salaries and bills in Expenses & profit — without them profit can’t be measured.</p><button class="md-link" data-go="expenses">Expenses & profit →</button></div></div>
        </div></div>
        <div class="md-sec">${secH('Needs attention')}<div class="nv-health-grid">
          <div class="md-card nv-health-area warn"><div class="nv-health-head"><b>Pricing</b>${pill('Watch', 'warn')}</div><strong>₹1,240 / night</strong><p>Money received per available unit-night · 4 full nights</p><small>Raise prices on full weekends and holidays.</small><details><summary>How it’s worked out</summary><p>Money received in the last 30 days ÷ nights available.</p></details></div>
          <div class="md-card nv-health-area bad"><div class="nv-health-head"><b>Unpaid dues</b>${pill('Act now', 'bad')}</div><strong>₹7,200</strong><p>₹1,400 overdue more than 7 days · 3 guests owe money</p><button class="md-link" data-go="payments">See payments →</button></div>
          <div class="md-card nv-health-area warn"><div class="nv-health-head"><b>Cancellations & repeat guests</b>${pill('Watch', 'warn')}</div><strong>18% cancelled / no-show</strong><p>6 of 34 bookings · 28% repeat guests</p></div>
        </div></div>
        <div class="md-sec">${secH('Doing well')}<div class="nv-health-grid">
          <div class="md-card nv-health-area ok"><div class="nv-health-head"><b>Occupancy</b>${pill('Good', 'ok')}</div><strong>78%</strong><p>Last 30 days · previous 30 days 70%</p></div>
          <div class="md-card nv-health-area ok"><div class="nv-health-head"><b>Direct vs OTA</b>${pill('Good', 'ok')}</div><strong>52% direct</strong><p>48% OTA · 90-day booking mix</p></div>
        </div></div>
        <div class="md-sec">${secH('Score every week')}<div class="md-card"><div class="nv-health-trend">${[68,72,70,75,74,78].map((v) => `<div><i style="height:${v}%"></i><span>${v}</span></div>`).join('')}</div></div></div>
        <p class="md-muted" style="padding:0 var(--s4) var(--s4)">The score compares your property with its own past — not with other businesses.</p>`
    },
    expenses: {
      title: 'Expenses', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Expenses', 'October · ₹1.12L')}
        ${chips(['All', 'Salaries', 'Utilities', 'Supplies', 'Repairs'])}
        <div class="md-group md-card">
          ${row(`<span class="md-ib">${ic('receipt', 20)}</span>`, 'Housekeeping supplies', 'Supplies · 14 Oct', '<b>₹3,200</b>')}
          ${row(`<span class="md-ib">${ic('receipt', 20)}</span>`, 'Electricity bill', 'Utilities · 12 Oct', '<b>₹18,450</b>')}
          ${row(`<span class="md-ib">${ic('receipt', 20)}</span>`, 'Staff salaries', 'Salaries · 1 Oct', '<b>₹64,000</b>')}
          ${row(`<span class="md-ib">${ic('tool', 20)}</span>`, 'AC repair · P3', 'Repairs · 9 Oct', '<b>₹4,800</b>')}</div>`,
      bar: `<button class="md-btn block" data-sheet="expense">${ic('plus', 20)}Add expense</button>`
    },
    pgrent: {
      title: 'PG rent', push: true, back: 'more', tab: 'more',
      body: () => `${LT('PG rent', 'Namma Nest PG · October')}
        <div class="md-sec"><div class="md-bento">
          <div class="md-tile">${ic('wallet')}<span><span class="md-tile-n">₹2.4L</span><br><span class="md-tile-l">Collected</span></span></div>
          <div class="md-tile warn">${ic('receipt')}<span><span class="md-tile-n">₹38k</span><br><span class="md-tile-l">Due · 4 tenants</span></span></div></div></div>
        ${chips(['All', 'Due', 'Paid'])}
        <div class="md-group md-card">
          ${row(av('NR', 60), 'Nisha R. · Room 101', 'Due 5 Oct · ₹9,500', `<span class="md-btn sm" data-sheet="pay">Record</span>`)}
          ${row(av('KS', 200), 'Karthik S. · Room 104', 'Due 5 Oct · ₹8,500', `<span class="md-btn sm" data-sheet="pay">Record</span>`)}
          ${row(av('MP', 120), 'Meera P. · Room 202', 'Paid 3 Oct', pill('Paid'))}
          ${row(av('AB', 280), 'Aman B. · Room 205', 'Paid 4 Oct', pill('Paid'))}</div>`
    },
    channels: {
      title: 'Channel manager', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Channel manager', 'Rates and availability sync')}
        <div class="md-group md-card">
          ${row(`<span class="md-ib g">${ic('globe', 20)}</span>`, 'Booking.com', 'Synced 2 min ago', pill('Live'))}
          ${row(`<span class="md-ib g">${ic('globe', 20)}</span>`, 'Hostelworld', 'Synced 2 min ago', pill('Live'))}
          ${row(`<span class="md-ib">${ic('globe', 20)}</span>`, 'Airbnb', 'Last sync failed 1 h ago', pill('Retry', 'bad'))}
          ${row(`<span class="md-ib">${ic('globe', 20)}</span>`, 'MakeMyTrip', 'Not connected', pill('Connect', 'muted'))}</div>
        <p class="md-muted" style="padding:var(--s3) var(--s4)">Every booking you take here updates all channels automatically.</p>`,
      bar: `<button class="md-btn block">${ic('link', 20)}Sync now</button>`
    },
    listing: {
      title: 'Listing', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Listing', 'Your page on TheNammaBookings')}
        <div class="md-sec"><div class="md-hero" style="grid-template-columns:1fr"><div><div class="md-hero-k">Verification required</div><div class="md-hero-n" style="font-size:var(--fs-h2)">Social Backpackers</div><div class="md-hero-s">Page address appears after admin verification.</div></div></div></div>
        <div class="md-sec"><div class="md-card">${kv('Property name', 'Social Backpackers')}${kv('Address', 'Koramangala, Bengaluru')}${kv('Photos', '12')}${kv('Profile complete', '86%')}<div class="md-progress"><i style="width:86%"></i></div></div></div>
        <div class="md-sec"><div class="md-ai"><span class="md-ai-i">${ic('shield', 18)}</span><div><p style="margin:0"><b>Admin verification:</b> upload the rental agreement and property photos. The page address is shared only after approval.</p></div></div></div>`,
      bar: `<button class="md-btn block" data-sheet="listingedit">Verify &amp; publish</button>`
    },
    whatsapp: {
      title: 'WhatsApp', push: true, back: 'more', tab: 'more',
      body: () => `${LT('WhatsApp', 'Message templates for guests')}
        <div class="md-group md-card">
          ${row(`<span class="md-ib g">${ic('chat', 20)}</span>`, 'Booking confirmation', 'Sent on every new booking', pill('On'))}
          ${row(`<span class="md-ib g">${ic('chat', 20)}</span>`, 'Payment link (UPI)', 'Sent when balance is due', pill('On'))}
          ${row(`<span class="md-ib">${ic('chat', 20)}</span>`, 'Check-in reminder', '1 day before arrival', 'Off')}
          ${row(`<span class="md-ib">${ic('chat', 20)}</span>`, 'Review request', 'After check-out', 'Off')}</div>`
    },
    roomsetup: {
      title: 'Rooms &amp; beds', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Rooms &amp; beds', '3 room types · 50 beds')}
        <div class="md-group md-card">
          ${row(`<span class="md-ib">${ic('bed', 20)}</span>`, 'Mixed dorm A', '6 beds · ₹650 / bed', ic('chev', 18))}
          ${row(`<span class="md-ib">${ic('bed', 20)}</span>`, 'Female dorm B', '4 beds · ₹700 / bed', ic('chev', 18))}
          ${row(`<span class="md-ib">${ic('bed', 20)}</span>`, 'Private rooms', '4 rooms · ₹2,100 / night', ic('chev', 18))}</div>`,
      bar: `<button class="md-btn block">${ic('plus', 20)}Add room</button>`
    },
    branches: {
      title: 'Branches', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Branches', '2 properties · today')}
        <div class="md-group md-card">
          ${row(`<span class="md-ib g">${ic('building', 20)}</span>`, 'Social Backpackers', '41/50 beds · 6 arriving · ₹38.4k today', ic('chev', 18), 'home')}
          ${row(`<span class="md-ib">${ic('pg', 20)}</span>`, 'Namma Nest PG', '29/32 beds · ₹2.4L this month', ic('chev', 18), 'home')}</div>
        <div class="md-sec"><div class="md-card">${kv('Combined revenue (month)', '₹6.2L')}${kv('Combined expenses', '₹2.1L')}${kv('Profit', '₹4.1L', 'total')}</div></div>`
    },
    team: {
      title: 'Team', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Team', 'Who can access this property')}
        <div class="md-group md-card">
          ${row(av('AK', 160), 'Anil Kumar', 'anil@example.com', pill('Owner', 'info'))}
          ${row(av('RS', 40), 'Ravi S.', 'Front desk', pill('Staff', 'muted'))}
          ${row(av('MP', 300), 'Meena P.', 'Housekeeping', pill('Staff', 'muted'))}</div>`,
      bar: `<button class="md-btn block" data-sheet="member">${ic('plus', 20)}Add member</button>`
    },
    settings: {
      title: 'Settings', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Settings', 'Property details')}
        <div class="md-sec"><div class="md-card">${field('Property name', 'Social Backpackers')}${field('Phone', '+91 98765 43210')}${field('Email', 'hello@socialbackpackers.in')}${field('Address', '12, 4th Block, Koramangala')}${field('City', 'Bengaluru')}${field('UPI ID', 'socialbp@upi')}</div></div>
        <div class="md-group md-card">${row(`<span class="md-ib">${ic('lock', 20)}</span>`, 'ID retention', 'Delete ID photos after 90 days', ic('chev', 18))}</div>`,
      bar: `<button class="md-btn block">Save changes</button>`
    },
    notifications: {
      title: 'Notifications', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Notifications', '3 new')}
        <div class="md-group md-card">
          ${row(`<span class="md-ib">${ic('doc', 20)}</span>`, 'Form C due', 'Elena Rossi · due today', '2 h', 'formc')}
          ${row(`<span class="md-ib">${ic('wallet', 20)}</span>`, 'Payment received', 'Kenji Mori paid ₹1,200 via UPI', '3 h', 'payments')}
          ${row(`<span class="md-ib">${ic('list', 20)}</span>`, 'New booking', 'NS-1049 · Tom O’Neill · Airbnb', '5 h', 'bookings')}</div>`
    },
    help: {
      title: 'Help', push: true, back: 'more', tab: 'more',
      body: () => `${LT(`Help &amp; Ask ${previewEscape(previewAssistantName())}`, 'We reply in minutes')}
        <div class="md-group md-card">
          ${row(`<span class="md-ib g">${ic('chat', 20)}</span>`, 'WhatsApp support', '+91 80985 66636', ic('chev', 18))}
          ${row(`<span class="md-ib">${ic('phone', 20)}</span>`, 'Call us', '+91 80985 66636', ic('chev', 18))}
          ${row(`<span class="md-ib">${ic('inbox', 20)}</span>`, 'Email', 'thenammastay@gmail.com', ic('chev', 18))}
          ${row(`<span class="md-ib">${ic('sparkle', 20)}</span>`, `Ask ${previewEscape(previewAssistantName())}`, 'Guides and quick answers', ic('chev', 18)).replace('<button class="md-row"', '<button class="md-row" data-sheet="assistant"')}</div>`
    },
    appearance: {
      title: 'Appearance', push: true, back: 'more', tab: 'more',
      body: () => `${LT('Appearance', 'App only · the website stays light')}
        <div class="md-sec"><div class="md-card">
          <button class="md-pay on" data-pay><span class="md-ib">${ic('sparkle', 20)}</span><span><b>Light</b><br><span class="md-muted">Default look</span></span><i class="md-radio"></i></button>
          <button class="md-pay" data-pay><span class="md-ib">${ic('orbit', 20)}</span><span><b>Dark</b><br><span class="md-muted">Easier at night</span></span><i class="md-radio"></i></button></div></div>
        <div class="md-group md-card">${row(`<span class="md-ib">${ic('globe', 20)}</span>`, 'Language &amp; currency', 'Follows your location', ic('chev', 18))}</div>`
    },
    newbooking: {
      title: 'New booking', push: true, back: 'bookings', tab: 'bookings',
      body: () => `<div class="md-sec" style="margin-top:var(--s2)"><div class="md-steps"><div class="md-step now"><i>1</i>Dates</div><div class="md-step"><i>2</i>Bed</div><div class="md-step"><i>3</i>Guest</div></div></div>
        <div class="md-sec"><div class="md-card">${field('Check-in', 'Thu 15 Oct')}${field('Check-out', 'Sun 18 Oct')}${field('Guests', '2')}</div></div>
        <div class="md-sec">${secH('Available beds')}<div class="md-beds">${['A4', 'B2', 'C3', 'P4'].map((b) => `<button class="md-bedt st-free"><span>${b}</span><small>free</small></button>`).join('')}</div></div>
        <div class="md-sec"><div class="md-card">${field('Guest name')}${field('Phone')}${kv('Total', '₹1,950', 'total')}</div></div>`,
      bar: `<button class="md-btn ghost" data-go="checkin">Walk-in</button><button class="md-btn" data-go="detail">Create booking</button>`
    }

  },
  sheets: {
    assistant: () => `<h3>Ask ${previewEscape(previewAssistantName())}</h3>
      <p class="md-muted">Interactive preview with sample information. The app uses your property’s live data.</p>
      <div class="md-card md-assistant-preview"><b>${previewEscape(previewAssistantName())}</b><p>Hi! I can help with occupancy, arrivals, payments and more.</p>
      <button class="md-btn sm ghost" data-preview-question>Show today’s snapshot</button><p data-preview-answer hidden>Sample: 41 of 50 beds occupied, with 6 arrivals today.</p></div>
      <form class="nv-form md-assistant-settings" data-preview-name-form>
        <label class="nv-f"><span>Assistant name for this property</span><input class="nv-in" name="assistantName" maxlength="40" required></label>
        <span class="md-muted">Preview only. In the app, property owners can save this name for the whole property.</span>
        <button class="md-btn" type="submit">Save name</button><span class="md-muted" role="status" data-preview-status></span>
      </form>`,
    quick: () => `<h3>Quick actions</h3><div class="md-qa">
      <button data-go="newbooking"><i>${ic('plus', 24)}</i>New booking</button>
      <button data-go="checkin"><i>${ic('checkin', 24)}</i>Walk-in</button>
      <button data-sheet="pay"><i>${ic('wallet', 24)}</i>Take payment</button>
      <button data-go="checkin"><i>${ic('scan', 24)}</i>Scan ID</button>
      <button data-sheet="expense"><i>${ic('receipt', 24)}</i>Add expense</button>
      <button data-sheet="block"><i>${ic('block', 24)}</i>Block dates</button></div>`,
    pay: () => `<h3>Take payment · NS-1042</h3>
      <div class="md-card" style="text-align:center;margin-bottom:var(--s3)"><div class="md-muted">Balance due</div><div style="font-family:var(--font-head);font-size:var(--fs-h1);font-weight:var(--fw-heading)">₹1,200</div></div>
      <button class="md-pay on" data-pay><span class="md-ib g">${ic('upi', 20)}</span><span><b>UPI link on WhatsApp</b><br><span class="md-muted">Guest pays in 1 tap; UTR saved</span></span><i class="md-radio"></i></button>
      <button class="md-pay" data-pay><span class="md-ib">${ic('cash', 20)}</span><span><b>Cash</b><br><span class="md-muted">Record now</span></span><i class="md-radio"></i></button>
      <button class="md-pay" data-pay><span class="md-ib">${ic('card', 20)}</span><span><b>Card</b><br><span class="md-muted">On your POS machine</span></span><i class="md-radio"></i></button>
      <button class="md-btn block" data-close style="margin-top:var(--s2)">Send ₹1,200 link</button>`,
    expense: () => `<h3>Add expense</h3><div class="md-card">${field('Category', 'Supplies')}${field('Amount', '₹3,200')}${field('Date', 'Thu 15 Oct')}${field('Note')}</div><button class="md-btn block" data-close style="margin-top:var(--s3)">Save expense</button>`,
    block: () => `<h3>Block dates</h3><div class="md-card">${field('Bed or room', 'P3 · Private room')}${field('From', 'Thu 15 Oct')}${field('To', 'Sat 18 Oct')}${field('Reason', 'AC repair')}</div><button class="md-btn block" data-close style="margin-top:var(--s3)">Block dates</button>`,
    member: () => `<h3>Add team member</h3><div class="md-card">${field('Email')}${field('Name')}${field('Role', 'Staff')}</div><button class="md-btn block" data-close style="margin-top:var(--s3)">Send invite</button>`,
    property: () => `<h3>Switch property</h3><div class="md-card">
      ${row(`<span class="md-ib g">${ic('building', 20)}</span>`, 'Social Backpackers', 'Hostel · Bengaluru · 50 beds', ic('check', 20))}
      ${row(`<span class="md-ib">${ic('pg', 20)}</span>`, 'Namma Nest PG', 'PG · Koramangala · 32 beds', '')}
      ${row(`<span class="md-ib">${ic('plus', 20)}</span>`, 'Add a property', '', '')}</div>`,
    listingedit: () => `<h3>Verify &amp; publish</h3><div class="nv-form nv-listing-form">
      <div class="md-card">${field('Property name', 'Social Backpackers')}${field('Address', 'Koramangala, Bengaluru')}</div>
      <label class="nv-f"><span>Rental agreement</span><input class="nv-in" type="file" accept="application/pdf,image/jpeg,image/png,image/webp"><small class="md-muted">Upload the rental agreement or lease deed.</small></label>
      <label class="nv-f"><span>Property photos</span><input class="nv-in" type="file" accept="image/jpeg,image/png,image/webp" multiple><small class="md-muted">Upload at least 3 real property photos.</small></label>
      ${field('Headline', 'A cosy backpacker stay in Bengaluru')}${field('About', 'Quiet rooms, shared spaces and a friendly community.')}${field('WhatsApp number', '+91 98765 43210')}
      <div class="nv-banner k-cancel">Upload your agreement and photos for admin verification.</div>
      <span class="md-muted">The page address is shared only after admin verification.</span>
      <button class="md-btn block" data-close>Upload to verify</button>
      <button class="md-btn ghost block" disabled>Post live</button></div>`
  },
  flow: [
    { screen: 'home', cap: 'Today', desc: 'Front desk at a glance: occupancy hero (1.618 : 1), a bento of tappable counts, a Purni nudge and today’s arrivals.' },
    { screen: 'home', sheet: 'quick', cap: 'Quick actions', desc: 'The centre “+” opens a sheet within thumb reach: every create action in one place.' },
    { screen: 'bookings', cap: 'Bookings', desc: 'Search with voice, smart filter chips with counts, sticky date headers and a List/Calendar switch.' },
    { screen: 'detail', cap: 'Booking', desc: 'Focus mode with the tab bar hidden. A progress timeline, the payment balance, and Check in sitting in the thumb zone.' },
    { screen: 'checkin', cap: 'Check-in', desc: '3 steps. The ID scan fills in the form and starts the Form C draft for foreign guests.' },
    { screen: 'rooms', cap: 'Rooms', desc: 'A colour-plus-text bed board by floor, with a housekeeping list one tap away.' },
    { screen: 'more', cap: 'More', desc: 'Every other desktop page, grouped by job and searchable. Language and currency follow the visitor’s location.' },
    { screen: 'calendar', cap: 'Calendar', desc: 'Whole-property timeline with bars per bed.' },
    { screen: 'payments', cap: 'Payments', desc: 'Collected vs outstanding, filtered by method.' },
    { screen: 'housekeeping', cap: 'Housekeeping', desc: 'Dirty, cleaning and ready beds with one-tap status.' },
    { screen: 'formc', cap: 'Form C', desc: 'Foreign-guest filings due within 24 h.' },
    { screen: 'groups', cap: 'Groups', desc: 'Multi-room stays with balances.' },
    { screen: 'guests', cap: 'Guests', desc: 'Searchable guest book.' },
    { screen: 'guestprofile', cap: 'Guest profile', desc: 'Stay history and lifetime spend.' },
    { screen: 'events', cap: 'Events &amp; activities', desc: 'Events and bookable activities.' },
    { screen: 'dayvisits', cap: 'Day visitors', desc: 'Walk-in day passes and lunches.' },
    { screen: 'reports', cap: 'Reports', desc: 'Revenue, expenses and profit with source split.' },
    { screen: 'investment', cap: 'My business', desc: 'Payback, milestones, investments, loans, lease and legal documents.' },
    { screen: 'health', cap: 'Business health', desc: 'Health score, top actions, area-by-area status and weekly trend.' },
    { screen: 'expenses', cap: 'Expenses', desc: 'Categorised spend with a quick add sheet.' },
    { screen: 'pgrent', cap: 'PG rent', desc: 'Tenant rent due and paid.' },
    { screen: 'channels', cap: 'Channel manager', desc: 'OTA sync status.' },
    { screen: 'listing', cap: 'Listing', desc: 'Marketplace listing health.' },
    { screen: 'whatsapp', cap: 'WhatsApp', desc: 'Guest message templates.' },
    { screen: 'roomsetup', cap: 'Rooms &amp; beds', desc: 'Room types and rates.' },
    { screen: 'branches', cap: 'Branches', desc: 'All properties at a glance.' },
    { screen: 'team', cap: 'Team', desc: 'Members and roles.' },
    { screen: 'settings', cap: 'Settings', desc: 'Property details.' },
    { screen: 'notifications', cap: 'Notifications', desc: 'Alerts that deep-link to the right page.' },
    { screen: 'help', cap: 'Help', desc: 'WhatsApp, call, email and Purni.' },
    { screen: 'appearance', cap: 'Appearance', desc: 'Light or dark (app only).' },
    { screen: 'newbooking', cap: 'New booking', desc: 'Dates, bed, guest in three steps.' },
    { screen: 'more', sheet: 'expense', cap: 'Add expense', desc: 'Quick add from the + sheet.' },
    { screen: 'more', sheet: 'block', cap: 'Block dates', desc: 'Take a bed out of sale.' },
    { screen: 'team', sheet: 'member', cap: 'Add member', desc: 'Invite staff by email.' }
  ],
  map: [
    ['home', 'Home', ['Dashboard <code>dashboard</code>', 'Arrivals / departures', 'Purni hints', 'Property switcher <code>branches</code>']],
    ['list', 'Bookings', ['List <code>bookings</code>', 'Calendar <code>calendar</code>', 'Booking <code>booking-detail</code>', 'Check-in <code>check-in</code>', 'Guest <code>guest-profile</code>']],
    ['plus', '+ Quick actions', ['New booking', 'Walk-in', 'Take payment <code>payments</code>', 'Scan ID', 'Add expense', 'Block dates']],
    ['bed', 'Rooms', ['Bed board <code>rooms</code>', 'Housekeeping <code>housekeeping</code>', 'PG tenants <code>tenants</code>']],
    ['grid', 'More', ['Form C <code>formc</code>, Groups, Events, Day visitors, Activities', 'Reports, Revenue, Expenses, Investment, PG rent', 'Channel manager, OTAs, Channex', 'Company, Team, Settings, Setup, Activity log']]
  ]
};
/* ===================== Guest marketplace ===================== */
const stay = (g, n, s, r, p, tag, go = 'property') => `<button class="md-stay" data-go="${go}">${photo(g, `${tag ? `<span class="md-photo-tag">${tag}</span>` : ''}<span class="md-photo-heart" aria-hidden="true" data-heart>${ic('heart', 20)}</span><span class="md-photo-dots"><i></i><i></i><i></i><i></i></span>`)}<span class="md-stay-t">${n}<span>${ic('star', 14, 'fill md-star')}${r}</span></span><span class="md-stay-s">${s}</span><span class="md-stay-p"><b>₹${p}</b> / night</span></button>`;
APPS.guest = {
  label: 'Guest marketplace',
  note: 'The guest site (stays, PGs, homestays) as an app. Explore is search-first with a floating search pill and category chips. The map rests at 38.2%, so the list and map share the screen. The property page leads with a 1.618 : 1 gallery, and booking takes 3 screens.',
  tabs: [['explore', 'Explore', 'search'], ['saved', 'Saved', 'heart'], ['trips', 'Trips', 'bag'], ['inbox', 'Inbox', 'chat'], ['profile', 'Profile', 'user']],
  screens: {
    explore: {
      title: 'Explore',
      left: `<button class="md-switch" aria-label="Change location"><i>${ic('pin', 16)}</i><span>Bengaluru</span>${ic('down', 16)}</button>`,
      right: `<button class="md-icbtn" aria-label="Notifications">${ic('bell')}<span class="md-dot"></span></button>`,
      body: () => `${LT('Where to next?', 'Hostels, PGs and homestays · verified by hosts')}
        <div class="md-search">${ic('search', 20)}<span><b>Anywhere · Any week</b>Add guests · women-only</span><button class="md-icbtn go" data-go="map" aria-label="Search">${ic('search', 18)}</button></div>
        ${chips([`${ic('bed', 16)}Hostels`, `${ic('pg', 16)}PGs`, `${ic('home', 16)}Homestays`, `${ic('shield', 16)}Women-only`, `${ic('wifi', 16)}Workation`])}
        <div class="md-sec" style="padding:0;margin-bottom:var(--s3)"><div style="padding:0 var(--s4)">${secH('Trending near you', 'See map', 'map')}</div>
          <div class="md-hscroll md-market-hscroll">${stay(G.sunset, 'Social Backpackers', 'Koramangala · 1.2 km', '4.8', '649', `${ic('orbit', 14)}360° tour`)}${stay(G.forest, 'Green Leaf Homestay', 'Coorg · weekend pick', '4.9', '1,850', 'Guest favourite')}${stay(G.dusk, 'Her Space PG', 'HSR Layout · women-only', '4.7', '9,500<small>/mo</small>', `${ic('shield', 14)}Women-only`)}</div></div>
        <div class="md-sec">${secH('Stay your way')}<div class="md-bento">
          <button class="md-type tall" style="--g:${G.sea}" data-go="map"><b>Hostels</b><span>Beds from ₹399</span></button>
          <button class="md-type" style="--g:${G.sand}" data-go="map"><b>PGs</b><span>Monthly · meals</span></button>
          <button class="md-type" style="--g:${G.dusk}" data-go="map"><b>Women-only</b><span>Verified floors</span></button></div></div>
        <div class="md-sec">${secH('Last-minute tonight')}<div class="md-card">
          ${row(`<span class="md-photo" style="--g:${G.city};width:55px;aspect-ratio:1;border-radius:var(--r1)"></span>`, 'Zostel Indiranagar', '2 beds left · 3.4 km', '<b>₹520</b>' + pill('−20%', 'bad'), 'property')}
          ${row(`<span class="md-photo" style="--g:${G.sea};width:55px;aspect-ratio:1;border-radius:var(--r1)"></span>`, 'Lakeside Bunks', '5 beds left · 6 km', '<b>₹450</b>', 'property')}</div></div>`
    },
    map: {
      title: 'Map', full: true, tab: 'explore',
      body: () => `<div class="md-map"></div>
        <div class="md-map-top"><div class="md-search" style="margin-bottom:var(--s2)"><button class="md-icbtn" data-go="explore" aria-label="Back">${ic('back', 18)}</button><span><b>Koramangala</b>15–17 Oct · 1 guest · Hostels</span><button class="md-icbtn" data-sheet="filters" aria-label="Filters">${ic('filter', 18)}</button></div>
          ${chips(['Price', 'Women-only', '4.5+ ★', 'Free cancel', '360° tour'], -1)}</div>
        <button class="md-pin" style="left:30%;top:34%">₹520</button><button class="md-pin on" style="left:58%;top:40%" data-go="property">₹649</button><button class="md-pin" style="left:76%;top:30%">₹899</button><button class="md-pin" style="left:22%;top:50%">₹450</button><button class="md-pin" style="left:64%;top:55%">₹1.2k</button><span class="md-pin me" style="left:46%;top:47%" aria-label="You are here"></span>
        <button class="md-float">${ic('list', 18)}List</button>
        <div class="md-mapsheet"><div class="md-grab"></div>${secH('42 stays in Koramangala', 'Sort')}
          <div class="md-hscroll">
            <button class="md-mini" data-go="property">${photo(G.sunset)}<span><b>Social Backpackers</b><br><span class="md-muted">${ic('star', 13, 'fill md-star')} 4.8 · 1.2 km</span><br><span class="md-muted">Women-only floor · 360°</span><br><b style="font-family:var(--font-head)">₹649</b> <span class="md-muted">/ night</span></span></button>
            <button class="md-mini" data-go="property">${photo(G.city)}<span><b>Zostel Indiranagar</b><br><span class="md-muted">${ic('star', 13, 'fill md-star')} 4.6 · 3.4 km</span><br><span class="md-muted">Café · co-working</span><br><b style="font-family:var(--font-head)">₹520</b> <span class="md-muted">/ night</span></span></button></div></div>`
    },
    property: {
      title: 'Social Backpackers', push: true, back: 'explore', clear: true, full: true, tab: 'explore',
      right: `<button class="md-icbtn" aria-label="Share">${ic('share', 20)}</button><button class="md-icbtn" aria-label="Save" data-heart>${ic('heart', 20)}</button>`,
      body: () => `${photo(G.sunset, `<span class="md-photo-tag" style="top:auto;bottom:var(--s4)">${ic('orbit', 14)}Look inside · 360°</span><span class="md-photo-dots"><i></i><i></i><i></i><i></i><i></i></span>`, 'hero')}
        <div class="md-sec" style="margin-top:var(--s4)"><h1 style="font-family:var(--font-head);font-size:var(--fs-h2);font-weight:var(--fw-heading)">Social Backpackers Hostel</h1>
          <div class="md-muted" style="margin:var(--s1) 0 var(--s3)">${ic('star', 14, 'fill md-star')} <b style="color:var(--m-text)">4.8</b> · 312 reviews · Koramangala, Bengaluru</div>
          <div class="md-tags"><span class="md-tag">${ic('shield', 16)}Women-only floor</span><span class="md-tag">${ic('wifi', 16)}Fast Wi-Fi</span><span class="md-tag">${ic('lock', 16)}Lockers</span><span class="md-tag">${ic('people', 16)}Community</span></div></div>
        ${seg('rt', ['Dorm beds', 'Private rooms'])}
        <div class="md-sec">${panel('rt', 0, `${secH('Pick your bed', 'Female dorm B')}
          <div class="md-bedpick">${[['B1', 'Lower', 1], ['B2', 'Upper'], ['B3', 'Lower'], ['B4', 'Upper', 1], ['B5', 'Lower', 1], ['B6', 'Upper'], ['B7', 'Lower'], ['B8', 'Upper', 1]].map(([b, t, x]) => `<button class="md-bed ${x ? 'taken' : ''} ${b === 'B3' ? 'sel' : ''}" data-bed="${b} · ${t}" ${x ? 'aria-disabled="true"' : ''}>${b}<small>${t}</small></button>`).join('')}</div>
          <p class="md-muted" style="margin:var(--s2) 0 0">Struck-through beds are taken for your dates.</p>`)}
          ${panel('rt', 1, `<div class="md-card">${row(photo(G.sand, '', '', 'width:55px;aspect-ratio:1;border-radius:var(--r1)'), 'Private double', 'Ensuite · AC · 2 guests', '<b>₹2,100</b>')}${row(photo(G.sea, '', '', 'width:55px;aspect-ratio:1;border-radius:var(--r1)'), 'Family room', '4 guests · balcony', '<b>₹3,400</b>')}</div>`)}</div>
        <div class="md-sec">${secH('What guests say', 'All 312')}<div class="md-card"><div style="display:flex;gap:var(--s3);align-items:center;margin-bottom:var(--s2)">${av('SL', 270)}<div><b>Sofia</b><div class="md-muted">Sweden · Oct 2026</div></div></div><p style="margin:0;font-size:var(--fs-small)">“Felt safe on the women-only floor, spotless bathrooms, and the rooftop community dinners were the best part of Bengaluru.”</p></div></div>`,
      bar: `<div class="md-price"><b>₹649 <span>/ night</span></b><span data-bedlabel>Bed B3 · Lower · free cancel</span></div><button class="md-btn" data-go="checkout">Reserve</button>`
    },
    checkout: {
      title: 'Confirm &amp; pay', push: true, back: 'property', tab: 'explore',
      body: () => `<div class="md-sec" style="margin-top:var(--s2)"><div class="md-card" style="display:flex;gap:var(--s3);align-items:center">${photo(G.sunset, '', '', 'width:89px;flex:none;border-radius:var(--r2)')}<div><b>Social Backpackers</b><div class="md-muted">Bed B3 · Lower · Female dorm</div><div class="md-muted">Thu 15 → Sat 17 Oct · 2 nights</div></div></div></div>
        <div class="md-sec">${secH('Price')}<div class="md-card">${kv('₹649 × 2 nights', '₹1,298')}${kv('Service fee', '₹0')}${kv('Total', '₹1,298', 'total')}</div></div>
        <div class="md-sec">${secH('Pay with')}
          <button class="md-pay on" data-pay><span class="md-ib g">${ic('upi', 20)}</span><span><b>UPI</b><br><span class="md-muted">GPay, PhonePe, Paytm</span></span><i class="md-radio"></i></button>
          <button class="md-pay" data-pay><span class="md-ib">${ic('card', 20)}</span><span><b>Card</b><br><span class="md-muted">Visa, Mastercard, RuPay</span></span><i class="md-radio"></i></button>
          <button class="md-pay" data-pay><span class="md-ib">${ic('cash', 20)}</span><span><b>Pay at the hostel</b><br><span class="md-muted">Bed held until 6 PM</span></span><i class="md-radio"></i></button></div>
        <p class="md-muted" style="padding:0 var(--s4)">Free cancellation until 13 Oct. Your ID is shared only with the hostel.</p>`,
      bar: `<div class="md-price"><b>₹1,298</b><span>2 nights · all in</span></div><button class="md-btn" data-go="booked">${ic('lock', 18)}Pay now</button>`
    },
    booked: {
      title: 'Booked', push: true, back: 'explore', tab: 'trips',
      body: () => `<div class="md-success">${ic('check', 44)}</div>
        <div class="md-center"><h1>You’re booked!</h1><p>Bed B3 at Social Backpackers · Thu 15 Oct. We’ve sent the details to WhatsApp.</p></div>
        <div class="md-sec"><div class="md-card" style="display:flex;gap:var(--s4);align-items:center"><div class="md-qr" aria-label="Booking QR code"></div><div><div class="md-muted">Booking</div><b style="font-family:var(--font-head);font-size:var(--fs-h3)">NS-1046</b><div class="md-muted" style="margin-top:var(--s1)">Show at the desk, or finish online check-in and walk straight in.</div></div></div></div>
        <div class="md-sec"><button class="md-btn block" style="margin-bottom:var(--s2)">${ic('scan', 20)}Online check-in (2 min)</button><button class="md-btn ghost block" data-go="trips">${ic('people', 20)}Join the hostel community</button></div>`
    },
    trips: {
      title: 'Trips', large: true,
      body: () => `${LT('Trips')}${seg('tr', ['Upcoming', 'Past'])}
        ${panel('tr', 0, `<div class="md-sec"><div class="md-card" style="padding:0;overflow:hidden">${photo(G.sunset, `<span class="md-photo-tag">In 2 days</span>`, '', 'border-radius:0')}<div style="padding:var(--s3) var(--s4)"><b style="font-family:var(--font-head);font-size:var(--fs-h3)">Social Backpackers</b><div class="md-muted">Thu 15 → Sat 17 Oct · Bed B3</div>
          <div class="md-steps" style="margin:var(--s3) 0"><div class="md-step done"><i>${ic('check', 14)}</i>Paid</div><div class="md-step now"><i></i>Check-in</div><div class="md-step"><i></i>Stay</div><div class="md-step"><i></i>Review</div></div>
          <div style="display:flex;gap:var(--s2)"><button class="md-btn sm" style="flex:1.618">${ic('scan', 16)}Online check-in</button><button class="md-btn sm ghost" style="flex:1">${ic('map', 16)}Directions</button></div></div></div></div>`)}
        ${panel('tr', 1, `<div class="md-group md-card">${row(photo(G.forest, '', '', 'width:55px;aspect-ratio:1;border-radius:var(--r1)'), 'Green Leaf Homestay', 'Coorg · Aug 2026', '<span class="md-btn sm">Review</span>')}${row(photo(G.sea, '', '', 'width:55px;aspect-ratio:1;border-radius:var(--r1)'), 'Lakeside Bunks', 'Udaipur · Mar 2026', `<span>${ic('star', 14, 'fill md-star')}${ic('star', 14, 'fill md-star')}${ic('star', 14, 'fill md-star')}${ic('star', 14, 'fill md-star')}${ic('star', 14, 'fill md-star')}</span>`)}</div>`)}`
    },
    saved: {
      title: 'Saved', large: true,
      body: () => `${LT('Saved', '2 lists · 6 stays')}<div class="md-sec"><div class="md-bento">
        <button class="md-stay" style="width:auto" data-go="map">${photo(G.sand, '', '', 'aspect-ratio:1')}<span class="md-stay-t">Goa weekend</span><span class="md-stay-s">4 stays</span></button>
        <button class="md-stay" style="width:auto" data-go="map">${photo(G.city, '', '', 'aspect-ratio:.618')}<span class="md-stay-t">Work trips</span><span class="md-stay-s">2 stays</span></button></div></div>
        <div class="md-sec">${secH('Recently viewed')}<div class="md-hscroll" style="padding:0">${stay(G.sunset, 'Social Backpackers', 'Koramangala', '4.8', '649', '')}${stay(G.forest, 'Green Leaf', 'Coorg', '4.9', '1,850', '')}</div></div>`
    },
    inbox: {
      title: 'Inbox', large: true,
      body: () => `${LT('Inbox')}${chips(['All', 'Hosts', 'Community', 'Updates'])}<div class="md-group md-card">
        ${row(av('SB', 160), 'Social Backpackers', 'Your locker code is 4721. See you Thursday!', '<span class="md-muted">9:12</span><i class="md-unread"></i>')}
        ${row(av('HS', 300), 'Her Space PG', 'Visit confirmed: Sat 11 AM with Meena', '<span class="md-muted">Mon</span><i class="md-unread"></i>')}
        ${row(av('CB', 40), 'Bengaluru backpackers', 'Rooftop dinner tonight, 8 PM, 12 going', '<span class="md-muted">Sun</span>')}
        ${row(av('NS', 150), 'TheNammaStay', 'Refund of ₹450 sent to your UPI', '<span class="md-muted">12 Oct</span>')}</div>`
    },
    profile: {
      title: 'Profile', large: true,
      body: () => `<div class="md-center" style="margin:var(--s4) 0">${av('PN', 330, 'lg')}<h1 style="margin-top:var(--s3);font-size:var(--fs-h2)">Priya Nair</h1><p style="margin:var(--s1) 0 0">Verified ID · 7 stays · Member since 2025</p></div>
        <div class="md-group md-card">
          ${row(`<span class="md-ib">${ic('user', 20)}</span>`, 'Personal info &amp; ID', 'Name, phone, passport', ic('chev', 18))}
          ${row(`<span class="md-ib">${ic('wallet', 20)}</span>`, 'Payments &amp; refunds', 'UPI · 1 card', ic('chev', 18))}
          ${row(`<span class="md-ib">${ic('globe', 20)}</span>`, 'Language &amp; currency', 'Deutsch · €', ic('chev', 18))}
          ${row(`<span class="md-ib">${ic('shield', 20)}</span>`, 'Show women-only first', 'Applies to every search', '<span class="md-toggle on" role="switch" aria-checked="true"></span>')}</div>
        <div class="md-sec"><div class="md-ai"><span class="md-ai-i">${ic('building', 18)}</span><div><p><b>Own a hostel, PG or homestay?</b> List it free and get bookings in a day.</p><button class="md-btn sm">List your property</button></div></div></div>`
    }
  },
  sheets: {
    filters: () => `<h3>Filters</h3>
      <div class="md-sec-h"><h2>Price per night</h2><span class="md-muted">₹300 – ₹1,500</span></div>
      <div class="md-progress" style="margin-bottom:var(--s4)"><i style="width:61.8%;margin-left:13%"></i></div>
      <div class="md-sec-h"><h2>Stay type</h2></div><div class="md-tags" style="margin-bottom:var(--s4)"><span class="md-chip on">Hostel</span><span class="md-chip">PG</span><span class="md-chip">Homestay</span></div>
      <div class="md-card" style="margin-bottom:var(--s4)">${row(`<span class="md-ib g">${ic('shield', 20)}</span>`, 'Women-only', 'Verified women-only floors', '<span class="md-toggle on"></span>')}${row(`<span class="md-ib">${ic('orbit', 20)}</span>`, '360° tour', 'Look inside before booking', '<span class="md-toggle"></span>')}</div>
      <div style="display:flex;gap:var(--s2)"><button class="md-btn ghost" style="flex:1" data-close>Clear</button><button class="md-btn" style="flex:1.618" data-close>Show 18 stays</button></div>`
  },
  flow: [
    { screen: 'explore', cap: 'Explore', desc: 'Search first: a floating search pill, category chips, snap-scrolling cards (1.618 : 1 photos) and a bento of stay types.' },
    { screen: 'map', cap: 'Map + list', desc: 'Price pins with a resting sheet at 38.2%, so map and list share the screen. Filters open in a sheet.' },
    { screen: 'map', sheet: 'filters', cap: 'Filters', desc: 'A bottom sheet with toggles. The primary button is wider (1.618 : 1) and shows a live result count.' },
    { screen: 'property', cap: 'Stay page', desc: 'An edge-to-edge gallery with a 360° tour, a trust tags row, a visual bed picker and a sticky price + Reserve bar.' },
    { screen: 'checkout', cap: 'Confirm & pay', desc: 'One screen: summary, price, UPI first, and the cancellation and privacy note before paying.' },
    { screen: 'booked', cap: 'Booked', desc: 'Success animation, a QR code, and next steps: online check-in and the community.' },
    { screen: 'trips', cap: 'Trips', desc: 'A progress tracker per trip; past trips ask for a review.' }
  ],
  map: [
    ['search', 'Explore', ['Home <code>marketplace/index</code>', 'Search & map <code>find</code> <code>stays</code>', 'Stay page', 'Book & pay']],
    ['heart', 'Saved', ['Wish-lists', 'Recently viewed']],
    ['bag', 'Trips', ['Upcoming & past', 'Online check-in <code>self-check-in</code>', 'Reviews']],
    ['chat', 'Inbox', ['Host chat', 'Community', 'Visit requests (PG)']],
    ['user', 'Profile', ['ID & payments', 'Language & currency', 'List your property <code>host</code>']]
  ]
};
/* ===================== Platform admin ===================== */
APPS.admin = {
  label: 'Platform admin',
  note: 'For the TheNammaStay team (admin pages). Money is shown in ₹ alongside the local currency, as on the admin web pages. The day-to-day jobs are checking free listings, chasing trials and watching health, so each gets a tab or a tile.',
  tabs: [['overview', 'Overview', 'chart'], ['subs', 'Subscribers', 'users'], ['leads', 'Leads', 'inbox'], ['health', 'Health', 'pulse'], ['amore', 'More', 'grid']],
  screens: {
    overview: {
      title: 'Overview', large: true,
      left: `<button class="md-switch"><i translate="no">NS</i><span>Admin</span></button>`,
      right: `<button class="md-icbtn" aria-label="Alerts">${ic('bell')}<span class="md-dot"></span></button>`,
      body: () => `${LT('Overview', 'October 2026 · all properties')}
        <div class="md-sec"><div class="md-hero" style="grid-template-columns:1fr"><div><div class="md-hero-k">Monthly recurring revenue</div><div class="md-hero-n">€4,710 <span style="font-size:var(--fs-small);opacity:.75">(₹4.2 L)</span></div><div class="md-hero-s">▲ 12% vs Sep · 128 paying properties</div>
          <svg class="md-spark" viewBox="0 0 233 55" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2FBF88" stop-opacity=".45"/><stop offset="1" stop-color="#2FBF88" stop-opacity="0"/></linearGradient></defs><path d="M0 44 21 40 42 42 63 34 84 36 105 28 126 30 147 21 168 23 189 13 210 15 233 5V55H0z" fill="url(#sg)"/><path d="M0 44 21 40 42 42 63 34 84 36 105 28 126 30 147 21 168 23 189 13 210 15 233 5" fill="none" stroke="#2FBF88" stroke-width="2.5"/></svg></div></div></div>
        <div class="md-sec"><div class="md-bento">
          <button class="md-tile warn" data-go="review">${ic('flag')}<span><span class="md-tile-n">6</span><br><span class="md-tile-l">Free listings to check</span></span></button>
          <button class="md-tile warn" data-go="subs">${ic('calendar')}<span><span class="md-tile-n">9</span><br><span class="md-tile-l">Trials end this week</span></span></button>
          <button class="md-tile" data-go="leads">${ic('inbox')}<span><span class="md-tile-n">23</span><br><span class="md-tile-l">New leads</span></span></button>
          <button class="md-tile" data-go="health">${ic('pulse')}<span><span class="md-tile-n">99.9%</span><br><span class="md-tile-l">Uptime</span></span></button></div></div>
        <div class="md-sec">${secH('Latest activity', 'All')}<div class="md-card">
          ${row(`<span class="md-ib g">${ic('check', 20)}</span>`, 'Her Space PG upgraded to Pro', 'HSR Layout · 4 min ago', pill('+€35'))}
          ${row(`<span class="md-ib">${ic('building', 20)}</span>`, 'Green Leaf Homestay signed up', 'Coorg · free listing · 1 h', pill('Check', 'warn'), 'review')}
          ${row(`<span class="md-ib">${ic('wallet', 20)}</span>`, 'Bill overdue · Lakeside Bunks', 'Udaipur · 3 days', pill('Overdue', 'bad'))}</div></div>`
    },
    subs: {
      title: 'Subscribers', large: true,
      right: `<button class="md-icbtn" aria-label="Export">${ic('share', 20)}</button>`,
      body: () => `${LT('Subscribers', '146 properties · 18 on trial')}
        <div class="md-search">${ic('search', 20)}<span>Search property, owner or city</span></div>
        ${chips(['All <em>146</em>', 'Trial <em>18</em>', 'Paid <em>121</em>', 'Overdue <em>4</em>', 'Cancelled'])}
        <div class="md-group md-card">
          ${row(av('SB', 160), 'Social Backpackers', 'Anil Kumar · Bengaluru · 2 branches', pill('Pro'))}
          ${row(av('HS', 300), 'Her Space PG', 'Meena R · HSR Layout', pill('Pro'))}
          ${row(av('GL', 110), 'Green Leaf Homestay', 'Coorg · trial ends in 2 days', pill('Trial · 2d', 'warn'))}
          ${row(av('LB', 200), 'Lakeside Bunks', 'Udaipur · bill 3 days late', pill('Overdue', 'bad'))}
          ${row(av('ZI', 20), 'Zostel Indiranagar', 'Bengaluru · 64 beds', pill('Starter', 'info'))}</div>`
    },
    review: {
      title: 'Check listing', push: true, back: 'overview', tab: 'overview',
      body: () => `<div class="md-hscroll" style="margin-top:var(--s2)">${photo(G.forest, '', '', 'width:233px;flex:none')}${photo(G.sand, '', '', 'width:233px;flex:none')}${photo(G.sea, '', '', 'width:233px;flex:none')}</div>
        <div class="md-sec" style="margin-top:var(--s3)"><h2 style="font-family:var(--font-head);font-size:var(--fs-h2);font-weight:var(--fw-heading)">Green Leaf Homestay</h2><div class="md-muted">Coorg, Karnataka · 4 rooms · owner Ravi S</div></div>
        <div class="md-sec">${secH('Checks')}<div class="md-card">
          ${row(`<span class="md-ib g">${ic('check', 20)}</span>`, 'Phone verified', 'OTP · +91 98450 •••••', '')}
          ${row(`<span class="md-ib g">${ic('check', 20)}</span>`, 'Address matches map pin', 'Within 40 m', '')}
          ${row(`<span class="md-ib g">${ic('check', 20)}</span>`, 'Photos are original', 'No duplicates found online', '')}
          ${row(`<span class="md-ib">${ic('flag', 20)}</span>`, 'Price looks high', '₹4,800 vs ₹2,100 nearby', pill('Review', 'warn'))}</div></div>`,
      bar: `<button class="md-btn ghost">${ic('x', 20)}Reject</button><button class="md-btn">${ic('check', 20)}Approve</button>`
    },
    leads: {
      title: 'Leads', large: true,
      body: () => `${LT('Leads', '23 new · reply within 1 h')}${chips(['New <em>23</em>', 'Called', 'Demo booked', 'Won', 'Lost'])}<div class="md-group md-card">
        ${row(av('RK', 60), 'Rahul K · Pondy Hostel', 'Website · wants channel manager', `<span class="md-icbtn" style="background:var(--m-soft);color:var(--m-accent-text)">${ic('phone', 18)}</span>`)}
        ${row(av('FS', 280), 'Fatima S · Hyderabad PG', 'Cost planner · 40 beds', `<span class="md-icbtn" style="background:var(--m-soft);color:var(--m-accent-text)">${ic('phone', 18)}</span>`)}
        ${row(av('JD', 220), 'Jonas D · Goa homestay', 'WhatsApp · speaks German', `<span class="md-icbtn" style="background:var(--m-soft);color:var(--m-accent-text)">${ic('chat', 18)}</span>`)}</div>`
    },
    health: {
      title: 'Health', large: true,
      body: () => {
        const s = (c, n, d, v) => row(`<i class="md-svc" style="background:${c}"></i>`, n, d, `<b>${v}</b>`);
        return `${LT('Health', 'Live · checked 30 s ago')}
        <div class="md-sec"><div class="md-ai" style="background:var(--m-soft)"><span class="md-ai-i" style="background:#1C9A6C">${ic('check', 18)}</span><div><p style="margin:0"><b>All systems normal.</b> 1 warning on the WhatsApp webhook.</p></div></div></div>
        <div class="md-group md-card">${s('#1C9A6C', 'Web app', 'Cloudflare · 6 regions', '42 ms')}${s('#1C9A6C', 'Database', 'Supabase · Mumbai', '18 ms')}${s('#1C9A6C', 'Channel manager', 'Channex sync', '1.2 s')}${s('#E8A317', 'WhatsApp webhook', '2 retries in the last hour', '640 ms')}${s('#1C9A6C', 'Emails', 'Resend', '99.8%')}</div>`;
      }
    },
    amore: {
      title: 'More', large: true,
      body: () => `${LT('More')}<div class="md-sec"><div class="md-card"><div class="md-grid4">
        <button class="hot"><i>${ic('receipt')}</i>Bills</button><button class="hot" data-go="review"><i>${ic('flag')}</i>Free listings</button><button><i>${ic('building')}</i>Company</button><button><i>${ic('list')}</i>Audit log</button>
        <button><i>${ic('users')}</i>Admins</button><button><i>${ic('globe')}</i>Locales</button><button><i>${ic('sliders')}</i>Settings</button><button><i>${ic('logout')}</i>Sign out</button></div></div></div>`
    }
  },
  sheets: {},
  flow: [
    { screen: 'overview', cap: 'Overview', desc: 'MRR hero with a sparkline (local currency + ₹), and tiles for the 4 jobs that need action.' },
    { screen: 'review', cap: 'Check a listing', desc: 'Auto-checks are listed first so the admin only looks at the flags. Approve sits under the thumb.' },
    { screen: 'subs', cap: 'Subscribers', desc: 'Filter chips with counts; trial and overdue status uses colour plus text.' },
    { screen: 'leads', cap: 'Leads', desc: 'One-tap call or WhatsApp straight from the row.' },
    { screen: 'health', cap: 'Health', desc: 'One-line summary first, then per-service status and latency.' }
  ],
  map: [
    ['chart', 'Overview', ['Admin home <code>admin</code>', 'Activity <code>activity</code>']],
    ['users', 'Subscribers', ['<code>subscribers</code>', 'Bills', 'Trials']],
    ['inbox', 'Leads', ['<code>leads</code>', 'Cost-planner enquiries']],
    ['pulse', 'Health', ['<code>health</code>', 'Channel sync status']],
    ['grid', 'More', ['Free listings', 'Company <code>company</code>', 'Audit log, admins, settings']]
  ]
};
