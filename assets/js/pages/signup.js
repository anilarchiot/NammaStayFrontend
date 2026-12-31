// Self sign-up: 1) create account → 2) create property → 7-day free trial starts.
// OR: invited team member: sign up and auto-join property
import { MARKETING_URL, DEMO, NOT_CONNECTED, sb, $, esc, rpc, reveal, param, SITE_URL } from '../core.js';
import { loadPropertyCount } from '../core.js';
import { markVenue, VENUE_DAY_PASSES, VENUE_ACTIVITIES, VENUE_EVENTS } from '../venue-preset.js';

const box = $('.ns-login-main > div');
const brand = box.querySelector('.ns-login-brand').outerHTML;
const input = (id, label, attrs = '') => `<div class="ns-field"><label for="${id}">${label}</label><input class="ns-input" id="${id}" ${attrs}></div>`;
const render = (title, sub, body) => {
  box.innerHTML = `${brand}<div><div style="font-family:'Sora',sans-serif;font-size:28px;font-weight:700">${title}</div>
    <div style="font-size:15px;color:#6B7280;margin-top:6px">${sub}</div></div>${body}`;
  reveal();
};
const errBox = '<div class="ns-error" id="err" role="alert" hidden></div>';
const fail = (m) => { const e = $('#err'); e.textContent = m; e.hidden = false; const b = $('#go'); if (b) b.disabled = false; };

loadPropertyCount();
init();

async function init() {
  // Check for team invitation token
  const inviteToken = param('invite');
  if (inviteToken) {
    return handleInvitedSignup(inviteToken);
  }

  if (NOT_CONNECTED) {
    render('Start your free trial', 'Sign-up is unavailable right now. Please try again later.', `<a class="ns-btn ns-btn-lg" href="${MARKETING_URL}">Back to home</a>`);
    return;
  }
  if (DEMO) {
    render('Start your free trial', 'You’re in the demo. Exit the demo to create a real account.',
      `<div class="ns-demo-hint">This site is in demo mode. You can explore everything with sample data.</div>
       <a class="ns-btn ns-btn-lg" href="login.html">Back to the demo</a>
       <a class="ns-btn-ghost ns-btn-lg" href="signup.html?demo=0" style="height:48px">Exit demo and sign up</a>`);
    return;
  }
  const { data: { session } } = await sb.auth.getSession();
  if (session || param('step') === 'property') {
    if (!session) { location.replace('login.html?next=' + encodeURIComponent('signup.html?step=property')); return; }
    await rpc('claim_property_invites').catch(() => 0);          // property already set up for this email?
    const mems = await rpc('my_memberships').catch(() => []);
    if (mems.length) { location.replace('dashboard.html'); return; }
    return propertyStep(session);
  }
  accountStep();
}

async function handleInvitedSignup(inviteToken) {
  try {
    // Get invitation details
    const inviteInfo = await rpc('get_invite_info', { p_token: inviteToken });
    if (!inviteInfo?.success) {
      return render('Invalid invitation', 'This invitation has expired or is no longer valid.',
        `<div style="font-size:15px;line-height:1.7;color:#6B7280;margin-bottom:16px">Ask your property owner to send you a new invitation link.</div>
         <a class="ns-btn ns-btn-lg" href="login.html">Back to sign in</a>`);
    }
    
    // Store invite info for later use
    sessionStorage.setItem('ns.invite_token', inviteToken);
    sessionStorage.setItem('ns.invite_property_id', inviteInfo.property_id);
    sessionStorage.setItem('ns.invite_role', inviteInfo.role);
    
    // Check if user already has session
    const { data: { session } } = await sb.auth.getSession();
    if (session) {
      // Already logged in - accept the invite immediately
      await completeInviteAcceptance(session.user.id, inviteInfo.email, inviteToken, inviteInfo.property_id);
      return;
    }
    
    // Show invited signup form
    const propertyName = inviteInfo.property_name || 'Your Team';
    render('Join ' + esc(propertyName), `You've been invited to join as a ${esc(inviteInfo.role)} team member.`, `
      <div style="display:flex;flex-direction:column;gap:16px">
        <div class="ns-info" style="background:#E8F5EE;border:1px solid #B5E8D9;border-radius:8px;padding:12px 16px;color:#157A56;font-size:14px">
          <strong>${esc(propertyName)}</strong> invited you to join their team
        </div>
        ${input('name', 'Your name', 'autocomplete="name" maxlength="80"')}
        ${input('email', 'Email', `type="email" autocomplete="email" value="${esc(inviteInfo.email)}" readonly`)}
        ${input('pw', 'Password', 'type="password" autocomplete="new-password" minlength="10"')}
        <div class="ns-help" style="margin-top:-8px">At least 10 characters.</div>
        <label class="ns-signup-consent">
          <input type="checkbox" id="agree">
          <span>I agree to the <a href="${MARKETING_URL}/terms.html" target="_blank" rel="noopener">Terms of Service</a> and <a href="${MARKETING_URL}/privacy.html" target="_blank" rel="noopener">Privacy Policy</a>, and to handle my guests' data responsibly.</span>
        </label>
        ${errBox}
        <button type="button" class="ns-btn ns-btn-lg" id="go">Accept invitation & create account</button>
        <div style="font-size:14px;color:#6B7280;text-align:center">Already have an account? <a href="login.html?next=${encodeURIComponent('signup.html?invite=' + inviteToken)}" style="font-weight:700">Sign in instead</a></div>
      </div>`);
    
    $('#go').onclick = async (e) => {
      const name = $('#name').value.trim();
      const email = inviteInfo.email; // Use the invited email
      const pw = $('#pw').value;
      if (name.length < 2) return fail('Please enter your name.');
      if (pw.length < 10) return fail('Password must be at least 10 characters.');
      if (!$('#agree').checked) return fail('Please tick the box to continue.');
      e.target.disabled = true;
      
      const { data, error } = await sb.auth.signUp({ email, password: pw,
        options: { data: { name }, emailRedirectTo: SITE_URL + '/signup.html?invite=' + inviteToken + '&step=accept' } });
      
      if (error) return fail(/registered|exists/i.test(error.message) ? 'An account with this email already exists. Please sign in.' : error.message);
      
      if (data.session) {
        await completeInviteAcceptance(data.session.user.id, email, inviteToken, inviteInfo.property_id);
      } else {
        render('Check your email', `We sent a confirmation link to <b>${esc(email)}</b>.`,
          `<div style="font-size:15px;line-height:1.7;color:#6B7280">Open it on this device to complete your account setup and join the team. It can take a minute to arrive — check spam too.</div>
           <a class="ns-btn-ghost ns-btn-lg" href="login.html" style="height:48px">Back to sign in</a>`);
      }
    };
  } catch (err) {
    render('Something went wrong', 'Failed to load invitation details.',
      `<div style="font-size:15px;line-height:1.7;color:#6B7280;margin-bottom:16px">${esc(err.message)}</div>
       <a class="ns-btn ns-btn-lg" href="login.html">Back to sign in</a>`);
  }
}

async function completeInviteAcceptance(userId, email, inviteToken, propertyId) {
  try {
    // Accept the invitation
    const result = await rpc('accept_invite', {
      p_token: inviteToken,
      p_user_id: userId,
      p_email: email
    });
    
    if (result?.success) {
      sessionStorage.removeItem('ns.invite_token');
      sessionStorage.removeItem('ns.invite_property_id');
      sessionStorage.removeItem('ns.invite_role');
      
      // Set property and redirect to dashboard
      localStorage.setItem('ns.property', propertyId);
      setTimeout(() => { location.replace('dashboard.html'); }, 500);
    } else {
      throw new Error(result?.message || 'Failed to accept invitation');
    }
  } catch (err) {
    render('Invitation setup failed', 'Could not complete your team membership.',
      `<div style="font-size:15px;line-height:1.7;color:#6B7280;margin-bottom:16px">${esc(err.message)}</div>
       <a class="ns-btn ns-btn-lg" href="login.html">Back to sign in</a>`);
  }
}

function accountStep() {
  render('Start your 7-day free trial', 'No card needed. Takes about 2 minutes.', `
    <div style="display:flex;flex-direction:column;gap:16px">
      ${input('name', 'Your name', 'autocomplete="name" maxlength="80"')}
      ${input('email', 'Email', `type="email" autocomplete="email" value="${esc(param('email') || '')}"`)}
      ${input('pw', 'Password', 'type="password" autocomplete="new-password" minlength="10"')}
      <div class="ns-help" style="margin-top:-8px">At least 10 characters.</div>
      <label class="ns-signup-consent">
        <input type="checkbox" id="agree">
        <span>I agree to the <a href="${MARKETING_URL}/terms.html" target="_blank" rel="noopener">Terms of Service</a> and <a href="${MARKETING_URL}/privacy.html" target="_blank" rel="noopener">Privacy Policy</a>, and to handle my guests’ data responsibly.</span>
      </label>
      ${errBox}
      <button type="button" class="ns-btn ns-btn-lg" id="go">Create account</button>
      <div style="font-size:14px;color:#6B7280;text-align:center">Already have an account? <a href="login.html" style="font-weight:700">Sign in</a></div>
    </div>`);
  $('#go').onclick = async (e) => {
    const name = $('#name').value.trim(); const email = $('#email').value.trim(); const pw = $('#pw').value;
    if (name.length < 2) return fail('Please enter your name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('Please enter a valid email.');
    if (pw.length < 10) return fail('Password must be at least 10 characters.');
    if (!$('#agree').checked) return fail('Please tick the box to continue.');
    e.target.disabled = true;
    const { data, error } = await sb.auth.signUp({ email, password: pw,
      options: { data: { name }, emailRedirectTo: SITE_URL + '/signup.html?step=property' } });
    if (error) return fail(/registered|exists/i.test(error.message) ? 'An account with this email already exists. Please sign in.' : error.message);
    if (data.session) return propertyStep(data.session);
    render('Check your email', `We sent a confirmation link to <b>${esc(email)}</b>.`,
      `<div style="font-size:15px;line-height:1.7;color:#6B7280">Open it on this device to finish setting up your property. It can take a minute to arrive — check spam too.</div>
       <a class="ns-btn-ghost ns-btn-lg" href="login.html" style="height:48px">Back to sign in</a>`);
  };
}

function propertyStep(session) {
  const name = session.user.user_metadata?.name || '';
  render('Set up your property', 'Your 7-day free trial starts now.', `
    <div style="display:flex;flex-direction:column;gap:16px">
      ${input('pname', 'Property name', 'maxlength="120" placeholder="e.g. Blue Door Hostel"')}
      <div class="ns-field"><label for="kind">Type</label><select class="ns-input" id="kind">
        <option value="hostel">Hostel</option><option value="hostel" data-pg>PG / Co-living (beds, monthly rent)</option><option value="homestay">Homestay</option><option value="hotel">Hotel / guest house</option><option value="hotel" data-resort>Resort</option><option value="hotel" data-resort data-venue>Pool, huts &amp; events venue</option></select></div>
      ${input('city', 'City', 'autocomplete="address-level2" maxlength="80"')}
      ${input('phone', 'Phone (optional)', 'type="tel" autocomplete="tel" maxlength="20"')}
      ${input('oname', 'Your name', `value="${esc(name)}" maxlength="80"`)}
      ${errBox}
      <button type="button" class="ns-btn ns-btn-lg" id="go">Start free trial</button>
      <button type="button" class="ns-btn-ghost" id="out" style="align-self:center">Use a different account</button>
    </div>`);
  $('#out').onclick = async () => { await sb.auth.signOut(); location.replace('signup.html'); };
  $('#go').onclick = async (e) => {
    if ($('#pname').value.trim().length < 2) return fail('Please enter your property name.');
    e.target.disabled = true;
    try {
      const r = await rpc('create_my_property', { p: { name: $('#pname').value, kind: $('#kind').value, city: $('#city').value,
        phone: $('#phone').value, owner_name: $('#oname').value } });
      localStorage.setItem('ns.property', r.property_id);
      if ($('#kind').selectedOptions[0]?.hasAttribute('data-pg')) await rpc('pg_set_mode', { p_property: r.property_id, p_on: true }).catch(() => {});   // PG / co-living (031)
      if ($('#kind').selectedOptions[0]?.hasAttribute('data-resort')) await rpc('resort_set_mode', { p_property: r.property_id, p_on: true }).catch(() => {});   // resort (034)
      if ($('#kind').selectedOptions[0]?.hasAttribute('data-venue')) {   // pool + huts + events starter: pool passes and workshops, huts come in setup
        markVenue(r.property_id);
        for (const p of VENUE_DAY_PASSES) await rpc('dayout_package_save', { p_property: r.property_id, p }).catch(() => {});
        for (const a of [...VENUE_ACTIVITIES, ...VENUE_EVENTS]) await rpc('activity_save', { p_property: r.property_id, p: a }).catch(() => {});
      }
      location.replace('setup.html');
    } catch (err) { fail(err.message); }
  };
}
