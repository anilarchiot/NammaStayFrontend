/* NammaStay — connection settings.
 *
 * Fill in the two values from Supabase → Project Settings → API:
 *   • Project URL          → supabaseUrl
 *   • anon / public key    → supabaseAnonKey
 * The anon key is designed to be public. Your data is protected by the
 * Row Level Security rules in the backend repo (supabase/migrations).
 * NEVER put the service_role key here.
 * Empty keys → the app shows "Not connected yet" and nobody can sign in.
 */
window.NAMMASTAY_CONFIG = {
  supabaseUrl: 'https://skcqpfyshbxcyyamsgtj.supabase.co',   // Will be replaced during build for live deployment
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNrY3FwZnlzaGJ4Y3l5YW1zZ3RqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA2ODg3NTMsImV4cCI6MjEwNjI2NDc1M30.PgKY1xdxnie_F3wj55DTBr5MMvhVcdalf6wRJAgmLK0',  // Will be replaced during build for live deployment
  siteUrl: 'https://thenammastay.com'   // the whole website: homepage, hostel app (/login.html) and admin (/admin-login.html)
};

(function () {
  var c = window.NAMMASTAY_CONFIG;
  var h = document.documentElement;
  var noBoot = document.currentScript && document.currentScript.hasAttribute('data-no-boot');
  window.NS_INITIAL_HASH = location.hash;             // read before the auth client clears it
  h.classList.add(c.supabaseUrl && c.supabaseAnonKey ? 'ns-live' : 'ns-demo');
  if (noBoot) return;
  h.classList.add('ns-booting');
  // Safety net: never leave the page blank if a script fails to load
  setTimeout(function () { h.classList.remove('ns-booting'); h.classList.add('ns-chrome-ready'); }, 8000);
})();
