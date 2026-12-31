import { housekeepingPrice } from '../housekeeping-price.js';
import { hostExtras, isResort, isHomestay, ymd, W, GST_STATES, openPlatformInvoice, SITE_URL, FUNCTIONS_URL, PERMS, PERM_LOCKED, permDefault, page, DEMO, rpc, q, sb, content, esc, rupees, toPaise, field, options, modal, confirmDialog, toast, ROLE_LABEL, fmtDayTime, fmtDate, avatar, pill, upiLink, qrDataUrl, $, $$ } from '../core.js';
import { mountGuideCard, mountMealPlansCard } from './homestay.js';   // homestays (033)
import { mountResortSettings } from './resort.js';            // resorts (034)
import { changeBranchAccess } from '../team-access.js';
import AuthService from '../auth-service.js';

const ROLE_PILL = { owner: 'navy', manager: 'green', front_desk: 'blue', accountant: 'amber' };
const TABS = ['property', 'team', 'rooms', 'notifications', 'billing', 'account'];
const STATE = { trial: ['Free trial', 'blue'], active: ['Active', 'green'], grace: ['Payment due', 'amber'], expired: ['Ended', 'red'], complimentary: ['Free — complimentary', 'green'], suspended: ['Suspended', 'red'] };

page('settings', async (ctx) => {
  const owner = ctx.can('owner');
  const tabsRow = $$('.ns-main > div').find((d) => /Users & roles/.test(d.textContent) && d.children.length === 4);
  const tabEls = tabsRow ? [...tabsRow.children] : [];
  if (tabsRow && tabEls.length === 4) {                 // add Billing and My account next to the design's four
    for (const label of ['Billing', 'My account']) { const t = tabEls[0].cloneNode(false); t.textContent = label; tabsRow.appendChild(t); tabEls.push(t); }
  }
  const styles = tabEls.map((t) => t.getAttribute('style') || '');
  const onStyle = styles.find((s) => /#1C9A6C|border-bottom:2px solid #1/i.test(s)) || styles[1] || '';
  const offStyle = styles.find((s) => s !== onStyle) || '';
  if (tabsRow) tabsRow.setAttribute('role', 'tablist');
  tabEls.forEach((t, i) => {
    t.setAttribute('role', 'tab'); t.tabIndex = 0; t.style.cursor = 'pointer'; t.dataset.tab = TABS[i];
    t.addEventListener('click', () => show(TABS[i]));
    t.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(TABS[i]); } });
  });

  async function show(tab) {
    if (!TABS.includes(tab)) tab = 'property';
    tabEls.forEach((t) => {
      const on = t.dataset.tab === tab;
      t.setAttribute('style', (on ? onStyle : offStyle) + ';cursor:pointer');
      t.setAttribute('aria-selected', on);
    });
    history.replaceState(null, '', '?tab=' + tab);
    content('<div class="ns-card ns-empty">Loading…</div>', 'padding:var(--sp-page-y) var(--sp-page-x);display:flex;flex-direction:column;gap:var(--sp-gap);');
    try { await VIEWS[tab](); } catch (e) { content(`<div class="ns-card ns-empty">${esc(e.message)}</div>`); }
  }

  const VIEWS = {
    // ------------------------------------------------------------ Property details
    async property() {
      const p = await q(sb.from('properties').select('*').eq('id', ctx.property_id).single());
      content(`
        <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:20px">
          <div class="ns-card" style="display:flex;flex-direction:column;gap:14px" id="prop">
            <div class="ns-h3">Property details</div>
            ${field('Property name', `<input class="ns-input" name="name" value="${esc(p.name)}">`)}
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
              ${field('Timezone', '<input class="ns-input" value="Asia/Kolkata (GMT+5:30)" disabled>')}
              ${field('Area / address', `<input class="ns-input" name="address" value="${esc(p.address || '')}">`)}
              ${field('City', `<input class="ns-input" name="city" value="${esc(p.city || '')}">`)}
              ${field('Phone', `<input class="ns-input" name="phone" value="${esc(p.phone || '')}">`)}
              ${field('Email', `<input class="ns-input" type="email" name="email" value="${esc(p.email || '')}">`)}
              ${field('Default check-in', `<input class="ns-input" type="time" name="checkin_time" value="${esc(p.checkin_time.slice(0, 5))}">`)}
              ${field('Default check-out', `<input class="ns-input" type="time" name="checkout_time" value="${esc(p.checkout_time.slice(0, 5))}">`)}
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="ns-btn" id="save">Save changes</button>
              ${DEMO ? '<button type="button" class="ns-btn-danger" id="reset-demo">Reset demo data</button>' : ''}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:20px" id="prop2">
            <div class="ns-card" style="display:flex;flex-direction:column;gap:12px">
              <div class="ns-h3">Payments</div>
              ${field('Your UPI ID', `<input class="ns-input" name="upi_id" value="${esc(p.upi_id || '')}" placeholder="yourname@okaxis">`,
                'Guests scan a QR on the booking and pay straight to this UPI ID. No gateway fees.')}
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button type="button" class="ns-btn" id="save-upi">Save UPI ID</button>
                <span class="ns-muted" id="upi-state" style="font-size:12.5px">${p.upi_id ? '✓ Saved' : 'Not set yet'}</span></div>
            </div>
            <div class="ns-card" style="display:flex;flex-direction:column;gap:12px">
              <div class="ns-h3">Privacy</div>
              ${field('Delete ID photos after (days)', `<input class="ns-input" type="number" min="1" max="3650" name="id_doc_retention_days" value="${p.id_doc_retention_days}">`,
                'Counted from the guest’s last check-out.')}
              <button type="button" class="ns-btn-ghost" id="save-privacy" style="align-self:flex-start">Save</button>
            </div>
          </div>
        </div>`);
      $('#save').onclick = async (e) => {
        const v = Object.fromEntries($$('#prop [name], #prop2 [name]').map((i) => [i.name, i.value.trim() || null]));
        v.id_doc_retention_days = parseInt(v.id_doc_retention_days, 10) || 180;
        if (!v.name) return toast('Property name can’t be empty.', { error: true });
        e.target.disabled = true;
        try {
          await q(sb.from('properties').update(v).eq('id', ctx.property_id));
          toast('Saved.');
        }
        catch (err) { toast(/upi_id/.test(err.message) ? 'That UPI ID doesn’t look right (e.g. name@okaxis).' : err.message, { error: true }); }
        finally { e.target.disabled = false; }
      };
      // each card can be saved on its own
      const upiIn = $('#prop2 [name=upi_id]');
      upiIn.addEventListener('input', () => { $('#upi-state').textContent = upiIn.value.trim() === (p.upi_id || '') ? (p.upi_id ? '✓ Saved' : 'Not set yet') : 'Not saved yet'; });
      $('#save-upi').onclick = async (e) => {
        const upi = upiIn.value.trim().replace(/\s+/g, '');
        if (upi && !/^[A-Za-z0-9._-]{2,255}@[A-Za-z]{2,64}$/.test(upi)) return toast('That UPI ID doesn’t look right — it looks like name@okaxis or 9840012345@ybl.', { error: true });
        e.target.disabled = true;
        try { await q(sb.from('properties').update({ upi_id: upi || null }).eq('id', ctx.property_id)); p.upi_id = upi || null; upiIn.value = upi;
          $('#upi-state').textContent = upi ? '✓ Saved' : 'Not set yet'; toast(upi ? `UPI ID saved — guests will pay to ${upi}.` : 'UPI ID removed.'); }
        catch (err) { toast(/upi_id/.test(err.message) ? 'That UPI ID doesn’t look right (e.g. name@okaxis).' : err.message, { error: true }); }
        finally { e.target.disabled = false; }
      };
      $('#save-privacy').onclick = async (e) => {
        const days = parseInt($('#prop2 [name=id_doc_retention_days]').value, 10);
        if (!(days >= 1 && days <= 3650)) return toast('Enter 1 to 3650 days.', { error: true });
        e.target.disabled = true;
        try { await q(sb.from('properties').update({ id_doc_retention_days: days }).eq('id', ctx.property_id)); toast(`Saved — ID photos are deleted ${days} days after check-out.`); }
        catch (err) { toast(err.message, { error: true }); } finally { e.target.disabled = false; }
      };
      moreCards(ctx, p);
      if (hostExtras()) await mountGuideCard(ctx).catch(() => {});   // homestay: house guide for guests (033)
      $('#reset-demo')?.addEventListener('click', async () => {
        if (await confirmDialog('Reset demo data', 'Start again with fresh sample bookings? Changes you made in the demo will be cleared.', { confirmLabel: 'Reset' })) { sb.reset(); location.reload(); }
      });
    },

    // ------------------------------------------------------------ Users & roles
    async team() {
      const members = await rpc('list_members', { p_property: ctx.property_id });
      content(`
        ${owner ? '<section class="st-cross-team" aria-label="Team across properties"><div class="ns-card ns-empty">Loading team across properties…</div></section>' : ''}
        <div style="display:grid;grid-template-columns:1.6fr 1fr;gap:20px">
          <div class="ns-card" style="padding:0;overflow:hidden">
            <div style="padding:18px 20px;display:flex;justify-content:space-between;align-items:center;gap:10px">
              <div><div class="ns-h3">Team members</div><div class="ns-muted">${members.length} people have access to ${esc(ctx.property_name)}</div></div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">${!DEMO ? '<button type="button" class="ns-btn-ghost" id="signout-all">Sign out on all devices</button>' : ''}
          ${owner ? '<button type="button" class="ns-btn" id="invite">+ Invite member</button>' : ''}</div></div>
            <div style="overflow-x:auto"><table class="ns-table" style="min-width:520px"><thead><tr><th>Name</th><th>Role</th><th>Last active</th><th></th></tr></thead><tbody>
              ${members.map((m) => `<tr><td><div style="display:flex;gap:10px;align-items:center">${avatar(m.display_name || m.email)}<div>
                  <div style="font-weight:700">${esc(m.display_name || m.email)}${m.user_id === ctx.user.id ? ' (you)' : ''}</div><div class="ns-muted" style="font-size:11px">${esc(m.email || '')}</div></div></div></td>
                <td>${pill(ROLE_LABEL[m.role], ROLE_PILL[m.role])}</td>
                <td class="ns-muted">${m.last_seen_at ? fmtDayTime(m.last_seen_at) : 'Invited · never signed in'}</td>
                <td style="white-space:nowrap">${owner && m.user_id !== ctx.user.id ? `
                  <button type="button" class="ns-btn-ghost" style="height:30px;font-size:12px" data-role="${esc(m.user_id)}">Edit</button>
                  <button type="button" class="ns-btn-danger" style="height:30px;font-size:12px" data-remove="${esc(m.user_id)}">Remove</button>` : ''}</td></tr>`).join('')}
            </tbody></table></div>
          </div>
          <div class="ns-card-dark" style="display:flex;flex-direction:column;gap:10px;align-self:start">
            <div class="ns-h3" style="color:#FBF3DE">Role permissions</div>
            ${[['Owner', 'everything, incl. team and settings'], ['Manager', 'bookings, rooms & rates, payments, reports'],
              [ROLE_LABEL.front_desk, 'check-in/out, bookings, guest profiles, payments'], ['Accountant', 'payments & reports, read-only elsewhere; no guest ID data']]
              .map(([r, d]) => `<div style="font-size:12.5px;color:#AEB6C9;line-height:1.5"><b style="color:#FBF3DE">${r}</b> — ${d}</div>`).join('')}
          </div>
        </div>`);
      const byId = Object.fromEntries(members.map((m) => [m.user_id, m]));
      const memberDialog = (m) => modal({
        title: m ? `Edit ${m.display_name || m.email}` : 'Invite team member',
        body: `${!m && DEMO ? '<div class="ns-demo-hint">Demo mode: the invitation is created for the sample team only — no email is sent.</div>' : ''}
          ${field('Name', `<input class="ns-input" name="name" value="${esc(m?.display_name || '')}">`)}
          ${field('Email', `<input class="ns-input" type="email" name="email" value="${esc(m?.email || '')}" ${m ? 'disabled' : ''}>`)}
          ${field('Role', `<select class="ns-input" name="role">${options(Object.entries(ROLE_LABEL), m?.role || 'front_desk')}</select>`)}`,
        actions: [{ label: 'Cancel' }, { label: m ? 'Save' : 'Send invite', kind: 'primary', onClick: async (el) => {
          const v = (n) => el.querySelector(`[name=${n}]`).value.trim();
          try {
            const result = await rpc('invite_member', { p_property: ctx.property_id, p_email: v('email'), p_role: v('role'), p_name: v('name') });
            if (result?.type === 'direct_add') {
              toast('Member added (they already have an account).');
            } else if (result?.type === 'invite_sent') {
              toast('Invitation sent to ' + v('email') + '. They can now sign up and join your team.');
            } else {
              toast(result?.message || (m ? 'Saved.' : 'Invitation sent.'));
            }
            show('team');
          } catch (err) {
            toast(err.message || 'Failed to send invitation', { error: true });
          }
        } }],
      });
      $('#invite')?.addEventListener('click', () => memberDialog(null));
      if (owner) mountCrossPropertyTeam(ctx, () => memberDialog(null), () => show('team'));
      permsCard(ctx);
      $('#signout-all')?.addEventListener('click', async () => {
        if (!await confirmDialog('Sign out on all devices', 'You’ll be signed out everywhere — this computer, your phone and any other device. Staff accounts are not affected.', { confirmLabel: 'Sign out everywhere' })) return;
        await sb.auth.signOut({ scope: 'global' }).catch(() => sb.auth.signOut());
        await AuthService.clearCredentials().catch(() => {});
        location.replace('login.html');
      });
      $$('[data-role]').forEach((b) => b.onclick = () => memberDialog(byId[b.dataset.role]));
      $$('[data-remove]').forEach((b) => b.onclick = async () => {
        const m = byId[b.dataset.remove];
        if (!await confirmDialog('Remove access', `Remove ${m.display_name || m.email}? They won’t be able to sign in to this property.`, { confirmLabel: 'Remove', danger: true })) return;
        try { await rpc('remove_member', { p_property: ctx.property_id, p_user: m.user_id }); toast('Removed.'); show('team'); }
        catch (err) { toast(err.message, { error: true }); }
      });
    },

    // ------------------------------------------------------------ Room types & pricing
    async rooms() {
      const rooms = await rpc('bed_board', { p_property: ctx.property_id });
      content(`
        <div class="ns-card" style="padding:0;overflow:hidden">
          <div style="padding:18px 20px;display:flex;justify-content:space-between;align-items:center;gap:10px">
            <div>${ctx.isPg ? '<div class="ns-h3">Rooms & monthly rent</div><div class="ns-muted">Monthly rent per bed — filled in when you move a tenant in. A tenant’s own rent is changed on Tenants & rent.</div>'
              : `<div class="ns-h3">Room types & pricing</div><div class="ns-muted">Nightly rate per ${W.unit}. Changes apply to new bookings.</div>`}</div>
            <a class="ns-btn-ghost" href="rooms.html">Manage ${W.setup.toLowerCase()} →</a></div>
          <div style="overflow-x:auto"><table class="ns-table" style="min-width:560px"><thead><tr><th>Room type</th><th>${W.Unit}</th>${W.kind === 'homestay' ? '' : '<th>Type</th>'}<th>${ctx.isPg ? 'Rent / month (₹)' : 'Rate / night (₹)'}</th><th>In use</th></tr></thead><tbody>
            ${rooms.flatMap((r) => r.beds.map((b, i) => `<tr data-bed="${esc(b.id)}">
              <td style="font-weight:700">${i === 0 ? esc(r.name) + `<div class="ns-muted" style="font-weight:500">${esc(r.description || '')}</div>` : ''}</td>
              <td>${esc(b.label)}</td>${W.kind === 'homestay' ? '' : `<td class="ns-muted">${esc(b.position[0].toUpperCase() + b.position.slice(1))}</td>`}
              <td><input class="ns-input" name="rate" inputmode="decimal" value="${b.rate_paise / 100}" style="height:36px;width:110px" aria-label="Rate for ${esc(b.label)}" data-was="${b.rate_paise}"></td>
              <td><input type="checkbox" name="active" ${b.is_active ? 'checked' : ''} style="width:16px;height:16px;accent-color:#1C9A6C" aria-label="${esc(b.label)} in use" data-was="${b.is_active}"></td></tr>`)).join('')}
          </tbody></table></div>
          <div style="padding:16px 20px;border-top:1px solid #F3EFE1;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
            <div class="ns-muted" id="avg"></div><button type="button" class="ns-btn" id="save-rates">${ctx.isPg ? 'Save rents' : 'Save pricing'}</button></div>
        </div>`);
      const avg = () => {
        const rates = $$('[name=rate]').map((i) => toPaise(i.value)).filter((x) => x >= 0);
        $('#avg').textContent = rates.length ? `Average ${rupees(rates.reduce((a, b) => a + b, 0) / rates.length)} per ${W.unit} · full house ${rupees(rates.reduce((a, b) => a + b, 0))} ${ctx.isPg ? 'a month' : 'per night'}` : '';
      };
      $$('[name=rate]').forEach((i) => i.addEventListener('input', avg)); avg();
      $('#save-rates').onclick = async (e) => {
        e.target.disabled = true;
        try {
          let n = 0;
          for (const tr of $$('tr[data-bed]')) {
            const rate = toPaise(tr.querySelector('[name=rate]').value);
            const active = tr.querySelector('[name=active]').checked;
            if (!(rate >= 0)) throw new Error('Check the rates — numbers only.');
            if (String(rate) !== tr.querySelector('[name=rate]').dataset.was || String(active) !== tr.querySelector('[name=active]').dataset.was) {
              await q(sb.from('beds').update({ rate_paise: rate, is_active: active }).eq('id', tr.dataset.bed)); n++;
            }
          }
          toast(n ? `Saved ${n} change${n > 1 ? 's' : ''}.` : 'Nothing changed.'); if (n) show('rooms');
        } catch (err) { toast(err.message, { error: true }); } finally { e.target.disabled = false; }
      };
      await extrasCard(ctx);
      if (hostExtras()) await mountMealPlansCard(ctx).catch(() => {});   // homestay / resort: meal plans (033)
      if (isResort()) await mountResortSettings(ctx).catch(() => {});   // resort: stay packages, extra beds (034)
      if (!ctx.isPg) await priceRulesCard(ctx);           // seasonal / weekend nightly prices don't apply to PG rent
      if (!ctx.canManageRooms()) {
        $$('#save-rates, #x-save, #x-add, #x-suggest, [data-x-del], #pr-add, [data-pr-edit], [data-pr-del]').forEach((b) => b.remove());
        $$('.ns-content input, .ns-content select').forEach((i) => { i.disabled = true; });
        document.querySelector('.ns-content').insertAdjacentHTML('afterbegin', '<div class="ns-demo-hint">View only — your role can’t change rooms, beds or prices.</div>');
      }
    },

    // ------------------------------------------------------------ Billing (subscription)
    async billing() {
      const b = await rpc('billing_info', { p_property: ctx.property_id });
      const a = b.access; const [label, color] = STATE[a.state] || [a.state, 'grey'];
      const plans = b.plans; const payable = plans.filter((x) => !x.is_quote);
      let chosen = payable.find((x) => x.id === a.plan_id) || payable[payable.length - 1] || null;
      let coupon = null;                                                            // { code, plan, amount_paise }
      const KIND = { hostel: 'hostels & PGs', hotel: 'hotels', homestay: 'homestays' };
      const tierNote = `Prices for ${KIND[b.kind] || 'your property'} · you have ${b.units} ${b.units === 1 ? W.unit : W.units}`;
      const contact = b.pay_to?.support_whatsapp ? `https://wa.me/${String(b.pay_to.support_whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent('Hi, I’d like a quote for TheNammaStay for ' + ctx.property_name)}`
        : b.pay_to?.support_email ? `mailto:${b.pay_to.support_email}?subject=${encodeURIComponent('TheNammaStay quote — ' + ctx.property_name)}` : null;
      const owner = ctx.can('owner'); const upi = b.pay_to?.upi_id;
      const until = a.state === 'trial' ? `Trial ends ${fmtDate(a.trial_ends_at)}` : a.state === 'active' ? `Paid until ${fmtDate(a.paid_until)}`
        : a.state === 'complimentary' ? 'No payment needed' : `Ended ${fmtDate(a.ends_at)}`;
      const HIST = { pending: ['Waiting for confirmation', 'amber'], approved: ['Confirmed', 'green'], rejected: ['Not confirmed', 'red'] };
      content(`
        <div style="display:grid;grid-template-columns:1fr 1.4fr;gap:20px">
          <div class="ns-card" style="display:flex;flex-direction:column;gap:12px;align-self:start">
            <div class="ns-h3">Your TheNammaStay plan</div>
            <div>${pill(label, color)}</div>
            <div style="font-family:'Sora',sans-serif;font-size:24px;font-weight:800">${a.days_left != null ? `${a.days_left} day${a.days_left === 1 ? '' : 's'} left` : esc(label)}</div>
            <div class="ns-muted" style="font-size:13.5px">${esc(until)}</div>
            ${a.pending_payment ? '<div class="ns-demo-hint">We’ve received your payment details and will confirm shortly. You can keep using TheNammaStay meanwhile.</div>' : ''}
            ${a.state === 'expired' ? '<div class="ns-error">New bookings are paused. Your data is safe — renew below to continue.</div>' : ''}
            <div class="ns-muted" style="font-size:12.5px;line-height:1.6">One flat price per property for the core plan, with unlimited staff and bookings. Housekeeping is optional at ${housekeepingPrice().text}/month.
              ${b.pay_to?.support_whatsapp || b.pay_to?.support_email ? `<br>Questions? ${b.pay_to.support_whatsapp ? `<a href="https://wa.me/${esc(b.pay_to.support_whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener" style="font-weight:700">WhatsApp us</a>` : ''} ${b.pay_to.support_email ? `<a href="mailto:${esc(b.pay_to.support_email)}" style="font-weight:700">${esc(b.pay_to.support_email)}</a>` : ''}` : ''}</div>
          </div>
          <div class="ns-card" style="display:flex;flex-direction:column;gap:16px">
            ${a.state === 'complimentary' ? '<div class="ns-h3">Your core plan has complimentary access — no plan payment is needed. Housekeeping is optional at ' + housekeepingPrice().text + '/month.</div>' : `
            <div><div class="ns-h3">${a.state === 'active' ? 'Renew or extend' : 'Choose a plan'}</div><div class="ns-muted" style="margin-top:4px">${esc(tierNote)}</div></div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px" id="plans">
              ${plans.map((x) => x.is_quote ? `<div class="ns-plan" style="cursor:default">
                <b style="font-size:15px">${esc(x.name)}</b><span class="price" style="font-size:22px">Custom</span>
                <span class="ns-muted">${esc(x.description || '')}</span>
                ${contact ? `<a class="ns-btn-ghost" style="height:34px;font-size:12px" href="${esc(contact)}" target="_blank" rel="noopener">Contact us for a quote</a>` : ''}</div>`
                : `<button type="button" class="ns-plan${x.id === chosen?.id ? ' is-on' : ''}" data-plan="${esc(x.id)}">
                <b style="font-size:15px">${esc(x.name)}</b>
                <span class="price">${rupees(x.price_paise)} <small>/ ${x.period_months === 1 ? 'month' : x.period_months === 12 ? 'year' : x.period_months + ' months'}</small></span>
                <span class="ns-muted">${esc(x.description || '')}</span></button>`).join('')}
            </div>
            ${!payable.length ? '<div class="ns-demo-hint">Your property is priced on request — tap “Contact us for a quote” above.</div>' : !owner ? '<div class="ns-muted">Only the property owner can make payments.</div>' : !upi ? '<div class="ns-demo-hint">Online payment details aren’t set up yet. Please contact TheNammaStay support.</div>' : `
            <div class="cp-row"><input class="ns-input" id="coupon" placeholder="Have a coupon code?" maxlength="20" style="text-transform:uppercase" autocomplete="off">
              <button type="button" class="ns-btn-ghost" id="coupon-apply">Apply</button><span id="coupon-msg" class="ns-muted" style="font-size:12.5px"></span></div>
            <div style="display:grid;grid-template-columns:auto 1fr;gap:16px;align-items:center;border-top:1px solid #F0EBDB;padding-top:16px">
              <div id="qr-box" style="width:170px;height:170px;border:1px solid #F0EBDB;border-radius:12px;display:flex;align-items:center;justify-content:center;background:#fff"><img id="qr" alt="UPI QR code" width="160" height="160"></div>
              <div style="display:flex;flex-direction:column;gap:8px;min-width:0">
                <div style="font-size:13.5px;line-height:1.6"><b>1.</b> Pay <b id="amt"></b> to <b>${esc(upi)}</b> (${esc(b.pay_to.payee_name)}) — scan the QR or <a id="upi-open" style="font-weight:700">open your UPI app</a>.</div>
                <div style="font-size:13.5px"><b>2.</b> Enter the 12-digit UPI transaction ID (UTR) below.</div>
                <input class="ns-input" id="utr" placeholder="e.g. 412345678901" autocomplete="off" inputmode="numeric" maxlength="35">
                <button type="button" class="ns-btn" id="submit-pay">I’ve paid — submit for confirmation</button>
              </div>
            </div>`}`}
          </div>
        </div>
        ${b.history.length ? `<div class="ns-card" style="padding:0;overflow:hidden"><div class="ns-h3" style="padding:18px 20px">Payment history</div>
          <div style="overflow-x:auto"><table class="ns-table" style="min-width:600px"><thead><tr><th>Submitted</th><th>Plan</th><th>Amount</th><th>UTR</th><th>Status</th><th>Covers</th></tr></thead><tbody>
          ${b.history.map((h) => `<tr><td>${fmtDayTime(h.submitted_at)}</td><td>${esc((plans.find((x) => x.id === h.plan_id) || { name: h.plan_id }).name)}</td>
            <td style="font-weight:700">${rupees(h.amount_paise)}</td><td class="ns-muted">${esc(h.utr)}</td><td>${pill(...HIST[h.status])}${h.review_note ? `<div class="ns-muted">${esc(h.review_note)}</div>` : ''}</td>
            <td class="ns-muted">${h.period_end ? `${fmtDate(h.period_start)} – ${fmtDate(h.period_end)}` : '—'}</td></tr>`).join('')}
          </tbody></table></div></div>` : ''}`);

      const draw = async () => {
        if (!$('#qr') || !chosen) return;
        const due = coupon && coupon.plan === chosen.id ? coupon.amount_paise : chosen.price_paise;
        $('#amt').innerHTML = due !== chosen.price_paise ? `${rupees(due)} <s class="ns-muted" style="font-weight:600">${rupees(chosen.price_paise)}</s>` : rupees(due);
        const link = upiLink({ upiId: upi, payee: b.pay_to.payee_name, amountPaise: due, note: `TheNammaStay ${ctx.property_name}`.slice(0, 40) });
        $('#upi-open').href = link;
        const url = await qrDataUrl(link);
        if (url) $('#qr').src = url; else $('#qr-box').hidden = true;
      };
      $$('[data-plan]').forEach((p) => p.onclick = () => {
        chosen = payable.find((x) => x.id === p.dataset.plan);
        $$('[data-plan]').forEach((x) => x.classList.toggle('is-on', x === p)); draw();
      });
      $('#coupon-apply')?.addEventListener('click', async () => {
        const code = $('#coupon').value.trim().toUpperCase(); const msg = $('#coupon-msg');
        if (!code) { coupon = null; msg.textContent = ''; draw(); return; }
        try { const r = await rpc('check_coupon', { p_property: ctx.property_id, p_plan: chosen.id, p_code: code });
          coupon = { code: r.code, plan: chosen.id, amount_paise: r.amount_paise }; msg.innerHTML = `<b style="color:#157A56">✓ ${esc(r.code)}: ${rupees(r.discount_paise)} off</b>`; draw(); }
        catch (e) { coupon = null; msg.innerHTML = `<span style="color:#B23A3A">${esc(e.message)}</span>`; draw(); }
      });
      $('#submit-pay')?.addEventListener('click', async (e) => {
        const utr = $('#utr').value.replace(/\s/g, '');
        if (!/^[0-9A-Za-z]{6,35}$/.test(utr)) return toast('Enter the UPI transaction ID (UTR) from your payment app.', { error: true });
        e.target.disabled = true;
        try { await rpc('submit_subscription_payment', coupon && coupon.plan === chosen.id
            ? { p_property: ctx.property_id, p_plan: chosen.id, p_utr: utr, p_coupon: coupon.code } : { p_property: ctx.property_id, p_plan: chosen.id, p_utr: utr }); toast('Thanks! We’ll confirm your payment shortly.'); show('billing'); }
        catch (err) { toast(err.message, { error: true }); e.target.disabled = false; }
      });
      draw();
      billingExtras(ctx);
    },

    // ------------------------------------------------------------ My account (password, email, devices)
    async account() {
      const email = ctx.user.email;
      content(`
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
          <div class="ns-card" style="display:flex;flex-direction:column;gap:12px" id="pw-card">
            <div class="ns-h3">Change password</div>
            <div class="ns-muted">Signed in as <b>${esc(email)}</b></div>
            ${field('Current password', '<input class="ns-input" type="password" name="cur" autocomplete="current-password">')}
            ${field('New password', '<input class="ns-input" type="password" name="new1" autocomplete="new-password" minlength="10">', 'At least 10 characters. Don’t reuse a password from another site.')}
            ${field('Type the new password again', '<input class="ns-input" type="password" name="new2" autocomplete="new-password">')}
            <button type="button" class="ns-btn" id="save-pw" style="align-self:flex-start">Change password</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:20px">
            <div class="ns-card" style="display:flex;flex-direction:column;gap:12px">
              <div class="ns-h3">Change email</div>
              ${field('New email', '<input class="ns-input" type="email" name="new-email" autocomplete="email">', 'We send a confirmation link to the new address. Your email changes after you click it.')}
              <button type="button" class="ns-btn-ghost" id="save-email2" style="align-self:flex-start">Change email</button>
            </div>
            <div class="ns-card" style="display:flex;flex-direction:column;gap:10px">
              <div class="ns-h3">Devices</div>
              <div class="ns-muted">Signed in on a phone or computer you no longer use? Sign out everywhere.</div>
              <button type="button" class="ns-btn-ghost" id="signout-all2" style="align-self:flex-start">Sign out on all devices</button>
            </div>
          </div>
        </div>`);
      $('#save-pw').onclick = async (e) => {
        const v = (n) => $(`#pw-card [name=${n}]`).value;
        if (!v('cur')) return toast('Enter your current password.', { error: true });
        if (v('new1').length < 10) return toast('The new password needs at least 10 characters.', { error: true });
        if (v('new1') !== v('new2')) return toast('The two new passwords don’t match.', { error: true });
        if (v('new1') === v('cur')) return toast('Choose a password different from the current one.', { error: true });
        e.target.disabled = true;
        try {
          const chk = await sb.auth.signInWithPassword({ email, password: v('cur') });   // confirm it's really you
          if (chk.error) throw new Error('Your current password is not correct.');
          const { error } = await sb.auth.updateUser({ password: v('new1') });
          if (error) throw new Error(error.message);
          $$('#pw-card input').forEach((i) => { i.value = ''; });
          toast('Password changed. Use the new one next time you sign in.');
        } catch (err) { toast(err.message, { error: true }); } finally { e.target.disabled = false; }
      };
      $('#save-email2').onclick = async (e) => {
        const ne = $('[name=new-email]').value.trim();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ne)) return toast('Enter a valid email address.', { error: true });
        e.target.disabled = true;
        try {
          const { error } = await sb.auth.updateUser({ email: ne });
          if (error) throw new Error(error.message);
          toast(`Check ${ne} for a confirmation link. Your email changes after you click it.`, { ms: 7000 });
        } catch (err) { toast(err.message, { error: true }); } finally { e.target.disabled = false; }
      };
      $('#signout-all2').onclick = async () => {
        if (!await confirmDialog('Sign out on all devices', 'You’ll be signed out everywhere, including this device.', { confirmLabel: 'Sign out everywhere' })) return;
        await sb.auth.signOut({ scope: 'global' }).catch(() => sb.auth.signOut());
        await AuthService.clearCredentials().catch(() => {});
        location.replace('login.html');
      };
    },

    // ------------------------------------------------------------ Notifications
    async notifications() {
      const [p, recent, deleted] = await Promise.all([
        q(sb.from('properties').select('*').eq('id', ctx.property_id).single()),
        q(sb.from('notifications').select('title, body, booking_id, created_at, read_at').eq('property_id', ctx.property_id).order('created_at', { ascending: false }).limit(15)),
        rpc('list_deleted_bookings', { p_property: ctx.property_id, p_limit: 50 }).catch(() => []),
      ]);
      content(`
        <div style="display:grid;grid-template-columns:1fr 1.2fr;gap:20px">
          <div style="display:flex;flex-direction:column;gap:20px">
            <div class="ns-card" style="display:flex;flex-direction:column;gap:12px">
              <div class="ns-h3">Email alerts</div>
              ${field('Send new-booking alerts to', `<input class="ns-input" type="email" id="alert-email" value="${esc(p.email || '')}" placeholder="you@example.com">`,
                DEMO ? 'Demo mode: no emails are sent.' : 'Sent by the notify-booking function (see docs/GO-LIVE.md step 7).')}
              <button type="button" class="ns-btn" id="save-email" style="align-self:flex-start">Save</button>
            </div>
            <div class="ns-card" style="display:flex;flex-direction:column;gap:8px">
              <div class="ns-h3">In-app</div>
              <div class="ns-muted" style="font-size:13px;line-height:1.6">The bell in the menu lights up instantly for every new booking and every guest online check-in, for all staff at this property.</div>
              <div class="ns-muted" style="font-size:13px;line-height:1.6">Guests get a confirmation email with their online check-in link when “Email the booking confirmation” is ticked on a new booking.</div>
            </div>
          </div>
          <div class="ns-card" style="display:flex;flex-direction:column;gap:6px">
            <div style="display:flex;justify-content:space-between;align-items:center"><div class="ns-h3">Recent notifications</div>
              <button type="button" class="ns-btn-ghost" id="mark-read" style="height:32px">Mark all read</button></div>
            ${recent.map((n) => `<a class="ns-list-row" style="color:inherit" ${n.booking_id ? `href="booking-detail.html?id=${esc(n.booking_id)}"` : ''}>
                <div><div style="font-size:13px;font-weight:${n.read_at ? 600 : 800}">${esc(n.title)}</div><div class="ns-muted">${esc(n.body || '')}</div></div>
                <div class="ns-muted" style="white-space:nowrap">${fmtDayTime(n.created_at)}</div></a>`).join('') || '<div class="ns-empty">No notifications yet.</div>'}
          </div>
        </div>
        <div class="ns-card" style="padding:0;overflow:hidden;grid-column:1/-1" id="deleted-bookings">
          <div style="padding:18px 20px"><div class="ns-h3">Deleted bookings</div><div class="ns-muted">Bookings removed as mistakes — kept here for your records.</div></div>
          <div style="overflow-x:auto"><table class="ns-table" style="min-width:760px"><thead><tr><th>Deleted</th><th>Booking</th><th>Guest</th><th>Stay</th><th>Paid</th><th>Reason</th><th>By</th></tr></thead><tbody>
          ${deleted.map((x) => `<tr><td>${fmtDayTime(x.at)}</td><td style="font-weight:700">${esc(x.code)}</td><td>${esc(x.guest || '')}</td>
            <td class="ns-muted">${x.check_in_at ? fmtDayTime(x.check_in_at) + ' → ' + fmtDayTime(x.check_out_at) : ''}</td>
            <td>${x.paid_paise ? rupees(x.paid_paise) : '—'}</td><td>${esc(x.reason || '')}</td><td class="ns-muted">${esc(x.by || '')}</td></tr>`).join('')
            || '<tr><td colspan="7" class="ns-empty">No deleted bookings.</td></tr>'}
          </tbody></table></div>
        </div>`);
      $('#save-email').onclick = async () => {
        try { await q(sb.from('properties').update({ email: $('#alert-email').value.trim() || null }).eq('id', ctx.property_id)); toast('Saved.'); }
        catch (err) { toast(err.message, { error: true }); }
      };
      $('#mark-read').onclick = async () => { await rpc('mark_notifications_read', { p_property: ctx.property_id }); toast('All marked as read.'); show('notifications'); };
    },
  };

  await show(new URLSearchParams(location.search).get('tab') || 'property');
});

async function mountCrossPropertyTeam(ctx, invite, refresh) {
  const host = $('.st-cross-team');
  const branches = ctx.memberships.filter((m) => m.role === 'owner').map((m) => ({ id: m.property_id, name: m.property_name }));
  let team;
  try { team = await rpc('branch_team'); }
  catch (error) {
    if (host.isConnected) host.innerHTML = `<div class="ns-card st-team-error" role="alert">Could not load team across properties: ${esc(error.message)}</div>`;
    return;
  }
  if (!host.isConnected) return;
  const roles = [['', 'No access'], ['manager', 'Manager'], ['front_desk', 'Front desk'], ['accountant', 'Accountant']];
  host.innerHTML = `<div class="st-team-head"><div><h2>Team across properties</h2><p>One login per person, a role at each property.</p></div>
    <div class="st-team-actions"><a class="ns-btn-ghost" href="branches.html">All properties</a><button type="button" class="ns-btn" data-st-invite>+ Invite a person</button></div></div>
    <div class="st-team-scroll"><table class="st-team-table"><thead><tr><th scope="col">Person</th>${branches.map((b) => `<th scope="col">${esc(b.name)}</th>`).join('')}</tr></thead>
      <tbody><tr><th scope="row"><strong>${esc(ctx.name || 'Owner')}</strong><small>You</small></th>${branches.map(() => '<td><span class="st-team-owner">Owner</span></td>').join('')}</tr>
      ${team.map((person) => `<tr><th scope="row"><strong>${esc(person.name)}</strong>${person.email && person.email !== person.name ? `<small>${esc(person.email)}</small>` : ''}</th>${branches.map((branch) => {
    const role = (person.access || []).find((a) => a.property_id === branch.id)?.role || '';
    return `<td><select class="st-team-role${role ? ' has-access' : ''}" data-user="${esc(person.user_id)}" data-property="${esc(branch.id)}" data-cur="${esc(role)}" aria-label="${esc(person.name)} at ${esc(branch.name)}">${options(roles, role)}</select></td>`;
  }).join('')}</tr>`).join('')}</tbody></table></div>
    ${team.length ? '' : '<p class="st-team-empty">Invite a team member to give them access to your properties.</p>'}
    <div class="st-team-legend">${[['Owner', 'Everything, including billing, add-ons and adding properties'], ['Manager', 'Bookings, rooms and prices, payments, reports'], [ROLE_LABEL.front_desk, 'Check-in and out, bookings, guest profiles, payments'], ['Accountant', 'Payments and reports, read-only elsewhere; no guest ID data']]
    .map(([role, description]) => `<div><strong>${esc(role)}</strong><p>${esc(description)}</p></div>`).join('')}</div>`;
  host.querySelector('[data-st-invite]').addEventListener('click', invite);
  host.querySelectorAll('.st-team-role').forEach((select) => select.addEventListener('change', async () => {
    const person = team.find((p) => p.user_id === select.dataset.user);
    const branch = branches.find((b) => b.id === select.dataset.property);
    const controls = [...host.querySelectorAll('.st-team-role')];
    controls.forEach((control) => { control.disabled = true; });
    try {
      if (await changeBranchAccess(select, person, branch)) {
        toast(`Access for ${person.name} at ${branch.name} updated.`);
        if (host.isConnected) await refresh();
      }
    } catch (error) { toast(error.message, { error: true }); }
    finally { controls.forEach((control) => { control.disabled = false; }); }
  }));
}

// ------------------------------------------------------------ Extras & services price list
const EXTRA_CATS = [['food', 'Food & drinks'], ['laundry', 'Laundry'], ['rental', 'Rentals'], ['transport', 'Transport'], ['tour', 'Tours & activities'], ['other', 'Other']];
const SUGGESTED = [
  ['Breakfast', 'food', 150, 'plate'], ['Lunch', 'food', 200, 'plate'], ['Dinner', 'food', 200, 'plate'], ['Tea / coffee', 'food', 30, 'cup'],
  ['Laundry', 'laundry', 80, 'kg'], ['Towel', 'rental', 50, 'each'], ['Locker', 'rental', 50, 'day'], ['Bike / scooter', 'rental', 400, 'day'],
  ['Airport pickup', 'transport', 800, 'trip'], ['City tour', 'tour', 600, 'person'],
];
async function extrasCard(ctx) {
  let items = await q(sb.from('extra_items').select('*').eq('property_id', ctx.property_id).order('sort').order('name')).catch(() => null);
  const host = document.querySelector('.ns-content');
  if (items === null) {                                             // database not updated yet (016_extras.sql)
    host.insertAdjacentHTML('beforeend', '<div class="ns-card ns-muted">Extras & services need the database update <b>016_extras.sql</b>.</div>');
    return;
  }
  const removed = new Set();
  const rowHtml = (it) => `<tr data-extra="${esc(it.id || '')}">
      <td><input class="ns-input" name="x-name" maxlength="80" value="${esc(it.name || '')}" placeholder="e.g. Breakfast" style="height:36px;min-width:140px" aria-label="Item name"></td>
      <td><select class="ns-input" name="x-cat" style="height:36px" aria-label="Category">${options(EXTRA_CATS, it.category || 'other')}</select></td>
      <td><input class="ns-input" name="x-price" inputmode="decimal" value="${it.price_paise != null ? it.price_paise / 100 : ''}" style="height:36px;width:100px" aria-label="Price (₹)"></td>
      <td><input class="ns-input" name="x-unit" maxlength="30" value="${esc(it.unit || 'each')}" style="height:36px;width:90px" aria-label="Per"></td>
      <td><input type="checkbox" name="x-active" ${it.is_active !== false ? 'checked' : ''} style="width:16px;height:16px;accent-color:#1C9A6C" aria-label="Offered"></td>
      <td><button type="button" class="ns-icon-del" data-x-del aria-label="Delete item" title="Delete">✕</button></td></tr>`;
  host.insertAdjacentHTML('beforeend', `<div class="ns-card" style="padding:0;overflow:hidden" id="extras-card">
      <div style="padding:18px 20px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <div><div class="ns-h3">Extras & services</div><div class="ns-muted">Food, laundry, rentals, pickups, tours — add them to a guest’s bill from the booking screen.</div></div>
        ${items.length ? '' : '<button type="button" class="ns-btn-ghost" id="x-suggest">Add suggested items</button>'}</div>
      <div style="overflow-x:auto"><table class="ns-table" style="min-width:640px"><thead><tr><th>Item</th><th>Category</th><th>Price (₹)</th><th>Per</th><th>Offered</th><th></th></tr></thead>
        <tbody id="x-rows">${items.map(rowHtml).join('')}</tbody></table></div>
      ${items.length ? '' : '<div class="ns-empty" id="x-empty" style="padding:14px">No extras yet.</div>'}
      <div style="padding:16px 20px;border-top:1px solid #F3EFE1;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <button type="button" class="ns-btn-ghost" id="x-add">+ Add item</button><button type="button" class="ns-btn" id="x-save">Save extras</button></div>
    </div>`);
  const tbody = $('#x-rows');
  const add = (it) => { $('#x-empty')?.remove(); tbody.insertAdjacentHTML('beforeend', rowHtml(it)); };
  $('#x-add').onclick = () => { add({ unit: 'each' }); tbody.lastElementChild.querySelector('[name=x-name]').focus(); };
  $('#x-suggest')?.addEventListener('click', (e) => { SUGGESTED.forEach(([name, category, rupee, unit]) => add({ name, category, price_paise: rupee * 100, unit })); e.target.remove(); toast('Suggested items added — change the prices, then Save extras.'); });
  tbody.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-x-del]'); if (!b) return;
    const tr = b.closest('tr');
    const name = tr.querySelector('[name=x-name]').value.trim() || 'this item';
    if (!await confirmDialog('Delete extra?', `${name} will be removed from the price list when you save your changes.`, { confirmLabel: 'Delete', danger: true })) return;
    if (tr.dataset.extra) removed.add(tr.dataset.extra);
    tr.remove();
  });
  $('#x-save').onclick = async (e) => {
    e.target.disabled = true;
    try {
      const rows = [...tbody.querySelectorAll('tr')].map((tr, i) => ({ id: tr.dataset.extra || null, sort: i + 1,
        name: tr.querySelector('[name=x-name]').value.trim(), category: tr.querySelector('[name=x-cat]').value,
        price_paise: toPaise(tr.querySelector('[name=x-price]').value), unit: tr.querySelector('[name=x-unit]').value.trim() || 'each',
        is_active: tr.querySelector('[name=x-active]').checked }));
      const bad = rows.find((r) => !r.name || !(r.price_paise >= 0)); if (bad) throw new Error('Every item needs a name and a price.');
      for (const id of removed) await q(sb.from('extra_items').delete().eq('id', id));
      for (const r of rows) {
        const { id, ...row } = r;
        if (id) await q(sb.from('extra_items').update(row).eq('id', id));
        else await q(sb.from('extra_items').insert({ ...row, property_id: ctx.property_id }));
      }
      toast('Extras saved.'); location.replace('settings.html?tab=rooms');
    } catch (err) { toast(err.message, { error: true }); } finally { e.target.disabled = false; }
  };
}

// ------------------------------------------------------------ what each role can do (owner edits)
function permsCard(ctx) {
  const owner = ctx.role === 'owner';
  const ROLES = [['manager', 'Manager'], ['front_desk', ROLE_LABEL.front_desk], ['accountant', 'Accountant']];
  const cur = (role, perm) => { const v = ctx.rolePermissions?.[role]?.[perm]; return typeof v === 'boolean' ? v : permDefault(role, perm); };
  document.querySelector('.ns-content').insertAdjacentHTML('beforeend', `<div class="ns-card" style="padding:0;overflow:hidden;margin-top:20px" id="perms-card">
    <div style="padding:18px 20px"><div class="ns-h3">What each role can do</div>
      <div class="ns-muted">${owner ? 'Tick what each role may do. The owner can always do everything.' : 'Only the owner can change these.'} 🔒 = not possible for that role.</div></div>
    <div style="overflow-x:auto"><table class="ns-table" style="min-width:560px"><thead><tr><th>Feature</th>${ROLES.map(([, l]) => `<th style="text-align:center">${l}</th>`).join('')}</tr></thead><tbody>
    ${PERMS.map(([k, label, help]) => `<tr><td><b style="font-size:13px">${esc(label)}</b>${help ? `<div class="ns-muted" style="font-size:11.5px">${esc(help)}</div>` : ''}</td>
      ${ROLES.map(([r]) => (PERM_LOCKED[r] || []).includes(k)
        ? '<td style="text-align:center" title="Not possible for this role">🔒</td>'
        : `<td style="text-align:center"><input type="checkbox" data-prole="${r}" data-perm="${k}" ${cur(r, k) ? 'checked' : ''} ${owner ? '' : 'disabled'}
            style="width:18px;height:18px;accent-color:#1C9A6C" aria-label="${esc(label)} — ${r}"></td>`).join('')}</tr>`).join('')}
    </tbody></table></div>
    ${owner ? `<div style="padding:16px 20px;border-top:1px solid #F3EFE1;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <button type="button" class="ns-btn-ghost" id="perms-reset">Reset to defaults</button><button type="button" class="ns-btn" id="perms-save">Save permissions</button></div>` : ''}
  </div>`);
  if (!owner) return;
  $('#perms-reset').onclick = () => { $$('#perms-card [data-perm]').forEach((c) => { c.checked = permDefault(c.dataset.prole, c.dataset.perm); }); toast('Defaults restored — Save to apply.'); };
  $('#perms-save').onclick = async (e) => {
    const p = {}; $$('#perms-card [data-perm]').forEach((c) => { (p[c.dataset.prole] ||= {})[c.dataset.perm] = c.checked; });
    e.target.disabled = true;
    try { await rpc('set_role_permissions', { p_property: ctx.property_id, p }); toast('Permissions saved. Staff see the change next time they open a page.'); ctx.rolePermissions = p; }
    catch (err) { toast(err.message, { error: true }); } finally { e.target.disabled = false; }
  };
}

// ------------------------------------------------------------ invoices & GST · regular-guest offers
async function razorpayCard(ctx) {
  const st = await rpc('razorpay_status', { p_property: ctx.property_id }).catch(() => null);
  if (!st) return;                                                   // database not updated yet (021)
  const owner = ctx.role === 'owner';
  const hook = `${FUNCTIONS_URL}/razorpay?p=${ctx.property_id}`;
  document.querySelector('.ns-content').insertAdjacentHTML('beforeend', `
  <div class="ns-card" style="display:flex;flex-direction:column;gap:12px;margin-top:20px" id="rzp-card">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <div class="ns-h3">💳 Online payments (Razorpay)</div>
      ${st.connected ? `<span class="ns-pill green">Connected · ${st.mode === 'live' ? 'Live' : 'Test mode'} · ${esc(st.key_hint)}</span>` : '<span class="ns-pill grey">Not connected</span>'}</div>
    <div class="ns-muted" style="font-size:13px">Send guests a payment link (UPI, card, net banking). Money goes straight to <b>your</b> Razorpay account, and TheNammaStay marks the booking paid automatically. Razorpay charges its own fee per payment.</div>
    ${owner ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
        ${field('Key ID', `<input class="ns-input" name="rzp_id" placeholder="rzp_live_XXXXXXXX" value="${esc(st.connected ? '' : '')}" autocomplete="off">`, st.connected ? 'Saved — type a new one only to change it.' : 'Razorpay → Account & Settings → API Keys')}
        ${field('Key Secret', `<input class="ns-input" type="password" name="rzp_secret" placeholder="${st.connected ? '•••••••• saved' : 'Shown once when you create the key'}" autocomplete="new-password">`)}
        ${field('Webhook secret (recommended)', `<input class="ns-input" type="password" name="rzp_hook" placeholder="${st.webhook ? '•••••••• saved' : 'Any long password you choose'}" autocomplete="new-password">`)}</div>
      <details><summary>Set up the webhook (payments show as paid within seconds)</summary>
        <div style="font-size:12.5px;line-height:1.6;margin-top:8px">Razorpay → Account & Settings → <b>Webhooks</b> → <b>Add new webhook</b>:<br>
          URL: <input class="ns-input" readonly value="${esc(hook)}" style="height:34px;font-size:12px;margin:4px 0" id="rzp-hook-url"><br>
          Secret: the same <b>Webhook secret</b> as above · Events: tick <b>payment_link.paid</b>, <b>payment_link.expired</b>, <b>payment_link.cancelled</b>.<br>
          Without a webhook, TheNammaStay still checks for payment whenever the booking is opened.</div></details>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="ns-btn" id="rzp-save">Save</button>
        ${st.connected ? '<button type="button" class="ns-btn-ghost" id="rzp-test">Test connection</button><button type="button" class="ns-btn-ghost" id="rzp-off" style="color:#B23A3A">Disconnect</button>' : ''}</div>`
    : '<div class="ns-help">Only the owner can connect or change Razorpay.</div>'}
  </div>`);
  if (!owner) return;
  const v = (n) => $(`#rzp-card [name=${n}]`).value.trim();
  $('#rzp-save').onclick = async (e) => {
    const id = v('rzp_id') || (st.connected ? '__keep__' : '');
    if (!id) return toast('Paste your Razorpay Key ID (starts with rzp_live_ or rzp_test_).', { error: true });
    e.target.disabled = true;
    try {
      if (id === '__keep__') {
        if (!v('rzp_secret') && !v('rzp_hook')) return toast('Nothing to change.');
        return toast('To change secrets, paste the Key ID again too.', { error: true });
      }
      await rpc('set_razorpay_keys', { p_property: ctx.property_id, p_key_id: id, p_key_secret: v('rzp_secret'), p_webhook_secret: v('rzp_hook') });
      toast('Razorpay connected.'); location.replace('settings.html');
    } catch (err) { toast(err.message, { error: true }); } finally { e.target.disabled = false; }
  };
  $('#rzp-test')?.addEventListener('click', async (e) => {
    e.target.disabled = true;
    try { const { data, error } = await sb.functions.invoke('razorpay', { body: { action: 'test', property_id: ctx.property_id } });
      if (error || data?.error) throw new Error(data?.error || error.message);
      toast(`Razorpay works ✓ (${data.mode === 'live' ? 'live' : 'test'} mode)`);
    } catch (err) { toast(`${err.message} — check the keys, and that the razorpay function is deployed.`, { error: true }); } finally { e.target.disabled = false; }
  });
  $('#rzp-off')?.addEventListener('click', async () => {
    if (!await confirmDialog('Disconnect Razorpay', 'Payment links stop working until you connect again. Payments already received stay recorded.', { confirmLabel: 'Disconnect', danger: true })) return;
    await rpc('set_razorpay_keys', { p_property: ctx.property_id, p_key_id: '', p_key_secret: '', p_webhook_secret: '' }); toast('Disconnected.'); location.replace('settings.html');
  });
}

function moreCards(ctx, p) {
  razorpayCard(ctx).then(() => apiKeysCard(ctx));
  const offers = p.offers || { enabled: false, tiers: [{ from_stay: 2, pct: 5 }, { from_stay: 5, pct: 10 }] };
  const tiers = [...(offers.tiers || []), { from_stay: '', pct: '' }, { from_stay: '', pct: '' }].slice(0, 3);
  document.querySelector('.ns-content').insertAdjacentHTML('beforeend', `
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:20px;margin-top:20px">
    <div class="ns-card" style="display:flex;flex-direction:column;gap:12px" id="gst-card">
      <div class="ns-h3">🧾 Invoices & GST</div>
      ${field('GST', `<select class="ns-input" name="gst_mode">${options([['none', 'Not registered — simple bill / receipt'], ['auto', 'Automatic by room rate (nil ≤ ₹1,000 · 5% ≤ ₹7,500 · 18% above)'], ['fixed', 'Fixed rate for rooms']], p.gst_mode || 'none')}</select>`)}
      <div id="gst-more" style="display:flex;flex-direction:column;gap:12px">
        ${field('GSTIN', `<input class="ns-input" name="gstin" maxlength="15" value="${esc(p.gstin || '')}" placeholder="33ABCDE1234F1Z5" style="text-transform:uppercase">`)}
        ${field('Legal / business name', `<input class="ns-input" name="legal_name" maxlength="120" value="${esc(p.legal_name || '')}" placeholder="As on your GST certificate">`)}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div id="gst-fixed">${field('Room GST %', `<input class="ns-input" name="gst_rate" type="number" min="0" max="28" step="0.5" value="${Number(p.gst_rate ?? 5)}">`)}</div>
          ${field('Food & extras GST %', `<input class="ns-input" name="extras_gst_rate" type="number" min="0" max="28" step="0.5" value="${Number(p.extras_gst_rate ?? 5)}">`)}</div>
      </div>
      ${field('Invoice number prefix', `<input class="ns-input" name="invoice_prefix" maxlength="10" value="${esc(p.invoice_prefix || 'INV')}" style="text-transform:uppercase">`, 'Invoices are numbered like INV/2026-27/0001, restarting each April.')}
      <div class="ns-help">Prices include GST. Rates change — please confirm yours with your CA.</div>
      <button type="button" class="ns-btn" id="save-gst" style="align-self:flex-start">Save invoice settings</button>
    </div>
    <div class="ns-card" style="display:flex;flex-direction:column;gap:12px" id="offer-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div class="ns-h3">🎁 Regular-guest offers</div>
        <label style="display:flex;gap:6px;align-items:center;font-weight:800;font-size:13px"><input type="checkbox" name="on" ${offers.enabled ? 'checked' : ''} style="width:18px;height:18px;accent-color:#1C9A6C"> On</label></div>
      <div class="ns-muted" style="font-size:12.5px">Returning guests get a discount on the room charge automatically when staff book them. Owner or manager can change it on any booking.</div>
      ${tiers.map((t) => `<div style="display:grid;grid-template-columns:auto 80px auto 80px auto;gap:8px;align-items:center;font-size:13px" data-tier>
        <span>From stay no.</span><input class="ns-input" name="from" type="number" min="2" max="50" value="${t.from_stay}" style="height:36px">
        <span>get</span><input class="ns-input" name="pct" type="number" min="1" max="50" step="0.5" value="${t.pct}" style="height:36px"><span>% off</span></div>`).join('')}
      <div class="ns-help">Example: “from stay no. 2 get 5% off” = every returning guest; “from 5 get 10%” = loyal guests. Leave a row empty to skip it.</div>
      <button type="button" class="ns-btn" id="save-offers" style="align-self:flex-start">Save offers</button>
    </div>
  </div>`);
  const gm = () => { const m = $('#gst-card [name=gst_mode]').value; $('#gst-more').hidden = m === 'none'; $('#gst-fixed').hidden = m !== 'fixed'; };
  $('#gst-card [name=gst_mode]').addEventListener('change', gm); gm();
  const save = async (btn, patch, okMsg) => {
    btn.disabled = true;
    try { await q(sb.from('properties').update(patch).eq('id', ctx.property_id)); toast(okMsg); return true; }
    catch (err) {
      toast(/gstin/.test(err.message) ? 'That GSTIN doesn’t look right — it has 15 characters, e.g. 33ABCDE1234F1Z5.'
        : /invoice_prefix/.test(err.message) ? 'Prefix: capital letters, numbers and dashes only (max 10).' : err.message, { error: true });
      return false;
    } finally { btn.disabled = false; }
  };
  $('#save-gst').onclick = (e) => {
    const v = (n) => $(`#gst-card [name=${n}]`).value.trim();
    const mode = v('gst_mode');
    if (mode !== 'none' && !/^[0-9]{2}[A-Z0-9]{10}[0-9A-Z]{3}$/.test(v('gstin').toUpperCase())) return toast('Enter your GSTIN (15 characters) to show GST on invoices.', { error: true });
    save(e.target, { gst_mode: mode, gstin: v('gstin').toUpperCase() || null, legal_name: v('legal_name') || null,
      gst_rate: Number(v('gst_rate') || 5), extras_gst_rate: Number(v('extras_gst_rate') || 5), invoice_prefix: (v('invoice_prefix') || 'INV').toUpperCase() }, 'Invoice settings saved.');
  };
  $('#save-offers').onclick = (e) => {
    const t = $$('#offer-card [data-tier]').map((r) => ({ from_stay: parseInt(r.querySelector('[name=from]').value, 10), pct: Number(r.querySelector('[name=pct]').value) }))
      .filter((x) => x.from_stay >= 2 && x.pct > 0 && x.pct <= 50).sort((a, b) => a.from_stay - b.from_stay);
    const on = $('#offer-card [name=on]').checked;
    if (on && !t.length) return toast('Add at least one offer (from stay no. 2 or more, 1–50% off).', { error: true });
    save(e.target, { offers: { enabled: on, tiers: t } }, on ? 'Offers are on — they apply to new bookings.' : 'Offers saved (off).');
  };
  if (!ctx.can('owner', 'manager')) $$('#gst-card button, #offer-card button').forEach((b) => b.remove());
}

// ------------------------------------------------------------ subscription invoices (from NammaStay) + billing details
async function billingExtras(ctx) {
  const [det, inv] = await Promise.all([rpc('my_billing_details', { p_property: ctx.property_id }).catch(() => null), rpc('my_platform_invoices', { p_property: ctx.property_id }).catch(() => null)]);
  if (!det) return;                                                   // database not updated yet (023)
  const host = document.querySelector('.ns-content');
  host.insertAdjacentHTML('beforeend', `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:20px;margin-top:20px">
    <div class="ns-card" style="display:flex;flex-direction:column;gap:12px" id="bill-det">
      <div class="ns-h3">Billing details for your invoices</div>
      <div class="ns-muted" style="font-size:12.5px">Shown on the invoices TheNammaStay sends you. Add your GSTIN to claim input tax credit.</div>
      ${field('Name on invoice', `<input class="ns-input" name="bill_name" maxlength="120" value="${esc(det.bill_name || '')}" placeholder="${esc(det.name)}">`)}
      ${field('GSTIN (optional)', `<input class="ns-input" name="bill_gstin" maxlength="15" value="${esc(det.bill_gstin || '')}" placeholder="33ABCDE1234F1Z5" style="text-transform:uppercase">`)}
      ${field('Billing address', `<input class="ns-input" name="bill_address" maxlength="300" value="${esc(det.bill_address || '')}" placeholder="Door no, street, city, PIN">`)}
      ${field('State', `<select class="ns-input" name="bill_state"><option value="">Choose…</option>${options(GST_STATES, det.bill_state || '')}</select>`)}
      <button type="button" class="ns-btn" id="save-bill" style="align-self:flex-start">Save billing details</button>
    </div>
    <div class="ns-card" style="padding:0;overflow:hidden">
      <div class="ns-h3" style="padding:18px 20px">Your invoices</div>
      ${inv && inv.length ? inv.map((x, i) => `<div class="pl-row" style="padding:10px 20px"><span><b>${esc(x.number)}</b> · ${fmtDate(x.issued_at)}<br><span class="ns-muted" style="font-size:12px">${esc(x.doc.period?.plan || '')} plan · ${fmtDate(x.doc.period?.from)} – ${fmtDate(x.doc.period?.to)}</span></span>
          <span style="display:flex;gap:8px;align-items:center"><b>${rupees(x.total_paise)}</b><button type="button" class="ns-btn-ghost" data-inv-i="${i}" style="height:32px;font-size:12px">View / PDF</button></span></div>`).join('')
        : '<div class="ns-empty" style="padding:18px">Invoices appear here after each payment is confirmed.</div>'}
    </div></div>`);
  $$('[data-inv-i]').forEach((b) => b.onclick = () => openPlatformInvoice(inv[+b.dataset.invI].doc));
  $('#save-bill').onclick = async (e) => {
    const v = (n) => $(`#bill-det [name=${n}]`).value.trim();
    e.target.disabled = true;
    try { await rpc('set_billing_details', { p_property: ctx.property_id, p: { bill_name: v('bill_name'), bill_gstin: v('bill_gstin').toUpperCase(), bill_address: v('bill_address'), bill_state: v('bill_state') } });
      toast('Billing details saved — used on your next invoice.'); }
    catch (err) { toast(err.message, { error: true }); } finally { e.target.disabled = false; }
  };
}

// ------------------------------------------------------------ Seasonal & weekend pricing
const DOW = [['5', 'Fri'], ['6', 'Sat'], ['0', 'Sun'], ['1', 'Mon'], ['2', 'Tue'], ['3', 'Wed'], ['4', 'Thu']];
async function priceRulesCard(ctx) {
  const [rules, rooms, beds] = await Promise.all([
    q(sb.from('rate_rules').select('*').eq('property_id', ctx.property_id).order('created_at')).catch(() => null),
    q(sb.from('rooms').select('id,name,sort').eq('property_id', ctx.property_id).order('sort')),
    q(sb.from('beds').select('id,label,room_id,rate_paise,is_active,sort').eq('property_id', ctx.property_id).eq('is_active', true).order('sort'))]);
  if (rules === null) return;                                         // database not updated yet (026)
  const roomName = Object.fromEntries(rooms.map((r) => [r.id, r.name]));
  const describe = (r) => {
    const chg = r.adjust === 'percent' ? `${r.value > 0 ? '+' : ''}${r.value}%` : r.adjust === 'amount' ? `${r.value >= 0 ? '+' : '−'}${rupees(Math.abs(r.value))} a night` : `${rupees(r.value)} a night`;
    const when = r.kind === 'weekend' ? `${DOW.filter(([d]) => r.weekdays.includes(+d)).map(([, l]) => l).join(', ')} nights`
      : `${fmtDate(r.date_from + 'T12:00:00+05:30')} – ${fmtDate(r.date_to + 'T12:00:00+05:30')}${r.weekdays ? ` (${DOW.filter(([d]) => r.weekdays.includes(+d)).map(([, l]) => l).join(', ')} only)` : ''}`;
    return `${when} · <b>${chg}</b>${r.room_ids ? ` · ${r.room_ids.map((id) => esc(roomName[id] || '')).join(', ')}` : ' · all rooms'}${r.min_nights ? ` · min ${r.min_nights} nights` : ''}`;
  };
  const host = document.querySelector('.ns-content');
  host.insertAdjacentHTML('beforeend', `<div class="ns-card pr-card" id="pr-card">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <div><div class="ns-h3">Seasonal &amp; weekend pricing</div>
        <div class="ns-muted" style="font-size:12.5px">Charge more on busy nights automatically — e.g. Fri &amp; Sat +20%, or 20 Dec – 5 Jan +30%. Dates beat weekends when both apply. New bookings use these prices; existing bookings keep theirs.</div></div>
      <button type="button" class="ns-btn" id="pr-add">+ Add price rule</button></div>
    ${rules.length ? rules.map((r) => `<div class="pr-row${r.is_active ? '' : ' is-off'}"><span class="pr-ic">${r.kind === 'weekend' ? '📅' : '🎉'}</span>
        <span class="pr-main"><b>${esc(r.name)}</b>${r.is_active ? '' : ' <span class="ns-pill grey">Off</span>'}<br><span class="ns-muted" style="font-size:12.5px">${describe(r)}</span></span>
        <span style="display:flex;gap:6px"><button type="button" class="ns-btn-ghost" style="height:32px;font-size:12px" data-pr-edit="${esc(r.id)}">Edit</button>
        <button type="button" class="ns-icon-del" data-pr-del="${esc(r.id)}" aria-label="Delete ${esc(r.name)}" title="Delete">✕</button></span></div>`).join('')
      : '<div class="ns-empty" style="padding:14px">No price rules yet — every night uses the normal rate.</div>'}
    ${beds.length ? `<div class="pr-prev-head"><span class="ns-muted" style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.05em">Next 14 nights</span>
        <select class="ns-input" id="pr-bed" style="height:34px;width:auto;font-size:12.5px">${beds.map((b) => `<option value="${esc(b.id)}">${esc(roomName[b.room_id] || '')} · ${esc(b.label)}</option>`).join('')}</select></div>
      <div class="pr-strip" id="pr-strip"></div>` : ''}
  </div>`);
  const strip = async () => {
    const sel = document.getElementById('pr-bed'); if (!sel) return; const bed = beds.find((b) => b.id === sel.value);
    const days = await rpc('rate_preview', { p_bed: bed.id, p_from: ymd(), p_days: 14 }).catch(() => []);
    document.getElementById('pr-strip').innerHTML = days.map((d) => { const up = d.rate_paise > bed.rate_paise; const dn = d.rate_paise < bed.rate_paise;
      const dt = new Date(d.day + 'T12:00:00+05:30');
      return `<div class="pr-day${up ? ' up' : dn ? ' dn' : ''}"><span>${dt.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'Asia/Kolkata' })}</span><b>${dt.getDate()}</b><i>${rupees(d.rate_paise).replace(/\.00$/, '')}</i></div>`; }).join('');
  };
  document.getElementById('pr-bed')?.addEventListener('change', strip); strip();
  document.getElementById('pr-add').onclick = () => ruleDialog(null);
  $$('[data-pr-edit]').forEach((b) => b.onclick = () => ruleDialog(rules.find((r) => r.id === b.dataset.prEdit)));
  $$('[data-pr-del]').forEach((b) => b.onclick = async () => {
    const r = rules.find((x) => x.id === b.dataset.prDel);
    if (!await confirmDialog('Delete price rule', `“${r.name}” stops applying to new bookings. Existing bookings keep their price.`, { confirmLabel: 'Delete', danger: true })) return;
    await rpc('rate_rule_delete', { p_id: r.id }); toast('Price rule deleted.'); location.reload();
  });

  function ruleDialog(r) {
    const kind0 = r?.kind || 'weekend'; const days0 = r?.weekdays || [5, 6];
    modal({
      title: r ? 'Edit price rule' : 'New price rule', width: 560,
      body: `<div class="pr-form">
        ${field('Name', `<input class="ns-input" name="name" maxlength="60" value="${esc(r?.name || '')}" placeholder="e.g. Weekend, Christmas & New Year, Pongal">`)}
        <div class="pr-tabs" role="radiogroup">${[['weekend', '📅 Every week'], ['season', '🎉 Dates / season']].map(([k, l]) => `<label class="pr-tab"><input type="radio" name="kind" value="${k}" ${kind0 === k ? 'checked' : ''}> ${l}</label>`).join('')}</div>
        <div class="pr-dates" ${kind0 === 'season' ? '' : 'hidden'}>${field('First night', `<input class="ns-input" type="date" name="date_from" value="${esc(r?.date_from || '')}">`)}${field('Last night', `<input class="ns-input" type="date" name="date_to" value="${esc(r?.date_to || '')}">`)}</div>
        <div><div class="pr-lbl"><span class="pr-days-lbl">${kind0 === 'season' ? 'Only these nights (optional)' : 'Which nights'}</span></div>
          <div class="pr-days">${DOW.map(([d, l]) => `<label class="pr-day-chip"><input type="checkbox" name="dow" value="${d}" ${(kind0 === 'weekend' ? days0 : (r?.weekdays || [])).includes(+d) ? 'checked' : ''}> ${l}</label>`).join('')}</div></div>
        <div class="pr-adj">${field('Price change', `<select class="ns-input" name="adjust">${options([['percent', '% more / less'], ['amount', '₹ more / less a night'], ['fixed', 'Fixed price a night']], r?.adjust || 'percent')}</select>`)}
          ${field('Amount', `<input class="ns-input" name="value" inputmode="decimal" value="${r ? (r.adjust === 'percent' ? r.value : r.value / 100) : '20'}" placeholder="20 = +20%, -10 = 10% off">`)}</div>
        ${field('Rooms', `<select class="ns-input" name="rooms" multiple size="${Math.min(4, rooms.length)}" style="height:auto">${rooms.map((x) => `<option value="${esc(x.id)}" ${r?.room_ids?.includes(x.id) ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>`, 'Leave empty for all rooms · Ctrl/⌘ to pick several')}
        <div class="pr-adj">${field('Minimum stay (optional)', `<select class="ns-input" name="min_nights">${options([['', 'No minimum'], ...[2, 3, 4, 5, 7].map((n) => [String(n), `${n} nights`])], r?.min_nights ? String(r.min_nights) : '')}</select>`)}
          ${field('Status', `<select class="ns-input" name="is_active">${options([['1', 'On'], ['0', 'Off']], r && !r.is_active ? '0' : '1')}</select>`)}</div>
      </div>`,
      actions: [{ label: 'Cancel' }, { label: 'Save rule', kind: 'primary', onClick: async (el) => {
        const v = (n) => el.querySelector(`[name=${n}]`).value.trim(); const kind = el.querySelector('[name=kind]:checked').value;
        if (!v('name')) throw new Error('Give the rule a name.');
        await rpc('rate_rule_save', { p_property: ctx.property_id, p: { id: r?.id || null, name: v('name'), kind, adjust: v('adjust'), value: v('value'),
          weekdays: [...el.querySelectorAll('[name=dow]:checked')].map((x) => +x.value), date_from: kind === 'season' ? v('date_from') : null, date_to: kind === 'season' ? v('date_to') : null,
          room_ids: [...el.querySelector('[name=rooms]').selectedOptions].map((o) => o.value), min_nights: v('min_nights'), is_active: v('is_active') === '1' } });
        toast('Price rule saved — new bookings use it.'); location.reload();
      } }],
    });
    const m = document.querySelector('.ns-modal');
    m.querySelectorAll('[name=kind]').forEach((x) => x.addEventListener('change', () => {
      const season = m.querySelector('[name=kind]:checked').value === 'season';
      m.querySelector('.pr-dates').hidden = !season; m.querySelector('.pr-days-lbl').textContent = season ? 'Only these nights (optional)' : 'Which nights';
      const boxes = [...m.querySelectorAll('[name=dow]')];
      if (season) boxes.forEach((b) => { b.checked = false; });                       // a season covers every night unless you pick some
      else if (!boxes.some((b) => b.checked)) boxes.forEach((b) => { b.checked = ['5', '6'].includes(b.value); });
    }));
  }
}

// ---------------------------------------------------------------- API keys (owner) — 029_public_api.sql + the "api" function
async function apiKeysCard(ctx) {
  if (ctx.role !== 'owner') return;
  const keys = await rpc('api_key_list', { p_property: ctx.property_id }).catch(() => null);
  if (keys === null) return;                                          // database not updated yet (029)
  const base = `${FUNCTIONS_URL}/api/v1`;
  const when = (t) => (t ? fmtDayTime(t) : '—');
  const row = (k) => `<tr${k.revoked_at ? ' style="opacity:.55"' : ''}>
      <td><b>${esc(k.name)}</b><div class="ns-muted" style="font-size:12px;font-family:ui-monospace,monospace">${esc(k.prefix)}…</div></td>
      <td>${k.scopes.includes('bookings') ? pill('Rooms, availability & bookings', 'green') : pill('Read rooms & availability', 'blue')}</td>
      <td style="font-size:13px">${when(k.created_at)}</td>
      <td style="font-size:13px">${k.revoked_at ? 'Revoked' : when(k.last_used_at)}${!k.revoked_at && k.calls_24h ? `<div class="ns-muted" style="font-size:12px">${k.calls_24h} calls today</div>` : ''}</td>
      <td style="text-align:right">${k.revoked_at ? '' : `<button type="button" class="ns-btn-ghost" data-revoke="${k.id}" data-name="${esc(k.name)}" style="height:34px;padding:0 12px;font-size:13px">Revoke</button>`}</td></tr>`;
  document.querySelector('.ns-content').insertAdjacentHTML('beforeend', `
  <div class="ns-card" style="padding:0;overflow:hidden;margin-top:20px" id="api-card">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:18px 20px">
      <div><div class="ns-h3">🔌 API keys</div>
        <div class="ns-muted" style="font-size:13px;margin-top:4px;max-width:640px">Let other software use your TheNammaStay data — e.g. a booking form on your own website, a partner, or a script. Each key works only for this property.</div></div>
      <button type="button" class="ns-btn" id="api-new">+ Create API key</button>
    </div>
    <div style="padding:0 20px 14px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px">
      <span class="ns-muted">API address</span>
      <code id="api-base" style="background:#F4EFE0;border-radius:6px;padding:4px 8px;font-size:12.5px;word-break:break-all">${esc(base)}</code>
      <button type="button" class="ns-btn-ghost" id="api-copy-base" style="height:30px;padding:0 10px;font-size:12.5px">Copy</button>
      <a href="${SITE_URL}/api-docs.html" target="_blank" rel="noopener" style="font-weight:700">Read the API guide →</a>
    </div>
    ${keys.length ? `<div style="overflow-x:auto"><table class="ns-table" style="min-width:680px"><thead><tr><th>Name</th><th>Can do</th><th>Created</th><th>Last used</th><th></th></tr></thead>
      <tbody>${keys.map(row).join('')}</tbody></table></div>`
      : '<div class="ns-muted" style="padding:0 20px 20px;font-size:13.5px">No API keys yet.</div>'}
  </div>`);
  const copy = async (text, msg) => { try { await navigator.clipboard.writeText(text); toast(msg); } catch { toast('Select the text and copy it.'); } };
  $('#api-copy-base').onclick = () => copy(base, 'API address copied.');
  $$('#api-card [data-revoke]').forEach((b) => b.addEventListener('click', async () => {
    if (!await confirmDialog('Revoke API key', `"${b.dataset.name}" stops working immediately. Anything using it will get an error. This can’t be undone — you can create a new key instead.`, { confirmLabel: 'Revoke key', danger: true })) return;
    try { await rpc('api_key_revoke', { p_id: b.dataset.revoke }); toast('Key revoked.'); location.replace('settings.html'); } catch (e) { toast(e.message, { error: true }); }
  }));
  $('#api-new').onclick = () => modal({
    title: 'Create API key', width: 480,
    body: `<div style="display:flex;flex-direction:column;gap:14px">
      ${field('Name', '<input class="ns-input" name="api_name" placeholder="e.g. Website booking form" maxlength="60">', 'So you remember where it’s used.')}
      <div style="display:flex;flex-direction:column;gap:8px;font-size:14px">
        <label style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" checked disabled style="margin-top:3px"> <span><b>Read</b> property, rooms, prices & availability</span></label>
        <label style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" name="api_bk" style="margin-top:3px"> <span><b>Bookings</b> — see guests’ bookings, create and cancel bookings<br><span class="ns-muted" style="font-size:12.5px">Includes guest names and phone numbers. Only give this to software you trust.</span></span></label>
      </div></div>`,
    actions: [{ label: 'Cancel' }, { label: 'Create key', kind: 'primary', onClick: async (ov) => {
      const name = ov.querySelector('[name=api_name]').value.trim();
      if (name.length < 2) throw new Error('Give the key a name.');
      const r = await rpc('api_key_create', { p_property: ctx.property_id, p_name: name, p_bookings: ov.querySelector('[name=api_bk]').checked });
      setTimeout(() => showKey(r.key), 0);
    } }],
  });
  function showKey(key) {
    const m = modal({
      title: 'Your new API key', width: 520,
      body: `<div style="display:flex;flex-direction:column;gap:12px">
        <div class="ns-demo-hint" style="margin:0"><b>Copy it now.</b> For your safety TheNammaStay shows this key only once. If you lose it, revoke it and create a new one.</div>
        <code id="api-key-val" style="display:block;background:#0E1B3D;color:#FBF3DE;border-radius:10px;padding:14px;font-size:13px;word-break:break-all;user-select:all">${esc(key)}</code>
        <div class="ns-muted" style="font-size:12.5px">Keep it secret like a password — put it on your server, not in a public web page. Send it in the <code>X-Api-Key</code> header.</div>
      </div>`,
      actions: [{ label: 'Copy key', kind: 'primary', onClick: async () => { await copy(key, 'API key copied.'); return false; } },
                { label: 'Done', onClick: () => { location.replace('settings.html'); } }],
    });
    m.el.querySelector('.ns-x').addEventListener('click', () => location.replace('settings.html'));
  }
}
