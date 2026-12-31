import { DEMO, NOT_CONNECTED, markBrowserSession, esc, sb, $, modal, toast, reveal, SITE_URL, param } from '../core.js';
import { loadPropertyCount } from '../core.js';
import AuthService from '../auth-service.js';

loadPropertyCount();
init();

async function init() {
  const email = $('#email');
  const pw = $('#pw');
  const keepCheckbox = $('#keep-signed-in');
  const biometricOption = $('#biometric-option');
  const enableBiometricCheckbox = $('#enable-biometric');
  const biometricLoginBtn = $('#biometric-login-btn');
  const btn = $('a[href="dashboard.html"]');
  const forgot = [...document.querySelectorAll('a')].find((a) => a.textContent.trim() === 'Forgot?');
  const setup = [...document.querySelectorAll('a')].find((a) => a.textContent.trim() === 'Get set up');

  $('label[for="email"]').textContent = 'Email';
  email.type = 'email'; email.autocomplete = 'username'; email.placeholder = 'you@example.com';
  pw.autocomplete = 'current-password';
  if (setup) {
    setup.parentElement.innerHTML = 'New property? <a href="signup.html" style="font-weight:700">Start a 7-day free trial</a><br>'
      + '<span style="font-size:12.5px">Staff: ask your property owner to invite you.</span>';
  }

  // Check if biometric is available on mobile
  const isBiometricAvailable = await AuthService.isBiometricAvailable();
  if (isBiometricAvailable) {
    biometricOption.style.display = 'flex';
    biometricLoginBtn.style.display = 'flex';
  }

  const next = safeNext(param('next'));
  // Check for auto-login with saved credentials
  const shouldAutoLogin = await AuthService.shouldAutoLogin();
  if (shouldAutoLogin && !DEMO) {
    const savedCreds = await AuthService.getCredentials();
    const isBiometricEnabled = await AuthService.isBiometricEnabled();

    if (isBiometricEnabled && isBiometricAvailable) {
      // Show biometric login prompt directly
      const authenticated = await AuthService.authenticateWithBiometric();
      if (authenticated && savedCreds) {
        await performAutoLogin(savedCreds.email, savedCreds.password, next);
        return;
      }
    } else if (savedCreds) {
      // Show "continue as" screen
      showContinueAsScreen(savedCreds.email, next);
      return;
    }
  }

if (NOT_CONNECTED) {                       // keys missing: nobody can sign in
    const box = document.createElement('div');
    box.className = 'ns-error'; box.setAttribute('role', 'alert');
    box.innerHTML = 'Sign-in is unavailable right now — this site isn’t connected to its database. Please try again later.'
      + '<br><a href="login.html?demo=1" style="font-weight:800">Explore the demo instead →</a>';
    email.closest('div').parentElement.insertAdjacentElement('beforebegin', box);
    [email, pw].forEach((i) => { i.disabled = true; });
    btn.style.opacity = '.5'; btn.style.pointerEvents = 'none'; btn.setAttribute('aria-disabled', 'true');
    reveal();
    return;
  }
  if (DEMO) {
    const hint = document.createElement('div');
    hint.className = 'ns-demo-hint';
    hint.innerHTML = '<b>Demo mode:</b> sign in with any email and password to explore with sample data (nothing is saved to a real account). <a href="login.html?demo=0" style="font-weight:800">Exit demo</a>';
    email.closest('div').parentElement.insertAdjacentElement('beforebegin', hint);
    email.value = email.value || 'owner@demo.nammastay';
    pw.value = pw.value || 'demo-password';
  }

  // Error line under the button
  const err = document.createElement('div');
  err.className = 'ns-error'; err.setAttribute('role', 'alert'); err.hidden = true;
  btn.insertAdjacentElement('afterend', err);
  const fail = (m) => { err.textContent = m; err.hidden = false; };

  const hash = window.NS_INITIAL_HASH || '';

  // Invite / password-reset links land here: ask for a new password
  sb.auth.onAuthStateChange((event) => {
    if (event === 'PASSWORD_RECOVERY') setPassword('Set a new password', next);
  });
  const { data: { session } } = await sb.auth.getSession();
  if (session && /type=invite/.test(hash)) setPassword('Welcome! Choose your password', next);
  else if (session && !/type=recovery/.test(hash) && !DEMO) {
    // Already signed in on this device: ask instead of skipping the password silently
    const box = $('.ns-login-main > div'); const brand = box.querySelector('.ns-login-brand')?.outerHTML || '';
    box.innerHTML = `${brand}<div class="ns-card" style="display:flex;flex-direction:column;gap:14px;text-align:center">
        <div class="ns-h3" style="font-size:18px">You’re signed in</div>
        <div class="ns-muted" style="font-size:14px">as <b>${esc(session.user.email)}</b> on this device</div>
        <a class="ns-btn ns-btn-lg" href="${esc(next)}">Continue</a>
        <button type="button" class="ns-btn-ghost" id="switch-acct">Not you? Sign out</button>
        <div class="ns-help">On a shared computer, always sign out when you finish.</div></div>`;
    $('#switch-acct').onclick = async () => { await sb.auth.signOut(); await AuthService.clearCredentials(); try { localStorage.removeItem('ns.temp.session'); } catch { /* ignore */ } location.replace('login.html'); };
    reveal(); return;
  }
  else if (session && DEMO) location.replace(next);
  reveal();

  async function signIn(e) {
    e.preventDefault();
    err.hidden = true;
    if (!email.value.trim() || !pw.value) return fail('Enter your email and password.');
    btn.style.opacity = '.6'; btn.style.pointerEvents = 'none';
    const keep = keepCheckbox?.checked !== false;
    const enableBio = enableBiometricCheckbox?.checked === true;
    const { error } = await sb.auth.signInWithPassword({ email: email.value.trim(), password: pw.value });
    btn.style.opacity = ''; btn.style.pointerEvents = '';
    if (error) {
      return fail(/Invalid login/i.test(error.message) ? 'That email and password don’t match.'
        : /rate|too many/i.test(error.message) ? 'Too many attempts. Wait a minute and try again.' : error.message);
    }
    
    // Save credentials if "keep signed in" is checked
    if (keep) {
      await AuthService.saveCredentials(email.value.trim(), pw.value, true, enableBio);
      localStorage.removeItem('ns.temp.session');
    } else {
      await AuthService.clearCredentials();
      localStorage.setItem('ns.temp.session', '1');
    }
    
    markBrowserSession();
    location.replace(next);
  }

  async function biometricLogin(e) {
    e.preventDefault();
    err.hidden = true;
    
    const authenticated = await AuthService.authenticateWithBiometric();
    if (!authenticated) {
      return fail('Biometric authentication failed. Please use your password instead.');
    }

    const savedCreds = await AuthService.getCredentials();
    if (!savedCreds) {
      return fail('No saved credentials found. Please sign in with your password first.');
    }

    biometricLoginBtn.style.opacity = '.6';
    biometricLoginBtn.style.pointerEvents = 'none';

    const { error } = await sb.auth.signInWithPassword({ 
      email: savedCreds.email, 
      password: savedCreds.password 
    });

    biometricLoginBtn.style.opacity = '';
    biometricLoginBtn.style.pointerEvents = '';

    if (error) {
      return fail(/Invalid login/i.test(error.message) ? 'That email and password don\'t match.'
        : /rate|too many/i.test(error.message) ? 'Too many attempts. Wait a minute and try again.' : error.message);
    }

    markBrowserSession();
    location.replace(next);
  }

  btn.addEventListener('click', signIn);
  [email, pw].forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') signIn(e); }));
  
  biometricLoginBtn?.addEventListener('click', biometricLogin);

  forgot?.addEventListener('click', async (e) => {
    e.preventDefault();
    if (!email.value.trim()) return fail('Type your email above first, then tap Forgot?');
    const { error } = await sb.auth.resetPasswordForEmail(email.value.trim(), { redirectTo: SITE_URL + '/login.html' });
    if (error) return fail(error.message);
    toast('If that email has an account, a reset link is on its way.');
  });
}

function showContinueAsScreen(savedEmail, next) {
  const box = $('.ns-login-main > div');
  const brand = box.querySelector('.ns-login-brand')?.outerHTML || '';
  box.innerHTML = `${brand}<div class="ns-card" style="display:flex;flex-direction:column;gap:14px;text-align:center">
      <div class="ns-h3" style="font-size:18px">Welcome back</div>
      <div class="ns-muted" style="font-size:14px">Continue as <b>${esc(savedEmail)}</b>?</div>
      <button type="button" id="continue-btn" class="ns-btn ns-btn-lg" style="height:50px;border-radius:10px;background:#1C9A6C;color:#FFFFFF;border:none;font-weight:700;font-size:15px;cursor:pointer;">Continue</button>
      <button type="button" id="switch-acct" class="ns-btn-ghost" style="border:none;background:none;color:#1C9A6C;cursor:pointer;font-weight:700;padding:8px;">Use a different account</button>
      <div class="ns-help">On a shared device, always sign out when you finish.</div></div>`;
  
  document.getElementById('continue-btn').onclick = async () => {
    const creds = await AuthService.getCredentials();
    if (creds) {
      await performAutoLogin(creds.email, creds.password, next);
    }
  };
  
  document.getElementById('switch-acct').onclick = async () => {
    await AuthService.clearCredentials();
    location.replace('login.html');
  };
  
  reveal();
}

async function performAutoLogin(email, password, next) {
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) {
    console.error('Auto-login failed:', error);
    location.replace('login.html');
    return;
  }
  
  markBrowserSession();
  location.replace(next);
}

function setPassword(title, next) {
  modal({
    title,
    body: `<div class="ns-field"><label for="np1">New password</label>
             <input id="np1" class="ns-input" type="password" autocomplete="new-password" minlength="10"></div>
           <div class="ns-field"><label for="np2">Type it again</label>
             <input id="np2" class="ns-input" type="password" autocomplete="new-password"></div>
           <div class="ns-help">At least 10 characters. Use a phrase you don’t use anywhere else.</div>`,
    actions: [{
      label: 'Save password', kind: 'primary', onClick: async (el) => {
        const a = el.querySelector('#np1').value; const b = el.querySelector('#np2').value;
        if (a.length < 10) throw new Error('Use at least 10 characters.');
        if (a !== b) throw new Error('The two passwords don’t match.');
        const { error } = await sb.auth.updateUser({ password: a });
        if (error) throw new Error(error.message);
        toast('Password saved.');
        location.replace(next);
      },
    }],
  });
}

function safeNext(v) {
  return v && /^[a-z-]+\.html(\?[\w=&%.-]*)?$/i.test(v) && !v.startsWith('index') && !v.startsWith('login') ? v : (window.Capacitor?.isNativePlatform?.() ? 'app.html' : 'dashboard.html');
}
