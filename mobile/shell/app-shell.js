/* Native app shell: renders the "Owner & staff" design from mobile-design-data.js full screen.
 * Pages without a screen in the design (Payments, Reports, Settings…) open the existing pages. */
(function () {
  'use strict';

  const THEME_KEY = 'ns.theme';
  const hasSession = () => {
    try { return Object.keys(localStorage).some((k) => k === 'ns.demo.session' || /^sb-.+-auth-token$/.test(k)); } catch (e) { return true; }
  };
  if (!hasSession()) { location.replace('login.html?next=app.html'); return; }

  const app = APPS.owner;
  const phone = document.getElementById('app');
  const root = document.documentElement;
  phone._history = [];

  // Label in the design → existing page
  const PAGES = {
    'Calendar': 'calendar.html', 'Payments': 'payments.html', 'House-keeping': 'housekeeping.html', 'Form C': 'formc.html',
    'Groups': 'groups.html', 'Guests': 'guest-profile.html', 'Events': 'events.html', 'Day visitors': 'day-visitors.html',
    'Reports': 'reports.html', 'Revenue': 'revenue.html', 'Expenses': 'expenses.html', 'PG rent': 'pg-payments.html',
    'Channel manager': 'channel-manager.html', 'OTAs': 'ota.html', 'Free listing': 'settings.html', 'WhatsApp': 'settings.html',
    'Rooms & beds': 'rooms.html', 'Branches': 'branches.html', 'Team': 'company.html', 'Settings': 'settings.html',
    'Anil Kumar': 'settings.html', 'Language & currency': 'settings.html', 'Help & Ask Purni': 'contact.html',
    'Add expense': 'expenses.html', 'Add a property': 'signup.html?step=property'
  };

  /* ---- theme: light by default, dark when chosen (shared with the other pages through ns.theme) ---- */
  const theme = () => { try { return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch (e) { return 'light'; } };
  function applyTheme() { if (theme() === 'dark') root.dataset.theme = 'dark'; else delete root.dataset.theme; }
  function setTheme(t) {
    try { if (t === 'dark') localStorage.setItem(THEME_KEY, 'dark'); else localStorage.removeItem(THEME_KEY); } catch (e) { /* ignore */ }
    applyTheme();
    phone.querySelectorAll('[data-theme-pick]').forEach((b) => b.classList.toggle('on', b.dataset.themePick === t));
  }
  applyTheme();

  const moreBody = app.screens.more.body;
  app.screens.more.body = () => moreBody().replace('<div class="md-group md-card">',
    `<div class="md-group md-card">${row(`<span class="md-ib">${ic('sparkle', 20)}</span>`, 'Appearance', 'Light or dark', ic('chev', 18)).replace('<button class="md-row"', '<button class="md-row" data-sheet="appearance"')}`);
  app.sheets.appearance = () => `<h3>Appearance</h3>
    ${['light', 'dark'].map((t) => `<button class="md-pay${theme() === t ? ' on' : ''}" data-theme-pick="${t}"><span class="md-ib${t === 'dark' ? '' : ' g'}">${ic(t === 'dark' ? 'shield' : 'sparkle', 20)}</span><span><b>${t === 'dark' ? 'Dark' : 'Light'}</b></span><i class="md-radio"></i></button>`).join('')}`;

  /* ---- rendering ---- */
  function activeTab(id) {
    const s = app.screens[id];
    if (s.tab) return s.tab;
    return app.tabs.some((t) => Array.isArray(t) && t[0] === id) ? id : null;
  }
  function tabBar(id) {
    const on = activeTab(id);
    return `<nav class="md-tabbar" aria-label="Main">${app.tabs.map((t) => {
      if (t === 'fab') return `<button class="md-fab" data-sheet="${app.fab}" aria-label="Quick actions">${ic('plus', 26)}</button>`;
      const [tid, label, icon] = t;
      return `<button class="md-tab" data-go="${tid}"${tid === on ? ' aria-current="page"' : ''}><i>${ic(icon)}</i>${label}</button>`;
    }).join('')}</nav>`;
  }
  function wirePages(scope) {
    scope.querySelectorAll('.md-grid4 button, .md-qa button, .md-row').forEach((el) => {
      if (el.dataset.go || el.dataset.sheet || el.dataset.page) return;
      const label = (el.querySelector('.md-row-t') || el).textContent.replace(/\s+/g, ' ').trim();
      if (PAGES[label]) el.dataset.page = PAGES[label];
      else if (label === 'Sign out') el.dataset.act = 'signout';
    });
  }
  function screenHTML(id) {
    const s = app.screens[id];
    const topCls = ['md-top', s.push ? 'is-push' : '', s.clear ? 'is-clear' : ''].filter(Boolean).join(' ');
    const left = s.push ? `<button class="md-icbtn" data-back aria-label="Back">${ic('back')}</button>${s.left || ''}` : (s.left || '');
    const top = s.full ? '' : `<div class="${topCls}"><div class="md-top-l">${left}</div><div class="md-top-t">${s.title || ''}</div><div class="md-top-r">${s.right || ''}</div></div>`;
    const bodyCls = ['md-body', s.push ? 'is-push' : '', s.full ? 'full' : ''].filter(Boolean).join(' ');
    return top + `<div class="${bodyCls}">${s.body()}</div>` +
      (s.bar ? `<div class="md-actionbar">${s.bar}</div>` : '') +
      (s.push ? '' : tabBar(id)) +
      '<div class="md-sheet-wrap" aria-hidden="true"><button class="md-scrim" data-close aria-label="Close"></button><div class="md-sheet" role="dialog" aria-modal="true"><div class="md-grab"></div><div class="md-sheet-c"></div></div></div>';
  }
  function render(id) {
    if (id === 'back') id = phone._history.pop() || 'home';
    else if (phone.dataset.screen && phone.dataset.screen !== id) phone._history.push(phone.dataset.screen);
    if (!app.screens[id]) return;
    if (phone._history.length > 20) phone._history.shift();
    phone.dataset.screen = id;
    phone.innerHTML = screenHTML(id);
    wirePages(phone);
    const body = phone.querySelector('.md-body');
    const top = phone.querySelector('.md-top');
    if (body && top) body.addEventListener('scroll', () => top.classList.toggle('is-solid', body.scrollTop > 34), { passive: true });
  }
  function go(id) {
    if (id !== 'back' && app.screens[id] && app.screens[id].push) history.pushState({ md: 1 }, '');
    render(id);
  }
  function openSheet(name) {
    const fn = app.sheets[name];
    const wrap = phone.querySelector('.md-sheet-wrap');
    if (!fn || !wrap) return;
    const c = wrap.querySelector('.md-sheet-c');
    c.innerHTML = fn();
    wirePages(c);
    wrap.classList.add('open');
    wrap.setAttribute('aria-hidden', 'false');
  }
  function closeSheet() {
    const wrap = phone.querySelector('.md-sheet-wrap');
    if (!wrap) return false;
    const was = wrap.classList.contains('open');
    wrap.classList.remove('open');
    wrap.setAttribute('aria-hidden', 'true');
    return was;
  }
  function setSeg(key) {
    const [grp, i] = key.split(':');
    phone.querySelectorAll(`[data-seg^="${grp}:"]`).forEach((b) => {
      const on = b.dataset.seg === key;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on);
    });
    phone.querySelectorAll(`[data-panel^="${grp}:"]`).forEach((p) => { p.hidden = p.dataset.panel !== `${grp}:${i}`; });
  }
  function signOut() {
    try {
      Object.keys(localStorage).filter((k) => k === 'ns.demo.session' || k === 'ns.temp.session' || /^sb-.+-auth-token$/.test(k)).forEach((k) => localStorage.removeItem(k));
    } catch (e) { /* ignore */ }
    location.replace('login.html');
  }

  phone.addEventListener('click', (e) => {
    const t = e.target;
    let el;
    if ((el = t.closest('[data-theme-pick]'))) { setTheme(el.dataset.themePick); return; }
    if ((el = t.closest('[data-heart]'))) { e.preventDefault(); e.stopPropagation(); el.classList.toggle('on'); return; }
    if (t.closest('[data-close]')) { closeSheet(); return; }
    if ((el = t.closest('[data-bed]'))) {
      if (el.classList.contains('taken')) return;
      el.parentElement.querySelectorAll('[data-bed]').forEach((b) => b.classList.toggle('sel', b === el));
      return;
    }
    if ((el = t.closest('[data-pay]'))) { el.parentElement.querySelectorAll('[data-pay]').forEach((b) => b.classList.toggle('on', b === el)); return; }
    if ((el = t.closest('[data-chip]'))) { el.parentElement.querySelectorAll('[data-chip]').forEach((b) => b.classList.toggle('on', b === el)); return; }
    if ((el = t.closest('[data-seg]'))) { setSeg(el.dataset.seg); return; }
    if ((el = t.closest('[data-seg-jump]'))) {
      setSeg(el.dataset.segJump);
      const target = phone.querySelector(`[data-seg="${el.dataset.segJump}"]`);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (t.closest('[data-back]')) { if (history.state && history.state.md) history.back(); else render('back'); return; }
    if ((el = t.closest('[data-sheet]'))) { openSheet(el.dataset.sheet); return; }
    if ((el = t.closest('[data-act="signout"]'))) { signOut(); return; }
    if ((el = t.closest('[data-page]'))) { location.href = el.dataset.page; return; }
    if ((el = t.closest('[data-go]'))) { closeSheet(); go(el.dataset.go); }
  });

  // Phone back button / swipe: step back through the screens.
  window.addEventListener('popstate', () => { if (!closeSheet()) render('back'); });

  const start = new URLSearchParams(location.search).get('screen');
  render(start && app.screens[start] ? start : 'home');
})();
