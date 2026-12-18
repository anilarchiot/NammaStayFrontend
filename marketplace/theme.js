// Light / dark theme for TheNammaBookings pages. Shares the 'ns.theme' key with the NammaStay app.
(() => {
  const KEY = 'ns.theme', root = document.documentElement;
  const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  const saved = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const current = () => saved() || (mq && mq.matches ? 'dark' : 'light');
  function apply() {
    const dark = current() === 'dark';
    if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#0A1230' : '#FBF6E9';
    document.querySelectorAll('.mk-theme').forEach((b) => {
      b.setAttribute('aria-pressed', String(dark));
      b.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    });
  }
  apply();
  if (mq && mq.addEventListener) mq.addEventListener('change', () => { if (!saved()) apply(); });
  document.addEventListener('DOMContentLoaded', apply);
  // Delegated so buttons rendered later (e.g. by stays.js) work too.
  document.addEventListener('click', (e) => {
    if (!e.target.closest || !e.target.closest('.mk-theme')) return;
    try { localStorage.setItem(KEY, current() === 'dark' ? 'light' : 'dark'); } catch (err) { /* private mode */ }
    apply();
  });
})();
