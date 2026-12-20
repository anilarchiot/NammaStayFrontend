/* NammaStay — language & currency for every page (classic script, loaded right after config.js).
 *
 * Language
 *  • Saved in localStorage 'ns.lang' (shared with core.js, whose hand-written dictionary still wins).
 *  • Everything else on the page — including text the app adds later — is machine translated:
 *      1. on-device with the browser's built-in Translator (Chrome / Edge desktop): nothing leaves the device;
 *      2. otherwise, on public marketing pages only, with Google Translate;
 *      3. app pages that show guest data are never sent to Google (they keep the dictionary translation).
 * Location
 *  • /api/geo (Cloudflare Worker: country + state, no third party), else time zone / browser region.
 *  • Used to pre-select the language and currency in a small pop-up next to the header buttons.
 *    Any element with [data-ns-locale] gets the pop-up; add data-ns-locale-currency to include currency.
 */
(function () {
  'use strict';
  var LANGUAGES = [
    { code: 'en', name: 'English', native: 'English', short: 'EN' },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
    { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
    { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
    { code: 'te', name: 'Telugu', native: 'తెలుగు' },
    { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
    { code: 'mr', name: 'Marathi', native: 'मराठी' },
    { code: 'bn', name: 'Bengali', native: 'বাংলা' },
    { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી' },
    { code: 'si', name: 'Sinhala', native: 'සිංහල' },
    { code: 'ar', name: 'Arabic', native: 'العربية' },
    { code: 'es', name: 'Spanish', native: 'Español' },
    { code: 'fr', name: 'French', native: 'Français' },
    { code: 'de', name: 'German', native: 'Deutsch' }
  ];
  LANGUAGES.forEach(function (l) { if (!l.short) l.short = l.native; });
  var BY_CODE = {};
  LANGUAGES.forEach(function (l) { BY_CODE[l.code] = l; });

  // Indian states (ISO 3166-2:IN codes, as Cloudflare reports them) → main language we support.
  var IN_STATE_LANG = {
    KA: 'kn', TN: 'ta', PY: 'ta', AP: 'te', TG: 'te', TS: 'te', KL: 'ml', LD: 'ml', MH: 'mr', WB: 'bn', TR: 'bn',
    GJ: 'gu', DH: 'gu', DN: 'gu', DD: 'gu', DL: 'hi', UP: 'hi', MP: 'hi', RJ: 'hi', BR: 'hi', JH: 'hi', HR: 'hi',
    HP: 'hi', UK: 'hi', UT: 'hi', CH: 'hi', CT: 'hi', CG: 'hi', PB: 'hi', JK: 'hi', AN: 'hi'
  };
  var COUNTRY_LANG = {
    IN: 'hi', LK: 'si', BD: 'bn', AE: 'ar', SA: 'ar', QA: 'ar', KW: 'ar', OM: 'ar', BH: 'ar', EG: 'ar', JO: 'ar', MA: 'ar',
    DZ: 'ar', TN: 'ar', IQ: 'ar', LB: 'ar', ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es',
    UY: 'es', BO: 'es', PY: 'es', GT: 'es', CR: 'es', PA: 'es', DO: 'es', FR: 'fr', BE: 'fr', LU: 'fr', MC: 'fr', SN: 'fr',
    CI: 'fr', DE: 'de', AT: 'de', CH: 'de'
  };
  var PUBLIC_PAGES = ['', 'index.html', 'privacy.html', 'terms.html', 'refund.html', '404.html', 'cost-planner.html'];
  var GEO_KEY = 'ns.geo';
  var PROMPTED_KEY = 'ns.locale.prompted';
  var GEO_MAX_AGE = 7 * 24 * 3600 * 1000;
  var SKIP = 'script,style,noscript,textarea,code,pre,svg,[data-no-tr],[translate="no"],.notranslate,[contenteditable=""],[contenteditable="true"],.brand,.ns-brand,select.ns-lang,.ns-locale-pill,.ns-locale select';
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  var GLOBE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M2 12h20"></path><path d="M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20"></path></svg>';

  var script = document.currentScript;
  var base = script && script.src ? script.src.replace(/js\/locale\.js(\?.*)?$/, '') : 'assets/';
  var state = { engine: 'none' };

  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  /* ---------------------------------------------------------------- theme (native mobile app only: light / dark) */
  var THEME_KEY = 'ns.theme';
  function isNativeMobileApp() {
    return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  }
  function getTheme() { return isNativeMobileApp() && read(THEME_KEY) === 'dark' ? 'dark' : 'light'; }
  // Every browser and desktop context keeps the original light look.
  function applyTheme() {
    if (getTheme() === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    document.querySelectorAll('.ns-theme').forEach(function (el) { el.hidden = !isNativeMobileApp(); });
  }
  function setTheme(t) {
    if (!isNativeMobileApp()) {
      applyTheme();
      return;
    }
    write(THEME_KEY, t === 'dark' ? 'dark' : null);
    applyTheme();
    window.dispatchEvent(new CustomEvent('ns:theme', { detail: t }));
  }
  applyTheme();

  function getLanguage() { var l = read('ns.lang'); return BY_CODE[l] ? l : 'en'; }
  function chosenLanguage() { return BY_CODE[read('ns.lang')] ? read('ns.lang') : ''; }
  function isPublic() { return PUBLIC_PAGES.indexOf(location.pathname.split('/').pop()) >= 0; }
  // Google Translate runs everywhere except the pages where a password is typed.
  function canGoogle() { return !/^(login|signup|admin-login)(\.html)?$/.test(location.pathname.split('/').pop()); }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // A copy of currency.js cached before this version lacks the newer helpers: fetch it again past the cache.
  var currencyPromise = null;
  function currencyModule() {
    if (!currencyPromise) currencyPromise = import(base + 'js/currency.js').then(function (m) {
      var ok = ['detectedCurrency', 'viewerCurrency', 'convertText', 'formatConverted', 'inrPerUnit', 'ratesUpdated']
        .every(function (k) { return typeof m[k] === 'function'; });
      return ok ? m : import(base + 'js/currency.js?v=' + Date.now());
    });
    return currencyPromise;
  }

  /* ---------------------------------------------------------------- location */
  function loadGeo() {
    try {
      var cached = JSON.parse(read(GEO_KEY) || 'null');
      if (cached && cached.country && Date.now() - (cached.at || 0) < GEO_MAX_AGE) return Promise.resolve(cached);
    } catch (e) { /* ignore */ }
    if (!/^https?:$/.test(location.protocol) || !window.fetch) return Promise.resolve(null);
    return fetch('/api/geo', { cache: 'no-store', credentials: 'same-origin' })
      .then(function (r) { return r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : null; })
      .then(function (g) {
        if (!g || !/^[A-Z]{2}$/.test(g.country || '')) return null;
        var geo = { country: g.country, region: g.region || '', regionName: g.regionName || '', at: Date.now() };
        write(GEO_KEY, JSON.stringify(geo));
        return geo;
      })
      .catch(function () { return null; });
  }

  function suggestLanguage(where) {
    var browser = '';
    (navigator.languages || [navigator.language]).some(function (l) {
      var c = String(l || '').split('-')[0].toLowerCase();
      if (BY_CODE[c] && c !== 'en') { browser = c; return true; }
      return false;
    });
    if (where.country === 'IN') return IN_STATE_LANG[where.region] || browser || 'hi';
    return COUNTRY_LANG[where.country] || browser || 'en';
  }

  function placeName(where) {
    var country = where.country;
    try { country = new Intl.DisplayNames(['en'], { type: 'region' }).of(where.country) || where.country; } catch (e) { /* ignore */ }
    return where.regionName ? where.regionName + ', ' + country : country;
  }

  /* ---------------------------------------------------------------- engines */
  // Some embedded Chromium builds expose Translator but never settle its promises.
  function within(ms, promise) {
    return Promise.race([promise, new Promise(function (done) { setTimeout(function () { done(null); }, ms); })]);
  }

  function deviceTranslator(target, fromClick, onProgress) {
    if (!('Translator' in self) || target === 'en') return Promise.resolve(null);
    return within(3000, self.Translator.availability({ sourceLanguage: 'en', targetLanguage: target })).then(function (a) {
      if (!a || a === 'unavailable') return null;
      var active = navigator.userActivation ? navigator.userActivation.isActive : false;
      if (a !== 'available' && !fromClick && !active) return null;   // a download has to start from a click
      var made = self.Translator.create({
        sourceLanguage: 'en', targetLanguage: target,
        monitor: function (m) { m.addEventListener('downloadprogress', function (e) { if (onProgress) onProgress(e.loaded || 0); }); }
      });
      return a === 'available' ? within(8000, made) : made;
    }).catch(function () { return null; });
  }

  function setGoogleCookie(lang) {
    var value = lang && lang !== 'en' ? '/en/' + lang : '';
    var tail = value ? '; path=/; SameSite=Lax' : '; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie = 'googtrans=' + value + tail;
    var host = location.hostname.replace(/^www\./, '');
    if (host.indexOf('.') > 0 && !/^[\d.]+$/.test(host)) document.cookie = 'googtrans=' + value + tail + '; domain=.' + host;
  }

  function startGoogle(lang) {
    state.engine = 'google';
    document.documentElement.classList.add('ns-gt');
    setGoogleCookie(lang);
    var holder = document.createElement('div');
    holder.id = 'ns-gt'; holder.className = 'ns-gt-holder'; holder.setAttribute('aria-hidden', 'true');
    document.body.appendChild(holder);
    window.nsGoogleTranslateInit = function () {
      try {
        new window.google.translate.TranslateElement({
          pageLanguage: 'en', autoDisplay: false,
          includedLanguages: LANGUAGES.map(function (l) { return l.code; }).filter(function (c) { return c !== 'en'; }).join(',')
        }, 'ns-gt');
      } catch (e) { state.engine = 'dictionary'; }
    };
    var s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=nsGoogleTranslateInit';
    s.async = true;
    s.onerror = function () { state.engine = 'dictionary'; };
    document.head.appendChild(s);
  }

  /* Machine-translate every visible English string on the page, and keep doing it as the page changes. */
  function startDevice(translator, lang) {
    state.engine = 'device';
    var CACHE_KEY = 'ns.mt.' + lang;
    var cache = {};
    try { cache = JSON.parse(sessionStorage.getItem(CACHE_KEY) || '{}') || {}; } catch (e) { cache = {}; }
    var produced = new Set();
    Object.keys(cache).forEach(function (k) { produced.add(cache[k]); });
    var written = new WeakMap();
    var pending = new Map();
    var queue = [];
    var busy = false;
    var saveTimer = 0;

    function save() {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () {
        var keys = Object.keys(cache);
        if (keys.length > 4000) keys.slice(0, keys.length - 4000).forEach(function (k) { delete cache[k]; });
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch (e) { /* storage full: keep in memory */ }
      }, 400);
    }
    function pump() {
      if (busy) return;
      var job = queue.shift();
      if (!job) return;
      busy = true;
      Promise.resolve().then(function () { return translator.translate(job.src); }).then(function (out) {
        out = out || job.src;
        cache[job.src] = out; produced.add(out); save();
        job.done(out);
      }, function () { job.done(job.src); }).then(function () { pending.delete(job.src); busy = false; pump(); });
    }
    function translate(src) {
      if (Object.prototype.hasOwnProperty.call(cache, src)) return Promise.resolve(cache[src]);
      if (pending.has(src)) return pending.get(src);
      var p = new Promise(function (done) { queue.push({ src: src, done: done }); });
      pending.set(src, p);
      pump();
      return p;
    }
    function worth(text) {
      var t = text.trim();
      if (t.length < 2 || t.length > 5000 || produced.has(t) || !/[A-Za-z]{2}/.test(t)) return false;
      if (/^(https?:\/\/|www\.)\S+$/i.test(t) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return false;
      if (/\d/.test(t) && /^[A-Z0-9][A-Z0-9_\-\/#.:]*$/.test(t)) return false;              // codes like BK-1110
      if (/^[₹$€£]?\s?[\d.,]+\s?[A-Za-z%]{0,3}$/.test(t)) return false;                     // 12 km, 100%
      return true;
    }
    function skipped(el) { return !el || !!el.closest(SKIP); }
    function doText(node) {
      var v = node.nodeValue;
      if (written.get(node) === v || !worth(v) || skipped(node.parentElement)) return;
      var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(v);
      translate(m[2]).then(function (out) {
        if (node.nodeValue !== v) return;                     // changed meanwhile (e.g. by the dictionary)
        var next = m[1] + out + m[3];
        written.set(node, next);
        if (next !== v) node.nodeValue = next;
      });
    }
    function doAttrs(el) {
      if (skipped(el)) return;
      var names = ATTRS.slice();
      if (el.matches('input[type="button"],input[type="submit"],input[type="reset"]')) names.push('value');
      var done = written.get(el) || {};
      names.forEach(function (name) {
        if (!el.hasAttribute(name)) return;
        var v = el.getAttribute(name);
        if (done[name] === v || !worth(v)) return;
        translate(v.trim()).then(function (out) {
          if (el.getAttribute(name) !== v) return;
          done[name] = out; written.set(el, done);
          if (out !== v) el.setAttribute(name, out);
        });
      });
    }
    function scan(root) {
      if (!root) return;
      if (root.nodeType === 3) { doText(root); return; }
      if (root.nodeType !== 1 || skipped(root)) return;
      doAttrs(root);
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) { return n.nodeType === 1 && n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }
      });
      for (var n = walker.nextNode(); n; n = walker.nextNode()) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
    }
    var dirty = new Set();
    var timer = 0;
    function flush() { timer = 0; var list = Array.from(dirty); dirty.clear(); list.forEach(scan); }
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.type === 'childList') m.addedNodes.forEach(function (n) { dirty.add(n); });
        else dirty.add(m.target);
      });
      if (!timer) timer = setTimeout(flush, 30);
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat('value') });
    scan(document.head.querySelector('title'));
    scan(document.body);
  }

  function startTranslation() {
    var lang = getLanguage();
    document.documentElement.lang = lang;
    if (lang === 'en') { setGoogleCookie(''); state.engine = 'none'; return; }
    state.engine = 'dictionary';
    protectNames();
    deviceTranslator(lang, false).then(function (t) {
      if (t) startDevice(t, lang);
      else if (canGoogle()) startGoogle(lang);
      else setGoogleCookie('');
    });
  }

  // Keep product names and people's initials in English with either engine (Google honours translate="no" too).
  // Without this, Google reads avatar initials as words ("ER" becomes "Emergency room").
  var INITIALS = '[class*="avatar"],[class*="initial"],[data-demo-initial],.ota-ico,.ota-tile b,.ns-property-name';
  function protectIn(root) {
    if (!root || root.nodeType !== 1) return;
    var mark = function (el) { if (!el.hasAttribute('translate')) el.setAttribute('translate', 'no'); };
    if (root.matches(INITIALS)) mark(root);
    root.querySelectorAll(INITIALS).forEach(mark);
    // Initials ("PN"), emails, and icon-only labels (✎, ✕) are not words; Google turns them into nonsense.
    [root].concat(Array.from(root.querySelectorAll('span,div,b,strong,i,em,a,button,td,small'))).forEach(function (el) {
      if (el.firstElementChild) return;
      var t = el.textContent.trim();
      if (/^[A-Z]{1,3}$/.test(t) || /^\S+@\S+\.\S+$/.test(t) || (t && !/[A-Za-z0-9]/.test(t) && t.length <= 3)) mark(el);
    });
  }
  function protectNames() {
    document.querySelectorAll('.brand,.ns-brand,[class*="brand"] b').forEach(function (el) { el.setAttribute('translate', 'no'); });
    document.querySelectorAll('b,span,strong,a').forEach(function (el) {
      if (/^(The)?NammaStay$|^(The)?NammaBookings$/.test(el.textContent.trim())) el.setAttribute('translate', 'no');
    });
    protectIn(document.body);
    new MutationObserver(function (muts) {
      muts.forEach(function (m) { m.addedNodes.forEach(protectIn); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  /** Switch language: saves it, prepares the on-device model (needs the click that called this), then reloads. */
  function setLanguage(lang, onStatus) {
    if (!BY_CODE[lang]) lang = 'en';
    write('ns.lang', lang);
    write('ns.shell', null); write('ns.shell.admin', null);   // the cached menu holds the old language
    setGoogleCookie('');
    var reloaded = false;
    function reload() { if (!reloaded) { reloaded = true; location.reload(); } }
    if (lang === 'en' || !('Translator' in self)) { reload(); return; }
    var native = BY_CODE[lang].native;
    if (onStatus) onStatus('Preparing ' + native + '…');
    setTimeout(reload, 45000);
    deviceTranslator(lang, true, function (p) { if (onStatus) onStatus('Downloading ' + native + '… ' + Math.round(p * 100) + '%'); })
      .then(reload, reload);
  }

  /* ---------------------------------------------------------------- currency on every page */
  // The currency follows the language (and location); every "₹500" shown as text becomes "€4.90".
  // TheNammaStay admin pages keep the rupee figure alongside: "€4.90 (₹500)".
  // Form fields, saved data and UPI stay in rupees.
  var CUR_SKIP = 'script,style,noscript,textarea,code,pre,svg,[contenteditable=""],[contenteditable="true"],[data-no-cur],.ns-locale';
  var ADMIN_PAGES = /^(admin|admin-login|activity|channel-manager|company|leads|revenue|subscribers)(\.html)?$/;
  function startCurrency(C) {
    var cur = C.viewerCurrency();
    if (cur === 'INR') return;
    var keepInr = ADMIN_PAGES.test(location.pathname.split('/').pop() || '');
    var done = new Map();   // text node → { src: original text, out: what we wrote }
    function convert(node) {
      var v = node.nodeValue;
      if (!v || v.indexOf('₹') < 0) return;
      var rec = done.get(node);
      if (rec && rec.out === v) return;
      var el = node.parentElement;
      if (!el || el.closest(CUR_SKIP)) return;
      var out = C.convertText(v, cur, keepInr);
      if (out === v) return;
      done.set(node, { src: v, out: out });
      node.nodeValue = out;
    }
    function scan(root) {
      if (!root) return;
      if (root.nodeType === 3) { convert(root); return; }
      if (root.nodeType !== 1 || root.closest(CUR_SKIP) || (root.textContent || '').indexOf('₹') < 0) return;
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (var n = walker.nextNode(); n; n = walker.nextNode()) convert(n);
    }
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.type === 'characterData') convert(m.target);
        else m.addedNodes.forEach(scan);
      });
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    scan(document.head.querySelector('title'));
    scan(document.body);
    // Today's rates arrived after we converted with the fallback table: redo what we wrote.
    window.addEventListener('ns:currency', function (e) {
      if (!e.detail || !e.detail.rates) return;
      done.forEach(function (rec, node) {
        if (!node.isConnected) { done.delete(node); return; }
        if (node.nodeValue !== rec.out) return;
        rec.out = C.convertText(rec.src, cur, keepInr);
        node.nodeValue = rec.out;
      });
    });
  }

  /* ---------------------------------------------------------------- pop-up */
  var autoOpened = false;
  function mount(slot) {
    if (slot.dataset.nsLocaleReady) return;
    slot.dataset.nsLocaleReady = '1';
    slot.classList.add('ns-locale');
    if (!slot.classList.contains('ns-locale-float')) removeFloating();
    var pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'ns-locale-pill';
    pill.setAttribute('translate', 'no');
    pill.setAttribute('aria-haspopup', 'dialog');
    pill.setAttribute('aria-expanded', 'false');
    pill.setAttribute('aria-label', 'Language');
    pill.innerHTML = GLOBE + '<span class="ns-locale-pill-text">' + esc(BY_CODE[getLanguage()].short) + '</span>';
    var pop = document.createElement('div');
    pop.className = 'ns-locale-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Language');
    pop.hidden = true;
    pop.innerHTML =
      '<h3 class="ns-locale-title">Language</h3>' +
      '<p class="ns-locale-where" hidden></p>' +
      '<label class="ns-locale-field"><span>Language</span><select class="ns-locale-lang" translate="no">' +
        LANGUAGES.map(function (l) { return '<option value="' + l.code + '">' + esc(l.native === l.name ? l.native : l.native + ' — ' + l.name) + '</option>'; }).join('') +
      '</select></label>' +
      '<p class="ns-locale-rate" translate="no" hidden></p>' +
      '<div class="ns-theme" hidden role="group" aria-label="Appearance"><span class="ns-theme-label">Appearance</span><div class="ns-theme-seg">' +
        '<button type="button" data-theme-pick="light">Light</button><button type="button" data-theme-pick="dark">Dark</button>' +
      '</div></div>' +
      '<p class="ns-locale-note" hidden></p>' +
      '<div class="ns-locale-actions"><button type="button" class="ns-locale-cancel">Not now</button><button type="button" class="ns-locale-apply">Apply</button></div>';
    slot.appendChild(pill);
    slot.appendChild(pop);

    var langSel = pop.querySelector('.ns-locale-lang');
    var where = pop.querySelector('.ns-locale-where');
    var note = pop.querySelector('.ns-locale-note');
    var title = pop.querySelector('.ns-locale-title');
    var cancel = pop.querySelector('.ns-locale-cancel');
    var apply = pop.querySelector('.ns-locale-apply');
    var rateLine = pop.querySelector('.ns-locale-rate');
    var C = null;
    var suggestion = '';
    var themeBtns = pop.querySelectorAll('[data-theme-pick]');
    function markTheme() {
      var t = getTheme();
      themeBtns.forEach(function (b) { var on = b.dataset.themePick === t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    }
    themeBtns.forEach(function (b) { b.addEventListener('click', function () { setTheme(b.dataset.themePick); markTheme(); }); });
    markTheme();
    applyTheme();
    window.addEventListener('ns:theme', markTheme);

    function symbolOf(code) { var c = C.CURRENCIES.filter(function (x) { return x.code === code; })[0]; return c ? c.symbol : code; }
    function pillText() {
      var text = BY_CODE[getLanguage()].short;
      if (C) text += ' · ' + symbolOf(C.viewerCurrency());
      pill.querySelector('.ns-locale-pill-text').textContent = text;
    }
    // Read-only: the currency that comes with the language picked in the pop-up, and today's rate.
    function showRate() {
      if (!C) return;
      var cur = C.detectedCurrency(langSel.value);
      var text = 'Prices in ' + symbolOf(cur) + ' ' + cur;
      if (cur !== 'INR') {
        var when = C.ratesUpdated();
        text += ' · 1 ' + cur + ' = ' + C.formatConverted(C.inrPerUnit(cur), 'INR') +
          (when ? ' (live rate, ' + when.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ')' : ' (approximate rate)');
      }
      rateLine.textContent = text;
      rateLine.hidden = false;
    }
    function showNote() {
      var l = langSel.value;
      var msg = '';
      if (l !== 'en' && !('Translator' in self)) {
        msg = canGoogle() ? 'Translated by Google Translate.' : 'Menus and buttons are translated. For the whole app, use Chrome or Edge on a computer.';
      }
      note.textContent = msg; note.hidden = !msg;
    }
    function open(suggest) {
      langSel.value = suggest && suggestion ? suggestion : getLanguage();
      title.textContent = suggest ? 'Choose your language' : 'Language';
      cancel.textContent = suggest ? 'Keep ' + BY_CODE[getLanguage()].native : 'Not now';
      apply.disabled = false; apply.textContent = 'Apply';
      showNote(); showRate();
      pop.hidden = false;
      pill.setAttribute('aria-expanded', 'true');
    }
    function close() {
      pop.hidden = true;
      pill.setAttribute('aria-expanded', 'false');
      write(PROMPTED_KEY, '1');
    }
    pill.addEventListener('click', function () { if (pop.hidden) open(false); else close(); });
    cancel.addEventListener('click', function () { close(); pill.focus(); });
    langSel.addEventListener('change', function () { showNote(); showRate(); });
    apply.addEventListener('click', function () {
      var next = langSel.value;
      if (next === getLanguage() && chosenLanguage()) { close(); return; }
      write(PROMPTED_KEY, '1');
      apply.disabled = true;
      setLanguage(next, function (msg) { apply.textContent = msg; });
    });
    document.addEventListener('click', function (e) { if (!pop.hidden && !slot.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { close(); pill.focus(); } });
    window.addEventListener('ns:currency', function () { pillText(); if (!pop.hidden) showRate(); });

    Promise.all([loadGeo(), currencyModule().catch(function () { return null; })]).then(function (res) {
      var geo = res[0];
      C = res[1];
      if (C) pillText();
      var place = geo ? { country: geo.country, region: geo.region, regionName: geo.regionName } : C ? C.viewerCountry() : null;
      if (!place || !place.country) return;
      suggestion = suggestLanguage(place);
      where.textContent = 'You’re connecting from ' + placeName(place) + '.';
      where.hidden = false;
      if (!autoOpened && slot.isConnected && !chosenLanguage() && !read(PROMPTED_KEY) && suggestion !== getLanguage()) { autoOpened = true; open(true); }
    });
  }

  function mountAll() { document.querySelectorAll('[data-ns-locale]').forEach(mount); }

  /** A ready-made pill for headers built in JS (core.js topbar, sign-in, guest check-in). */
  function slot() {
    var el = document.createElement('div');
    el.setAttribute('data-ns-locale', '');
    mount(el);
    return el;
  }

  // Pages without a header slot get a small floating pill in the bottom-left corner.
  function removeFloating() { var f = document.querySelector('.ns-locale-float'); if (f) f.remove(); }
  function ensureFloating() {
    if (document.querySelector('[data-ns-locale], select.ns-lang')) return;
    var el = document.createElement('div');
    el.className = 'ns-locale-float';
    el.setAttribute('data-ns-locale', '');
    document.body.appendChild(el);
    mount(el);
  }

  window.NS_LOCALE = {
    languages: LANGUAGES,
    current: getLanguage,
    theme: getTheme,
    setTheme: setTheme,
    setLanguage: setLanguage,
    isPublic: isPublic,
    engine: function () { return state.engine; },
    mount: mountAll,
    slot: slot
  };

  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = base + 'css/locale.css?v=2';
  document.head.appendChild(css);

  function boot() {
    mountAll();
    startTranslation();
    currencyModule().then(startCurrency).catch(function () {});
    // Give pages that build their header in JS (topbar, sign-in) a moment before adding the floating pill.
    var later = function () { setTimeout(ensureFloating, 1500); };
    if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
