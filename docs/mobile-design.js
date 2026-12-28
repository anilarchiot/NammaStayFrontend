/* Render engine for the mobile navigation prototype. Screen data lives in mobile-design-data.js. */
(function () {
  'use strict';

  let current = 'owner';
  const flowEl = document.getElementById('flow');
  const mapEl = document.getElementById('nav-map');
  const noteEl = document.getElementById('app-note');
  const mobileScreenEl = document.getElementById('mobile-screen');
  let mobilePhone = null;
  let mobilePhones = [];
  const params = new URLSearchParams(location.search);
  const forceMobile = params.get('mobile') === '1';
  const requestedScreen = params.get('screen');
  const requestedSheet = params.get('sheet');
  const requestedTheme = params.get('theme');
  const requestedApp = params.get('app');
  const compareMode = params.get('compare') === '1';
  if (forceMobile) document.body.classList.add('mobile-render');
  if (compareMode) document.body.classList.add('compare-render');
  const defaultTheme = requestedTheme === 'light' ? 'light' : 'dark';
  document.documentElement.classList.toggle('dark-mode', defaultTheme === 'dark');
  document.documentElement.dataset.theme = defaultTheme === 'dark' ? 'dark' : '';

  const statusBar = (onPhoto) => `<div class="md-status${onPhoto ? ' on-photo' : ''}" aria-hidden="true"><span>9:41</span><span class="md-island"></span><span class="md-status-r">${ic('wifi', 16)}<svg width="25" height="12" viewBox="0 0 25 12"><rect x=".5" y=".5" width="21" height="11" rx="3" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="16" height="8" rx="1.6" fill="currentColor"/><rect x="22.5" y="4" width="2" height="4" rx="1" fill="currentColor" opacity=".45"/></svg></span></div>`;

  function activeTab(app, id) {
    const s = app.screens[id];
    if (s.tab) return s.tab;
    return app.tabs.some((t) => Array.isArray(t) && t[0] === id) ? id : null;
  }

  function tabBar(app, id) {
    const on = activeTab(app, id);
    return `<nav class="md-tabbar" aria-label="Main">${app.tabs.map((t) => {
      if (t === 'fab') return `<button class="md-fab" data-sheet="${app.fab}" aria-label="Quick actions">${ic('plus', 26)}</button>`;
      const [tid, label, icon] = t;
      return `<button class="md-tab" data-go="${tid}"${tid === on ? ' aria-current="page"' : ''}><i>${ic(icon)}</i><span>${label}</span></button>`;
    }).join('')}</nav>`;
  }

  function screenHTML(app, id, guest) {
    const s = app.screens[id];
    const title = typeof s.title === 'function' ? s.title(guest) : s.title;
    const topCls = ['md-top', s.push ? 'is-push' : '', s.clear ? 'is-clear' : ''].filter(Boolean).join(' ');
    const left = s.push ? `<button class="md-icbtn" data-go="${s.back || 'back'}" aria-label="Back">${ic('back')}</button>${s.left || ''}` : (s.left || '');
    const top = s.full ? '' : `<div class="${topCls}"><div class="md-top-l">${left}</div><div class="md-top-t">${title || ''}</div><div class="md-top-r">${s.right || ''}</div></div>`;
    const bodyCls = ['md-body', s.push ? 'is-push' : '', s.full ? 'full' : ''].filter(Boolean).join(' ');
    return statusBar(s.clear) + top +
      `<div class="${bodyCls}">${s.body(guest)}</div>` +
      (s.bar ? `<div class="md-actionbar">${s.bar}</div>` : '') +
      (s.push ? '' : tabBar(app, id)) +
      (app === APPS.owner ? `<button class="md-assistant-trigger" data-sheet="assistant" aria-label="Ask ${previewEscape(previewAssistantName())}">${ic('sparkle', 22)}</button>` : '') +
      `<div class="md-sheet-wrap" aria-hidden="true"><button class="md-scrim" data-close aria-label="Close"></button><div class="md-sheet" role="dialog" aria-modal="true"><div class="md-grab"></div><div class="md-sheet-c"></div></div></div>` +
      '<div class="md-golden" aria-hidden="true"></div>';
  }

  function render(phone, id) {
    const app = APPS[phone.dataset.app];
    if (id === 'back') id = phone._history.pop() || Object.keys(app.screens)[0];
    else if (phone.dataset.screen && phone.dataset.screen !== id) phone._history.push(phone.dataset.screen);
    if (!app.screens[id]) return;
    if (phone._history.length > 20) phone._history.shift();
    phone.dataset.screen = id;
    phone.innerHTML = screenHTML(app, id, phone.dataset.guest);
    const body = phone.querySelector('.md-body');
    const top = phone.querySelector('.md-top');
    if (body && top) body.addEventListener('scroll', () => top.classList.toggle('is-solid', body.scrollTop > 34), { passive: true });
  }

  function openSheet(phone, name) {
    const fn = APPS[phone.dataset.app].sheets[name];
    const wrap = phone.querySelector('.md-sheet-wrap');
    if (!fn || !wrap) return;
    wrap.querySelector('.md-sheet-c').innerHTML = fn();
    const nameInput = wrap.querySelector('[name="assistantName"]');
    if (nameInput) nameInput.value = previewAssistantName();
    wrap.classList.add('open');
    wrap.setAttribute('aria-hidden', 'false');
  }

  function closeSheet(phone) {
    const wrap = phone.querySelector('.md-sheet-wrap');
    if (!wrap) return;
    wrap.classList.remove('open');
    wrap.setAttribute('aria-hidden', 'true');
  }

  function setSeg(phone, key) {
    const [grp, i] = key.split(':');
    phone.querySelectorAll(`[data-seg^="${grp}:"]`).forEach((b) => {
      const on = b.dataset.seg === key;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on);
    });
    phone.querySelectorAll(`[data-panel^="${grp}:"]`).forEach((p) => { p.hidden = p.dataset.panel !== `${grp}:${i}`; });
  }

  function calendarTarget(e) {
    return document.elementsFromPoint(e.clientX, e.clientY)
      .find((el) => el.classList?.contains('md-cal-cell'));
  }

  function clearCalendarTarget(phone) {
    phone.querySelectorAll('.md-cal-cell.is-selected,.md-cal-cell.is-bad')
      .forEach((cell) => cell.classList.remove('is-selected', 'is-bad'));
  }

  function startCalendarDrag(e, phone, bar) {
    if (phone._calDrag) return;
    const start = Number(bar.dataset.start);
    const end = Number(bar.dataset.end);
    const drag = {
      bar,
      pointerId: e.pointerId,
      resize: Boolean(e.target.closest('[data-cal-resize]')),
      moved: false,
      start,
      end,
      span: end - start
    };
    drag.moveHandler = (event) => moveCalendarDrag(event, phone);
    drag.upHandler = (event) => finishCalendarDrag(event, phone);
    drag.cancelHandler = (event) => finishCalendarDrag(event, phone);
    phone._calDrag = drag;
    bar.setPointerCapture(e.pointerId);
    bar.addEventListener('pointermove', drag.moveHandler);
    bar.addEventListener('pointerup', drag.upHandler);
    bar.addEventListener('pointercancel', drag.cancelHandler);
  }

  function moveCalendarDrag(e, phone) {
    const drag = phone._calDrag;
    if (!drag || e.pointerId !== drag.pointerId) return;
    const target = calendarTarget(e);
    if (!target) return;
    drag.moved = true;
    drag.bar.classList.add('md-cal-dragging');
    clearCalendarTarget(phone);
    target.classList.add('is-selected');

    const day = Number(target.dataset.day);
    if (drag.resize) {
      const nextEnd = Math.min(7, Math.max(drag.start + 1, day + 1));
      drag.bar.dataset.end = String(nextEnd);
      drag.bar.style.gridColumn = `${drag.start + 2}/${nextEnd + 2}`;
      return;
    }

    const nextStart = Math.min(7 - drag.span, day);
    const nextEnd = nextStart + drag.span;
    drag.bar.dataset.start = String(nextStart);
    drag.bar.dataset.end = String(nextEnd);
    drag.bar.dataset.bed = target.dataset.bed;
    drag.bar.style.gridRow = target.dataset.row;
    drag.bar.style.gridColumn = `${nextStart + 2}/${nextEnd + 2}`;
  }

  function finishCalendarDrag(e, phone) {
    const drag = phone._calDrag;
    if (!drag || e.pointerId !== drag.pointerId) return;
    drag.bar.classList.remove('md-cal-dragging');
    clearCalendarTarget(phone);
    drag.bar.removeEventListener('pointermove', drag.moveHandler);
    drag.bar.removeEventListener('pointerup', drag.upHandler);
    drag.bar.removeEventListener('pointercancel', drag.cancelHandler);
    if (drag.bar.hasPointerCapture(e.pointerId)) drag.bar.releasePointerCapture(e.pointerId);
    phone._calDrag = null;
    if (drag.moved) {
      phone._calSuppressClick = true;
      setTimeout(() => { phone._calSuppressClick = false; }, 0);
    }
  }

  function makePhone(appId, screen, sheet, theme) {
    const phone = document.createElement('div');
    phone.className = 'md-phone';
    phone.dataset.app = appId;
    phone.dataset.theme = theme || (document.documentElement.classList.contains('dark-mode') ? 'dark' : 'light');
    phone._history = [];
    render(phone, screen);
    if (sheet) openSheet(phone, sheet);
    return phone;
  }

  document.addEventListener('click', (e) => {
    const phone = e.target.closest('.md-phone');
    if (!phone) return;
    const t = e.target;
    let el;

    if ((el = t.closest('[data-preview-question]'))) {
      phone.querySelector('[data-preview-answer]').hidden = false;
      return;
    }
    if ((el = t.closest('[data-cal-bar]')) && phone._calSuppressClick) {
      phone._calSuppressClick = false;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if ((el = t.closest('[data-cal-bar]')) && el.dataset.guest) {
      phone.dataset.guest = el.dataset.guest;
    }

    if ((el = t.closest('[data-lang]'))) {
      e.preventDefault(); e.stopPropagation();
      const code = el.dataset.lang;
      if (window.NS_LOCALE?.setLanguage) window.NS_LOCALE.setLanguage(code);
      else { try { localStorage.setItem('ns.lang', code); } catch (err) { /* storage unavailable */ } location.reload(); }
      return;
    }
    if ((el = t.closest('[data-heart]'))) {
      e.preventDefault(); e.stopPropagation();
      el.classList.toggle('on');
      return;
    }
    if ((el = t.closest('[data-close]'))) { closeSheet(phone); return; }
    if ((el = t.closest('[data-bed]'))) {
      if (el.classList.contains('taken')) return;
      el.parentElement.querySelectorAll('[data-bed]').forEach((b) => b.classList.toggle('sel', b === el));
      const label = phone.querySelector('[data-bedlabel]');
      if (label) label.textContent = `Bed ${el.dataset.bed || el.textContent.trim()} · free cancel`;
      return;
    }
    if ((el = t.closest('[data-pay]'))) {
      el.parentElement.querySelectorAll('[data-pay]').forEach((b) => b.classList.toggle('on', b === el));
      return;
    }
    if ((el = t.closest('[data-chip]'))) {
      el.parentElement.querySelectorAll('[data-chip]').forEach((b) => b.classList.toggle('on', b === el));
      return;
    }
    if ((el = t.closest('[data-seg]'))) { setSeg(phone, el.dataset.seg); return; }
    if ((el = t.closest('[data-seg-jump]'))) {
      setSeg(phone, el.dataset.segJump);
      const target = phone.querySelector(`[data-seg="${el.dataset.segJump}"]`);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if ((el = t.closest('[data-sheet]'))) { openSheet(phone, el.dataset.sheet); return; }
    if ((el = t.closest('[data-go]'))) {
      render(phone, el.dataset.go);
      return;
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-preview-name-form]');
    if (!form) return;
    e.preventDefault();
    const name = form.elements.assistantName.value.trim();
    const status = form.querySelector('[data-preview-status]');
    if (!name || Array.from(name).length > 40) {
      status.textContent = 'Enter a name between 1 and 40 characters.';
      return;
    }
    try { localStorage.setItem('ns.preview.assistantName', name); }
    catch (error) {
      console.warn('Preview assistant name could not be saved', error);
      status.textContent = 'Could not save the preview name on this device.';
      return;
    }
    const phone = form.closest('.md-phone');
    document.querySelectorAll('.md-phone[data-app="owner"]').forEach((item) => render(item, item.dataset.screen));
    openSheet(phone, 'assistant');
    phone.querySelector('[data-preview-status]').textContent = 'Preview name saved on this device.';
  });

  document.addEventListener('pointerdown', (e) => {
    const phone = e.target.closest('.md-phone');
    const bar = e.target.closest('[data-cal-bar]');
    if (!phone || !bar) return;
    startCalendarDrag(e, phone, bar);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.md-sheet-wrap.open').forEach((w) => closeSheet(w.closest('.md-phone')));
  });

  function showApp(appId) {
    current = appId;
    const app = APPS[appId];
    document.querySelectorAll('[data-app-pick]').forEach((b) => b.setAttribute('aria-selected', b.dataset.appPick === appId));
    noteEl.textContent = app.note;
    flowEl.innerHTML = '';
    const requestedIndex = app.flow.findIndex((f) =>
      f.screen === requestedScreen && (!requestedSheet || f.sheet === requestedSheet));
    const selectedIndex = requestedIndex >= 0 ? requestedIndex : 0;
    const sortedFlow = app.flow.map((f, n) => ({ f, n }))
      .sort((a, b) => a.f.cap.replace(/&amp;/g, '&').localeCompare(b.f.cap.replace(/&amp;/g, '&'), undefined, { sensitivity: 'base' }));
    mobileScreenEl.innerHTML = sortedFlow.map(({ f, n }) =>
      `<option value="${n}">${f.cap.replace(/&amp;/g, '&')}</option>`).join('');
    mobileScreenEl.value = String(selectedIndex);
    const mobile = forceMobile || window.matchMedia('(max-width:480px)').matches;
    const flows = (mobile || compareMode) ? [app.flow[selectedIndex]] : app.flow;
    mobilePhones = [];
    flows.forEach((f, n) => {
      const themes = compareMode ? ['light', 'dark'] : [null];
      themes.forEach((theme, i) => {
        const fig = document.createElement('figure');
        if (compareMode) fig.className = 'md-compare-figure';
        const phone = makePhone(appId, f.screen, f.sheet, theme);
        if (compareMode) {
          mobilePhones.push(phone);
          const label = document.createElement('div');
          label.className = 'md-theme-label';
          label.textContent = theme === 'dark' ? 'Dark · NFS Heat Night' : 'Light · Day';
          fig.appendChild(label);
        } else if (mobile) mobilePhone = phone;
        fig.appendChild(phone);
        const cap = document.createElement('figcaption');
        cap.innerHTML = `<b>${n + 1}</b><h3>${f.cap}</h3><p>${f.desc}</p>`;
        fig.appendChild(cap);
        flowEl.appendChild(fig);
      });
    });
    flowEl.scrollLeft = 0;
    mapEl.innerHTML = app.map.map(([icon, title, items]) =>
      `<div class="pg-map-col"><h3>${ic(icon, 20)}${title}</h3><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul></div>`).join('');
  }

  document.querySelectorAll('[data-app-pick]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.appPick !== current) showApp(b.dataset.appPick);
  }));
  mobileScreenEl.addEventListener('change', () => {
    const f = APPS[current].flow[Number(mobileScreenEl.value)];
    const phones = compareMode ? mobilePhones : (mobilePhone ? [mobilePhone] : []);
    phones.forEach((phone) => {
      render(phone, f.screen);
      if (f.sheet) openSheet(phone, f.sheet);
    });
  });
  const darkToggle = document.getElementById('tg-dark');
  darkToggle.checked = defaultTheme === 'dark';
  darkToggle.addEventListener('change', (e) => {
    document.documentElement.classList.toggle('dark-mode', e.target.checked);
    document.documentElement.dataset.theme = e.target.checked ? 'dark' : '';
    document.querySelectorAll('.md-phone').forEach((phone) => {
      phone.dataset.theme = e.target.checked ? 'dark' : 'light';
    });
  });
  document.getElementById('tg-golden').addEventListener('change', (e) => document.body.classList.toggle('show-golden', e.target.checked));
  if (!forceMobile) window.matchMedia('(max-width:480px)').addEventListener('change', () => showApp(current));

  showApp(APPS[requestedApp] ? requestedApp : 'owner');
})();
