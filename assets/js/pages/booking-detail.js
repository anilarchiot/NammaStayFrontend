import { hostExtras, isResort, isHomestay, unitName,
  DEMO, openInvoice, openReceipt, receiptDoc, q, sb, fmtDate, W, roomsMode, guestsText, sendBookingWhatsApp, deleteBookingDialog, page, rpc, $, esc, rupees, toPaise, fmtDayTime, toInputDT, fromInputDT, avatar, statusPill, methodPill,
  modal, confirmDialog, toast, field, options, METHOD_OPTIONS, upiLink, qrDataUrl, viewIdDocs, param, uuidOk,
  SITE_URL, titleCase,
} from '../core.js';
import { mountBookingGuests } from './booking-guests.js';   // add-on: other guests in the booking (030)
import { mountBookingHomestay } from './homestay.js';        // add-on: homestays — meal plan, house guide (033)
import { mountBookingResort } from './resort.js';          // add-on: resorts — package, extra beds, group, activities (034)

let notificationService = null;
let NotificationServiceClass = null;

async function getNotificationService() {
  if (!notificationService) {
    const mod = await import('../notification-service.js');
    NotificationServiceClass = mod.NotificationService;
    notificationService = mod.notificationService;
  }
  return { service: notificationService, Class: NotificationServiceClass };
}

const ACTIVITY = {
  created: () => 'Booking created',
  status: (d) => `Status: ${titleCase(d.from)} → ${titleCase(d.to)}`,
  changed: (d) => `Stay changed — ${fmtDayTime(d.check_in_at)} to ${fmtDayTime(d.check_out_at)}${d.bed_changed ? ', bed moved' : ''} · total ${rupees(d.total_paise)}`,
  payment: (d) => `Payment received — ${rupees(d.amount_paise)} via ${String(d.method).toUpperCase()} (${d.code})`,
  extra_added: (d) => `Extra added: ${d.name}${Number(d.qty) !== 1 ? ` × ${Number(d.qty)}` : ''} (${rupees(d.amount_paise)})`,
  form_c: (d) => (d.ref ? `Form C ${d.kind} report submitted — ${d.ref}` : `Form C ${d.kind} report cleared`),
  paylink_created: (d) => `Payment link sent — ${rupees(d.amount_paise)}`,
  extra_removed: (d) => `Extra removed: ${d.name} (${rupees(d.amount_paise)})`,
  discount: (d) => (Number(d.pct) ? `Discount set to ${Number(d.pct)}% (−${rupees(d.amount_paise)})` : 'Discount removed'),
  refund: (d) => `Refund — ${rupees(d.amount_paise)} via ${String(d.method).toUpperCase()} (${d.code})`,
  self_checkin: () => 'Guest completed online check-in',
};

page(null, async (ctx) => {
  const id = param('id');
  if (!uuidOk(id)) throw new Error('Open a booking from the Bookings list.');
  if (ctx.isPg) { location.replace(`tenants.html?booking=${id}`); return; }   // PG / co-living: no nightly booking page — show the tenant (032)
  const d = await rpc('booking_detail', { p_booking: id });
  const charges = await q(sb.from('booking_charges').select('*').eq('booking_id', id).order('created_at')).catch(() => []);
  const b = d.booking;
  const g = d.guest;
  const staff = ctx.can('owner', 'manager', 'front_desk');
  const live = ['pending', 'confirmed', 'checked_in'].includes(b.status);
  const editable = staff && live;
  const selfLink = b.self_checkin_token ? `${SITE_URL}/self-check-in.html?t=${b.self_checkin_token}` : null;

  // Schedule notifications for check-in and checkout (1 hour before each)
  if (staff && b.status !== 'checked_out' && b.status !== 'cancelled' && b.status !== 'no_show') {
    try {
      const { service: notifyService, Class: NotifyClass } = await getNotificationService();
      if (notifyService && NotifyClass) {
        await NotifyClass.requestPermission();
        notifyService.scheduleNotifications({
          id: b.id,
          code: b.code,
          check_in_at: b.check_in_at,
          check_out_at: b.check_out_at,
        }, (notification) => {
          toast(`🔔 ${notification.type === 'check-in' ? '✅ Check-in' : '🚪 Checkout'} reminder for booking ${b.code}`, {
            error: notification.type === 'check-out',
          });
        });
      } else {
        console.warn('notificationService not available');
      }
    } catch (notifyErr) {
      console.warn('Failed to schedule notifications:', notifyErr);
    }
  }

  document.title = `${b.code} · TheNammaStay`;
  const dlg = $('.ns-dialog');
  dlg.innerHTML = `
    <div style="padding:22px 26px;border-bottom:1px solid #F0EBDB;display:flex;justify-content:space-between;align-items:flex-start;gap:12px">
      <div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <div style="font-family:'Sora',sans-serif;font-size:18px;font-weight:700">Booking ${esc(b.code)}</div>${statusPill(b.status)}
          ${b.self_checkin_at ? '<span class="ns-pill blue">Online check-in done</span>' : ''}</div>
        <div class="ns-muted" style="font-size:12.5px;margin-top:4px">Created ${fmtDayTime(b.created_at)}${d.created_by ? ' by ' + esc(d.created_by) : ''}</div>
      </div>
      <a href="bookings.html" class="ns-x" aria-label="Close"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"></path></svg></a>
    </div>

    <div style="padding:22px 26px;display:flex;flex-direction:column;gap:20px;overflow:auto;flex:1 1 auto;min-height:0">
      <div class="ns-guestbox" style="display:flex;align-items:center;gap:12px;padding:14px;border-radius:12px;background:#FBF9F1;border:1px solid #F0EBDB">
        ${avatar(g.full_name, 38)}
        <div style="flex:1;min-width:0"><div style="font-size:13.5px;font-weight:700">${esc(g.full_name)}</div>
          <div class="ns-muted" style="font-size:11.5px">${esc([g.phone, g.email].filter(Boolean).join(' · '))}</div>
          ${g.id_type ? `<div class="ns-muted" style="font-size:11.5px">${esc(titleCase(g.id_type))}${g.id_number ? ' · ' + esc(g.id_number) : ''}${g.nationality ? ' · ' + esc(g.nationality) : ''}</div>` : ''}</div>
        <div class="ns-guestbox-actions" style="display:flex;flex-direction:column;gap:6px;align-items:flex-end">
          ${staff ? `<a href="guest-profile.html?id=${esc(g.id)}" style="font-size:12px;font-weight:700">View profile</a>` : ''}
          ${staff ? '<button type="button" class="ns-btn" id="wa-details" style="height:30px;font-size:12px;background:#25D366;border-color:#25D366">WhatsApp details</button>' : ''}
          ${g.id_doc_path || g.id_doc_back_path ? `<button type="button" class="ns-btn-ghost" id="view-id" style="height:30px;font-size:12px">View ID${g.id_doc_path && g.id_doc_back_path ? ' (front & back)' : ''}</button>` : ''}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
        ${field(roomsMode() ? 'Room' : 'Room / Bed', `<div class="ns-input" style="display:flex;align-items:center">${esc(unitName(d.bed.room, d.bed.label))}${roomsMode() ? ` · ${guestsText(b.visitors, b.children)}` : ''}</div>`)}
        ${field('Nights', `<div class="ns-input" style="display:flex;align-items:center">${b.nights} night${b.nights > 1 ? 's' : ''} · ${rupees(b.rate_paise)}/night</div>`)}
        ${field('Check-in', `<input class="ns-input" type="datetime-local" name="check_in_at" value="${toInputDT(b.check_in_at)}" ${editable && b.status !== 'checked_in' ? '' : 'disabled'}>`)}
        ${field('Check-out', `<input class="ns-input" type="datetime-local" name="check_out_at" value="${toInputDT(b.check_out_at)}" ${editable ? '' : 'disabled'}>`)}
      </div>

      <div style="border:1px solid #F0EBDB;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:8px">
        <div style="display:flex;justify-content:space-between;font-size:12.5px"><span class="ns-muted" style="font-size:12.5px">${roomsMode() ? 'Room' : 'Room'} charge (${b.nights} night${b.nights > 1 ? 's' : ''} × ${rupees(b.rate_paise)})</span><b style="font-weight:600">${rupees(b.rate_paise * b.nights)}</b></div>
        ${b.extra_paise ? `<div style="display:flex;justify-content:space-between;font-size:12.5px"><span class="ns-muted" style="font-size:12.5px">Extra adult (${b.nights} × ${rupees(b.extra_paise)})</span><b style="font-weight:600">${rupees(b.extra_paise * b.nights)}</b></div>` : ''}
        ${b.discount_paise > 0 ? `<div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;gap:8px"><span style="font-size:12.5px;color:#157A56">🎁 Regular-guest offer (${Number(b.discount_pct)}%)
            ${ctx.can('owner', 'manager') ? '<button type="button" class="ns-btn-ghost" id="disc" style="height:24px;font-size:11px;padding:0 8px;margin-left:4px">Change</button>' : ''}</span><b style="font-weight:600;color:#157A56">−${rupees(b.discount_paise)}</b></div>` : ''}
        ${charges.map((c) => `<div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;gap:8px">
            <span class="ns-muted" style="font-size:12.5px">🧾 ${esc(c.name)}${Number(c.qty) !== 1 ? ` × ${Number(c.qty)}` : ''}${c.note ? ` · ${esc(c.note)}` : ''} <span style="font-size:11px">${esc(fmtDate(c.charged_on + 'T12:00:00+05:30'))}</span></span>
            <span style="display:flex;align-items:center;gap:6px"><b style="font-weight:600">${rupees(c.amount_paise)}</b>
              ${staff && ctx.allow('add_extras') ? `<button type="button" class="ns-icon-del" style="width:26px;height:26px" data-rm-charge="${esc(c.id)}" aria-label="Remove ${esc(c.name)}" title="Remove"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 14H6L5 6"></path></svg></button>` : ''}</span></div>`).join('')}
        ${staff && ctx.allow('add_extras') && !['cancelled', 'no_show'].includes(b.status) ? '<button type="button" class="ns-btn-ghost" id="add-extra" style="height:32px;font-size:12px;align-self:flex-start">+ Add extra (food, laundry…)</button>' : ''}
        <div style="display:flex;justify-content:space-between;font-size:12.5px;padding-top:6px;border-top:1px dashed #F0EBDB"><b>Total</b><b>${rupees(b.total_paise)}</b></div>
        ${d.payments.map((p) => `<div style="display:flex;justify-content:space-between;font-size:12.5px;gap:8px">
            <span class="ns-muted" style="font-size:12.5px">${p.kind === 'refund' ? 'Refund' : 'Paid'} ${fmtDayTime(p.received_at)} ${methodPill(p.method)} ${p.reference ? '<span style="font-size:11px">' + esc(p.reference) + '</span>' : ''}
              <button type="button" class="ns-btn-ghost" data-receipt="${esc(p.code)}" style="height:24px;font-size:11px;padding:0 8px">Receipt</button></span>
            <b style="font-weight:600;color:${p.kind === 'refund' ? '#B23A3A' : '#157A56'}">${p.kind === 'refund' ? '−' : ''}${rupees(p.amount_paise)}</b></div>`).join('')}
        <div style="display:flex;justify-content:space-between;font-size:12.5px;padding-top:8px;border-top:1px solid #F0EBDB">
          <b>Balance due</b><b style="color:${b.balance_paise > 0 ? '#B23A3A' : '#157A56'}">${rupees(b.balance_paise)}</b></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
          ${b.balance_paise > 0 && ctx.allow('record_payments') && !['cancelled', 'no_show'].includes(b.status) ? '<button type="button" class="ns-btn" id="pay">Record payment</button>' : ''}
          ${ctx.can('owner', 'manager') && ctx.allow('refunds') && b.paid_paise > 0 ? '<button type="button" class="ns-btn-ghost" id="refund">Refund</button>' : ''}
          ${b.balance_paise > 0 && ctx.allow('record_payments') && ctx.can('owner', 'manager', 'front_desk') && !['cancelled', 'no_show'].includes(b.status) ? '<button type="button" class="ns-btn-ghost" id="paylink" style="color:#2D5FA6">💳 Payment link</button>' : ''}
          <button type="button" class="ns-btn-ghost" id="invoice">🧾 Invoice</button>
          ${ctx.can('owner', 'manager') && !b.discount_paise && !['cancelled', 'no_show'].includes(b.status) ? '<button type="button" class="ns-btn-ghost" id="disc" style="font-size:12px">Discount</button>' : ''}
        </div>
      </div>

      ${d.activity.length ? `<div><div class="ns-field"><label>Activity</label></div>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">
          ${d.activity.map((a) => `<div style="display:flex;gap:10px"><div style="width:7px;height:7px;border-radius:50%;background:#1C9A6C;margin-top:6px;flex-shrink:0"></div>
            <div style="font-size:12.5px"><b>${esc((ACTIVITY[a.action] || (() => titleCase(a.action)))(a.details || {}))}</b> — ${fmtDayTime(a.at)}${a.by ? ` <span style="color:#9AA3B5">by ${esc(a.by)}</span>` : ''}</div></div>`).join('')}
        </div></div>` : ''}

      ${staff ? field('Note', `<textarea class="ns-input" name="note" maxlength="2000" placeholder="Add an internal note" ${editable ? '' : 'disabled'}>${esc(b.note || '')}</textarea>`) : ''}

      ${staff && live && selfLink ? `<div style="border:1px dashed #E2DAC4;border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:8px">
          <div style="font-size:12.5px;font-weight:700">Online check-in link for the guest</div>
          <div class="ns-muted">They fill in their ID details and upload a photo before arriving.</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="ns-btn-ghost" id="copy-link">Copy link</button>
            ${g.phone ? `<a class="ns-btn-ghost" target="_blank" rel="noopener" href="https://wa.me/${esc(g.phone.replace(/\D/g, ''))}?text=${encodeURIComponent(`Hi ${g.full_name.split(' ')[0]}, your booking ${b.code} at ${d.property.name} is ready. Please check in online here: ${selfLink}`)}">Send on WhatsApp</a>` : ''}
          </div></div>` : ''}
      ${staff && !ctx.isPg && g.nationality && !/^(india|indian)$/i.test(String(g.nationality).trim()) && !['cancelled', 'no_show'].includes(b.status) ? '<div id="fc-box"></div>' : ''}
    </div>

    <div class="ns-dialog-foot" style="padding:16px 26px;border-top:1px solid #F0EBDB;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${staff && ctx.allow('cancel_bookings') && ['pending', 'confirmed'].includes(b.status) ? '<button type="button" class="ns-btn-danger" data-act="cancel">Cancel booking</button>' : ''}
        ${staff && ctx.allow('delete_bookings') ? '<button type="button" class="ns-btn-danger" id="del-booking" title="Remove a booking entered by mistake">Delete booking</button>' : ''}
        ${staff && ['pending', 'confirmed'].includes(b.status) && new Date(b.check_in_at) < new Date() ? '<button type="button" class="ns-btn-ghost" data-act="no_show">Mark no-show</button>' : ''}
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        ${editable ? '<button type="button" class="ns-btn-ghost" id="save">Save changes</button>' : ''}
        ${staff && b.status === 'pending' ? '<button type="button" class="ns-btn-ghost" data-act="confirm">Confirm booking</button>' : ''}
        ${staff && ['pending', 'confirmed'].includes(b.status) ? '<button type="button" class="ns-btn" data-act="check_in">Check in</button>' : ''}
        ${staff && ['checked_in', 'checked_out'].includes(b.status) ? '<button type="button" class="ns-btn" data-act="check_out">Check out</button>' : ''}
        ${!staff || !live ? '<a class="ns-btn-ghost" href="bookings.html">Close</a>' : ''}
      </div>
    </div>`;

  const val = (n) => dlg.querySelector(`[name="${n}"]`)?.value;
  mountBookingGuests({ ctx, booking: b, anchor: dlg.querySelector('.ns-guestbox') }).catch(() => {});
  if (isResort()) mountBookingResort({ ctx, booking: b, anchor: dlg.querySelector('.ns-guestbox') }).catch(() => {});   // (034)
  if (hostExtras()) mountBookingHomestay({ ctx, booking: b, guest: g, bed: d.bed, anchor: dlg.querySelector('.ns-guestbox'), selfLink }).catch(() => {});   // (033)
  $('#wa-details')?.addEventListener('click', () => sendBookingWhatsApp(b.id).catch((e) => toast(e.message, { error: true })));
  if (staff && param('new')) {                                   // just created → offer to send details
    history.replaceState(null, '', 'booking-detail.html?id=' + b.id);
    sendBookingWhatsApp(b.id, { justSaved: true }).catch(() => {});
  }
  $('#view-id')?.addEventListener('click', () => viewIdDocs({ front: g.id_doc_path, back: g.id_doc_back_path, name: g.full_name }).catch((e) => toast(e.message, { error: true })));
  $('#copy-link')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(selfLink); toast('Link copied.'); } catch { prompt('Copy this link:', selfLink); }
  });

  $('#save')?.addEventListener('click', async (e) => {
    e.target.disabled = true;
    try {
      await rpc('update_booking', { p_booking: b.id, p: {
        check_in_at: fromInputDT(val('check_in_at')), check_out_at: fromInputDT(val('check_out_at')), note: val('note') ?? '',
      } });
      toast('Changes saved.'); location.reload();
    } catch (err) { toast(err.message, { error: true }); e.target.disabled = false; }
  });

  const LABEL = { confirm: 'Confirm booking', check_in: 'Check in', check_out: 'Check out', cancel: 'Cancel booking', no_show: 'Mark as no-show' };
  dlg.querySelectorAll('[data-act]').forEach((btn) => btn.addEventListener('click', async () => {
    const act = btn.dataset.act;
    if (['cancel', 'no_show'].includes(act)
      && !await confirmDialog(LABEL[act], `${LABEL[act]} ${b.code} for ${g.full_name}? This frees the ${W.unit}.`, { confirmLabel: LABEL[act], danger: true })) return;
    btn.disabled = true;
    try {
      await rpc('booking_action', { p_booking: b.id, p_action: act, p_force: false });
      if (act === 'check_out') {
        try {
          const { service: notifyService } = await getNotificationService();
          notifyService?.clearNotifications(b.id);
        } catch (notifyErr) {
          console.warn('Failed to clear notifications:', notifyErr);
        }
      }
      toast(`${LABEL[act]} — done.`); location.reload();
    } catch (err) {
      btn.disabled = false;
      if (act === 'check_out' && /Balance/.test(err.message)) {
        if (await confirmDialog('Balance still due', err.message + ' Check out anyway?', { confirmLabel: 'Check out anyway', danger: true })) {
          await rpc('booking_action', { p_booking: b.id, p_action: act, p_force: true });
          try {
            const { service: notifyService } = await getNotificationService();
            notifyService?.clearNotifications(b.id);
          } catch (notifyErr) {
            console.warn('Failed to clear notifications:', notifyErr);
          }
          location.reload();
        }
      } else toast(err.message, { error: true });
    }
  }));

  $('#del-booking')?.addEventListener('click', () => deleteBookingDialog({
    ctx, id: b.id, guest: g.full_name, room: d.bed.room, bed: d.bed.label, checkIn: b.check_in_at, checkOut: b.check_out_at,
    status: b.status, paidPaise: b.paid_paise, paymentsCount: d.payments.length, createdAt: b.created_at,
    onDone: () => setTimeout(() => { location.href = 'bookings.html'; }, 600),
  }));
  $('#pay')?.addEventListener('click', () => paymentDialog('payment'));
  $('#add-extra')?.addEventListener('click', () => addExtraDialog());
  // ---- Form C status for foreign guests
  (async () => {
    const box = document.getElementById('fc-box'); if (!box) return;
    const fc = await q(sb.from('form_c').select('*').eq('booking_id', b.id)).then((r) => r[0] || {}).catch(() => null);
    if (fc === null) { box.remove(); return; }                                    // database not updated yet (024)
    const due = new Date(new Date(b.arrived_at || b.check_in_at).getTime() + 864e5); const ms = due - Date.now();
    const st = fc.arrival_at ? `<span class="ns-pill green">Arrival reported ✓ ${esc(fc.arrival_ref || '')}</span>${fc.departure_at ? ` <span class="ns-pill green">Departure ✓ ${esc(fc.departure_ref || '')}</span>` : b.status === 'checked_out' ? ' <span class="ns-pill amber">Departure report due</span>' : ''}`
      : b.status === 'checked_in' ? `<span class="ns-pill ${ms < 0 ? 'red' : ms < 6 * 36e5 ? 'amber' : 'blue'}">${ms < 0 ? 'Form C overdue' : `Form C due in ${Math.floor(ms / 36e5)}h`}</span>`
      : '<span class="ns-pill grey">Form C after check-in (within 24 h)</span>';
    box.innerHTML = `<div class="fc-bk"><span><b>🌍 Foreign guest · Form C</b><br>${st}</span><a class="ns-btn-ghost" href="formc.html" style="height:32px;font-size:12px">Open Form C</a></div>`;
  })();
  $('#invoice')?.addEventListener('click', () => openInvoice(b.id).catch((e) => toast(e.message, { error: true })));
  // ---- online payment links (Razorpay)
  const fnCall = async (body) => { const { data, error } = await sb.functions.invoke('razorpay', { body });
    if (error || data?.error) { let m = data?.error || error?.message; try { const j = await error?.context?.json?.(); if (j?.error) m = j.error; } catch { /* ignore */ } throw new Error(m || 'Payment link service unavailable.'); } return data; };
  const links = await rpc('paylink_list', { p_booking: b.id }).catch(() => []);
  if (links.some((l) => l.status === 'created')) {                       // guest may have paid since — ask Razorpay quietly
    fnCall({ action: 'check', booking_id: b.id }).then((r) => { if (r?.paid) { toast('Online payment received ✓'); setTimeout(() => location.reload(), 900); } }).catch(() => {});
  }
  $('#paylink')?.addEventListener('click', () => {
    const st = { link: null };
    const waText = (url, amt) => `Hello ${g.full_name.split(' ')[0]}, please pay ${rupees(amt)} for your stay at ${d.property.name} (booking ${b.code}) securely here: ${url}`;
    const m = modal({
      title: '💳 Online payment link', width: 520,
      body: `<div style="display:flex;flex-direction:column;gap:12px">
          <div class="ns-muted" style="font-size:13px">The guest pays by UPI, card or net banking on Razorpay. TheNammaStay marks it paid automatically.</div>
          ${field('Amount (₹)', `<input class="ns-input" name="amt" inputmode="decimal" value="${b.balance_paise / 100}">`, `Balance due: ${rupees(b.balance_paise)}`)}
          <div id="pl-out"></div>
          ${links.length ? `<div><div class="ns-muted" style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px">Earlier links</div>
            ${links.map((l) => `<div class="pl-row"><span>${rupees(l.amount_paise)} · ${fmtDayTime(l.created_at)}</span>
              <span class="ns-pill ${l.status === 'paid' ? 'green' : l.status === 'created' ? 'amber' : 'grey'}">${{ created: 'Waiting', paid: 'Paid', expired: 'Expired', cancelled: 'Cancelled' }[l.status]}</span></div>`).join('')}</div>` : ''}
        </div>`,
      actions: [{ label: 'Close' }, { label: 'Create link', kind: 'primary', onClick: async (el) => {
        const amt = toPaise(el.querySelector('[name=amt]').value);
        if (!(amt >= 100) || amt > b.balance_paise) throw new Error(`Enter ₹1 to ${rupees(b.balance_paise)}.`);
        const r = await fnCall({ action: 'create', booking_id: b.id, amount_paise: amt });
        const phone = String(g.phone || '').replace(/\D/g, '');
        el.querySelector('#pl-out').innerHTML = `<div class="pl-box"><div class="pl-url">${esc(r.short_url)}</div>
          <div class="pl-acts"><button type="button" class="ns-btn-ghost" data-pl-copy>Copy</button>
            <a class="ns-btn" style="background:#25D366;border-color:#25D366" target="_blank" rel="noopener" href="https://wa.me/${phone}?text=${encodeURIComponent(waText(r.short_url, amt))}">Send on WhatsApp</a>
            <a class="ns-btn-ghost" target="_blank" rel="noopener" href="${esc(r.short_url)}">Open</a></div>
          <div class="ns-help">Valid for 7 days. The guest also gets it by SMS/email when their number/email is saved.${DEMO ? ' <button type="button" class="ns-btn-ghost" data-pl-sim style="height:28px;font-size:11.5px;margin-left:6px">Demo: guest pays</button>' : ''}</div></div>`;
        el.querySelector('[data-pl-copy]').onclick = async () => { try { await navigator.clipboard.writeText(r.short_url); toast('Link copied.'); } catch { toast(r.short_url); } };
        el.querySelector('[data-pl-sim]')?.addEventListener('click', async () => { await sb.functions.invoke('razorpay', { body: { action: 'demo_pay', link_id: r.id } }); toast('Online payment received ✓'); location.reload(); });
        el.querySelector('.ns-modal-foot .ns-btn')?.remove();
        return false;
      } }],
    });
    void m; void st;
  });
  dlg.querySelectorAll('[data-receipt]').forEach((btn) => btn.addEventListener('click', async () => {
    const pay = d.payments.find((x) => x.code === btn.dataset.receipt);
    const prop = await q(sb.from('properties').select('*').eq('id', d.property.id).limit(1)).then((r) => r[0] || d.property).catch(() => d.property);
    openReceipt(receiptDoc({ property: prop, guest: g, payment: pay,
      booking: { code: b.code, room: `${d.bed.room} · ${d.bed.label}`, check_in_at: b.check_in_at, check_out_at: b.check_out_at, total_paise: b.total_paise, paid_paise: b.paid_paise, balance_paise: b.balance_paise } }));
  }));
  $('#disc')?.addEventListener('click', () => modal({
    title: 'Discount on this booking', width: 440,
    body: `${field('Discount on the stay (%)', `<input class="ns-input" name="pct" type="number" min="0" max="50" step="0.5" value="${Number(b.discount_pct) || ''}" placeholder="e.g. 10">`, 'Applies to the room charge (not extras). 0 removes it. Maximum 50%.')}`,
    actions: [{ label: 'Cancel' }, { label: 'Save', kind: 'primary', onClick: async (el) => {
      const pct = Number(el.querySelector('[name=pct]').value || 0);
      if (!(pct >= 0 && pct <= 50)) throw new Error('Enter 0 to 50.');
      await rpc('set_booking_discount', { p_booking: b.id, p_pct: pct }); toast(pct ? `${pct}% discount applied.` : 'Discount removed.'); location.reload();
    } }],
  }));
  dlg.querySelectorAll('[data-rm-charge]').forEach((btn) => btn.addEventListener('click', async () => {
    const c = charges.find((x) => x.id === btn.dataset.rmCharge);
    if (!await confirmDialog('Remove extra', `Remove ${c.name} (${rupees(c.amount_paise)}) from this bill?`, { confirmLabel: 'Remove', danger: true })) return;
    try { await rpc('remove_charge', { p_charge: c.id }); toast('Extra removed.'); location.reload(); } catch (e) { toast(e.message, { error: true }); }
  }));
  async function addExtraDialog() {
    const items = await q(sb.from('extra_items').select('*').eq('property_id', b.property_id).eq('is_active', true).order('sort').order('name')).catch(() => []);
    let pick = null;
    const m = modal({
      title: `Add extra · ${g.full_name}`, width: 560,
      body: `${items.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap" id="ex-items">${items.map((it) => `<button type="button" class="ns-chip" data-item="${esc(it.id)}">${esc(it.name)} · ${rupees(it.price_paise)}${it.unit && it.unit !== 'each' ? ' / ' + esc(it.unit) : ''}</button>`).join('')}
          <button type="button" class="ns-chip" data-item="">Something else…</button></div>`
          : `<div class="ns-demo-hint">No price list yet — type the item below. ${ctx.can('owner', 'manager') ? 'Set up your extras in <a href="settings.html?tab=rooms" style="font-weight:800">Settings → Room types & pricing</a>.' : ''}</div>`}
        <div style="display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:10px">
          ${field('Item', '<input class="ns-input" name="name" maxlength="80" placeholder="e.g. Breakfast">')}
          ${field('Price (₹)', '<input class="ns-input" name="price" inputmode="decimal" placeholder="0">')}
          ${field('Quantity', '<input class="ns-input" name="qty" type="number" min="0.5" max="999" step="0.5" value="1">')}</div>
        ${field('Note (optional)', '<input class="ns-input" name="note" maxlength="200" placeholder="e.g. 2 plates, Tuesday">')}
        <div id="ex-total" style="font-size:14px;font-weight:800;text-align:right"></div>`,
      actions: [{ label: 'Cancel' }, { label: 'Add to bill', kind: 'primary', onClick: async (el) => {
        const v = (n) => el.querySelector(`[name=${n}]`).value.trim();
        const qty = Number(v('qty')); const price = toPaise(v('price'));
        if (!v('name')) throw new Error('Choose an item or type what it’s for.');
        if (!(qty > 0)) throw new Error('Enter a quantity.');
        if (!(price >= 0)) throw new Error('Enter the price.');
        await rpc('add_charge', { p_booking: b.id, p: pick && pick.name === v('name')
          ? { item_id: pick.id, qty, unit_price_paise: price, note: v('note') }
          : { name: v('name'), unit_price_paise: price, qty, note: v('note'), category: 'other' } });
        toast(`${v('name')} added to the bill.`); location.reload();
      } }],
    });
    const f = (n) => m.el.querySelector(`[name=${n}]`);
    const total = () => { const t = Math.round((Number(f('qty').value) || 0) * (toPaise(f('price').value || '0') || 0)); m.el.querySelector('#ex-total').textContent = t ? `Adds ${rupees(t)} to the bill` : ''; };
    m.el.querySelectorAll('[data-item]').forEach((c) => c.addEventListener('click', () => {
      m.el.querySelectorAll('[data-item]').forEach((x) => x.classList.toggle('is-on', x === c));
      pick = items.find((x) => x.id === c.dataset.item) || null;
      f('name').value = pick ? pick.name : ''; f('price').value = pick ? pick.price_paise / 100 : ''; (pick ? f('qty') : f('name')).focus(); total();
    }));
    ['qty', 'price'].forEach((n) => f(n).addEventListener('input', total));
  }
  $('#refund')?.addEventListener('click', () => paymentDialog('refund'));

  function paymentDialog(kind) {
    const max = kind === 'refund' ? b.paid_paise : b.balance_paise;
    const upi = kind === 'payment' && d.property.upi_id;
    const m = modal({
      title: kind === 'refund' ? `Refund · ${b.code}` : `Record payment · ${b.code}`,
      body: `
        ${field('Amount (₹)', `<input class="ns-input" name="amount" inputmode="decimal" value="${max / 100}">`, `${kind === 'refund' ? 'Paid so far' : 'Balance due'}: ${rupees(max)}`)}
        ${field('Method', `<select class="ns-input" name="method">${options(METHOD_OPTIONS, 'upi')}</select>`)}
        ${field('Reference', '<input class="ns-input" name="reference" autocomplete="off" placeholder="UPI transaction ID (UTR) / slip no.">',
          'For UPI, copy the 12-digit UTR from the guest’s payment screen. Check it arrived in your bank app before saving.')}
        ${upi ? '<div id="qr-box" style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px;border:1px solid #F0EBDB;border-radius:12px"><div class="ns-muted">Guest scans to pay ' + esc(d.property.upi_id) + '</div><img id="qr" alt="UPI QR code" width="200" height="200"></div>' : ''}
        ${!upi && kind === 'payment' && ctx.can('owner', 'manager') ? '<div class="ns-help">Add your UPI ID in Settings to show a payment QR here.</div>' : ''}`,
      actions: [{ label: 'Cancel' }, {
        label: kind === 'refund' ? 'Record refund' : 'Save payment', kind: 'primary', onClick: async (el) => {
          const amount = toPaise(el.querySelector('[name=amount]').value);
          if (!(amount > 0)) throw new Error('Enter a valid amount.');
          await rpc('record_payment', {
            p_booking: b.id, p_amount_paise: amount, p_method: el.querySelector('[name=method]').value,
            p_reference: el.querySelector('[name=reference]').value || null, p_kind: kind, p_note: null,
          });
          toast(kind === 'refund' ? 'Refund recorded.' : 'Payment saved.');
          location.reload();
        },
      }],
    });
    if (upi) {
      const amt = m.el.querySelector('[name=amount]');
      const method = m.el.querySelector('[name=method]');
      const draw = async () => {
        const p = toPaise(amt.value);
        m.el.querySelector('#qr-box').hidden = method.value !== 'upi' || !(p > 0);
        if (p > 0) {
          const url = await qrDataUrl(upiLink({ upiId: d.property.upi_id, payee: d.property.name, amountPaise: p, note: b.code }));
          if (url) m.el.querySelector('#qr').src = url; else m.el.querySelector('#qr-box').hidden = true;
        }
      };
      amt.addEventListener('input', draw); method.addEventListener('change', draw); draw();
    }
  }
});
