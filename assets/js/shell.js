// NammaStay — paints the sidebar before the page is first drawn, so moving between pages never
// looks like the menu reloads. Loaded (without defer) right after the sidebar on every app page.
(function () {
  var sidebar = document.getElementById('ns-sidebar');
  var nav = sidebar && sidebar.querySelector('.ns-nav');
  if (!nav) return;
  var file = location.pathname.split('/').pop() || 'index.html';
  if (file === 'booking-detail.html') file = 'bookings.html';   // a booking belongs under Bookings

  // Green highlight on the link for this page, wherever it sits (menu or footer, e.g. Settings).
  function markActive() {
    sidebar.querySelectorAll('.ns-nav-link').forEach(function (a) {
      var on = !a.classList.contains('ns-signout') && (a.getAttribute('href') || '').split(/[?#]/)[0] === file;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  window.nsMarkActiveNav = markActive;

  // Paint the previous page's top bar as soon as <main> is parsed; core.js swaps in the live one.
  function restoreTopbar(html) {
    var done = false;
    function place() {
      if (done) return true;
      var main = document.querySelector('.ns-main');
      if (!main) return false;
      var mobilebar = main.querySelector('.ns-mobilebar');
      if (!mobilebar && !main.children.length) return false;
      var holder = document.createElement('div');
      holder.innerHTML = html;
      var bar = holder.firstElementChild;
      if (!bar) { done = true; return true; }
      bar.setAttribute('data-cached', '1');
      main.insertBefore(bar, mobilebar ? mobilebar.nextSibling : main.firstChild);
      done = true;
      return true;
    }
    if (place()) return;
    var mo = new MutationObserver(function () { if (place()) mo.disconnect(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', function () { place(); mo.disconnect(); });
  }

  // Show the finished menu from the previous page straight away (core.js saves it once the login is
  // checked), so the sidebar doesn't jump from this page's placeholder menu to the real one.
  (function restoreChrome() {
    var area = ['admin.html', 'channel-manager.html', 'subscribers.html', 'revenue.html', 'leads.html', 'activity.html'].indexOf(file) >= 0 ? 'admin' : 'app';
    var saved = null;
    var paintAdminDefault = function () {
      if (area !== 'admin') return;
      var items = [['admin.html', 'Overview', '<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"></path><path d="M9 12l2 2 4-4"></path>'],
        ['channel-manager.html', 'OTA integrations', '<path d="M10 13a5 5 0 007.07 0l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 00-7.07 0l-3 3A5 5 0 0011 21.07l1.71-1.71"></path>'],
        ['subscribers.html', 'Subscribers', '<rect x="2" y="5" width="20" height="14" rx="2"></rect><path d="M2 10h20"></path>'],
        ['revenue.html', 'Revenue & coupons', '<path d="M3 3v18h18"></path><path d="M7 15l4-4 3 3 6-6"></path>'],
        ['leads.html', 'Leads', '<path d="M22 12h-6l-2 3h-4l-2-3H2"></path><path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z"></path>'],
        ['activity.html', 'Activity log', '<path d="M12 8v4l3 2"></path><circle cx="12" cy="12" r="9"></circle>'],
        ];
      nav.innerHTML = items.map(function (i) {
        return '<a href="' + i[0] + '" class="ns-nav-link"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + i[2] + '</svg><span>' + i[1] + '</span></a>';
      }).join('');
      var settings = sidebar.querySelector('.ns-sidebar-foot a[href="settings.html"]'); if (settings) settings.remove();
      var brand = sidebar.querySelector('.ns-brand');
      if (brand) { brand.setAttribute('href', 'admin.html'); if (!brand.querySelector('.ns-admin-tag')) brand.insertAdjacentHTML('beforeend', '<span class="ns-admin-tag">Admin</span>'); }
      var sub = sidebar.querySelector('.ns-user-sub'); if (sub) sub.textContent = 'TheNammaStay admin';
      document.body.classList.add('ns-admin-area');
      document.documentElement.classList.add('ns-chrome-ready');
    };
    try { 
      const stored = localStorage.getItem(area === 'admin' ? 'ns.shell.admin' : 'ns.shell');
      saved = stored ? JSON.parse(stored) : null;
    } catch (e) { 
      saved = null;
      try { localStorage.removeItem(area === 'admin' ? 'ns.shell.admin' : 'ns.shell'); } catch (err) { /* ignore */ }
    }
    if (!saved || saved.area !== area || !saved.nav || saved.branding !== 'TheNammaStay') { paintAdminDefault(); return; }
    var lang = 'en'; try { lang = localStorage.getItem('ns.lang') || 'en'; } catch (e) { /* ignore */ }
    if ((saved.lang || 'en') !== lang) { paintAdminDefault(); return; }   // menu was saved in another language
    var prop = ''; try { prop = localStorage.getItem('ns.property') || ''; } catch (e) { /* ignore */ }
    if (area === 'app' && saved.property !== prop) return;

    var brand = sidebar.querySelector('.ns-brand');
    var foot = sidebar.querySelector('.ns-sidebar-foot');
    nav.innerHTML = saved.nav;
    nav.querySelectorAll('a[href="channex.html"]').forEach(function (link) { link.remove(); });
    if (area === 'app' && saved.topbar) restoreTopbar(saved.topbar);
    if (foot && saved.foot) {
      var holder = document.createElement('div');
      holder.innerHTML = saved.foot;
      var restoredFoot = holder.firstElementChild;
      if (restoredFoot) foot.replaceWith(restoredFoot);
    }
    if (area === 'admin') {
      document.body.classList.add('ns-admin-area');
      if (brand && saved.brand) brand.replaceWith(new DOMParser().parseFromString(saved.brand, 'text/html').body.firstElementChild);
    }
    document.documentElement.classList.add('ns-chrome-ready');
  })();
  markActive();

  // Keep the menu's scroll position from page to page. Saved while scrolling (pagehide is unreliable),
  // and restored again once core.js has finished building the menu, because extra links change its height.
  var restoring = false;
  function restoreNavScroll() {
    var y = 0; try { y = +sessionStorage.getItem('ns.navScroll') || 0; } catch (e) { /* ignore */ }
    restoring = true;
    nav.scrollTop = y;
    var on = nav.querySelector('.is-active');
    if (on && !y) {
      var top = on.offsetTop - nav.offsetTop;
      if (top < nav.scrollTop || top + on.offsetHeight > nav.scrollTop + nav.clientHeight) nav.scrollTop = Math.max(0, top - nav.clientHeight / 2);
    }
    setTimeout(function () { restoring = false; }, 50);
  }
  window.nsRestoreNavScroll = restoreNavScroll;
  restoreNavScroll();
  nav.addEventListener('scroll', function () {
    if (restoring || !document.documentElement.classList.contains('ns-chrome-ready')) return;
    try { sessionStorage.setItem('ns.navScroll', String(nav.scrollTop)); } catch (e) { /* ignore */ }
  }, { passive: true });
})();
