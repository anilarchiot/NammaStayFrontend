import { unitName,
  W, roomsMode, page, rpc, content, setSubtitle, headerSearch, esc, rupees, fmtDayTime, fmtWeekday, ymd, addDays,
  avatar, statusPill, payPill, param, $, toast, confirmDialog,
} from '../core.js';

const CAN_CHECK_IN = ['pending', 'confirmed'];
const CAN_CHECK_OUT = ['checked_in'];

const CHIPS = [['', 'All'], ['confirmed', 'Confirmed'], ['pending', 'Pending'], ['checked_in', 'Checked-in'],
  ['checked_out', 'Checked-out'], ['cancelled', 'Cancelled'], ['no_show', 'No-show']];

page('bookings', async (ctx) => {
  const state = { status: param('status') || '', q: param('q') || '', cursor: null, loading: false, nearest: false, upcoming: [], shown: 0, request: 0 };
  const staff = ctx.can('owner', 'manager', 'front_desk');
  const cols = staff ? 9 : 8;
  const selected = new Map();   // booking id → { status, code, guest }
  headerSearch('Search name, phone or BK-number…', (v) => { state.q = v; reload(); }, state.q);

  const today = ymd();
  const [series, counts] = await Promise.all([
    rpc('occupancy_series', { p_property: ctx.property_id, p_from: today, p_to: addDays(today, 6) }),
    rpc('booking_status_counts', { p_property: ctx.property_id }),
  ]);
  setSubtitle(`${counts.all || 0} recent & upcoming bookings · ${ctx.property_name}`);

  const avail = series.map((s) => {
    const r = s.total ? s.occupied / s.total : 0;
    const [bg, fg] = r >= 0.95 ? ['#FCE9E9', '#B23A3A'] : r >= 0.85 ? ['#FCF0DC', '#966016'] : ['#E9F5EE', '#157A56'];
    return { head: fmtWeekday(s.day), cell: `<div style="text-align:center;font-size:12px;font-weight:800;color:${fg};background:${bg};border-radius:6px;padding:4px 0" title="${s.total - s.occupied} ${W.units} free">${s.occupied}/${s.total}</div>` };
  });

  content(`
    <div class="ns-card" style="border-radius:14px;padding:16px 20px;display:flex;align-items:center;gap:0">
      <div style="width:150px;font-size:12px;font-weight:700;color:#6B7280">${W.Unit} availability</div>
      <div style="flex:1;display:grid;grid-template-columns:repeat(7,1fr);gap:8px">
        ${avail.map((a) => `<div style="text-align:center;font-size:11px;color:#6B7280;font-weight:600">${a.head}</div>`).join('')}
        ${avail.map((a) => a.cell).join('')}
      </div>
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
      <div style="display:flex;gap:8px;flex-wrap:wrap" role="tablist" aria-label="Filter by status">
        ${CHIPS.map(([v, l]) => `<button type="button" class="ns-chip${v === state.status ? ' is-on' : ''}" data-status="${v}" role="tab" aria-selected="${v === state.status}">
            ${l} (${v ? counts[v] || 0 : counts.all || 0})</button>`).join('')}
      </div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <button type="button" class="ns-chip" id="nearest" aria-pressed="false">Nearest check-in</button>
        <div class="ns-muted" style="font-weight:600" id="sort-label">Newest check-in first</div>
      </div>
    </div>
    <div class="ns-card" style="padding:0;overflow:hidden">
      ${staff ? `<div class="bk-bulk" id="bulk-bar" hidden role="region" aria-label="Bulk actions">
        <span class="bk-bulk-count" id="bulk-count" aria-live="polite"></span>
        <div class="bk-bulk-actions">
          <button type="button" class="ns-btn" id="bulk-in">Check in</button>
          <button type="button" class="ns-btn" id="bulk-out">Check out</button>
          <button type="button" class="ns-btn-ghost" id="bulk-clear">Clear</button>
        </div>
      </div>` : ''}
      <div style="overflow-x:auto">
        <table class="ns-table" style="min-width:820px">
          <thead><tr>${staff ? '<th class="bk-sel"><input type="checkbox" class="ns-check" id="sel-all" aria-label="Select all bookings shown"></th>' : ''}<th>Guest</th><th>Booking</th><th>${roomsMode() ? "Room" : "Room / Bed"}</th><th>Check-in</th><th>Check-out</th>
            <th>Amount</th><th>Payment</th><th>Status</th></tr></thead>
          <tbody id="rows"></tbody>
        </table>
      </div>
      <div style="padding:14px;text-align:center;border-top:1px solid #F3EFE1" id="more-wrap" hidden>
        <button type="button" class="ns-btn-ghost" id="more">Load more</button></div>
    </div>`);

  document.querySelectorAll('[data-status]').forEach((b) => b.addEventListener('click', () => {
    state.status = b.dataset.status;
    document.querySelectorAll('[data-status]').forEach((x) => {
      x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', x === b);
    });
    reload();
  }));
  $('#nearest').addEventListener('click', (e) => {
    state.nearest = !state.nearest;
    e.currentTarget.classList.toggle('is-on', state.nearest);
    e.currentTarget.setAttribute('aria-pressed', String(state.nearest));
    $('#sort-label').textContent = state.nearest ? 'Upcoming check-ins, nearest first' : 'Newest check-in first';
    reload();
  });
  $('#more').addEventListener('click', () => load(false));

  const tbody = $('#rows');
  tbody.addEventListener('click', (e) => {
    if (e.target.closest('.bk-sel')) return;
    const tr = e.target.closest('tr[data-href]'); if (tr) location.href = tr.dataset.href;
  });
  tbody.addEventListener('keydown', (e) => {
    if (e.target.closest('.bk-sel')) return;
    const tr = e.target.closest('tr[data-href]'); if (tr && e.key === 'Enter') location.href = tr.dataset.href;
  });

  // ---- Bulk check-in / check-out (staff only)
  const boxes = () => [...tbody.querySelectorAll('input[data-sel]')];
  function syncBulk() {
    if (!staff) return;
    const all = boxes();
    const n = selected.size;
    const ins = [...selected.values()].filter((s) => CAN_CHECK_IN.includes(s.status)).length;
    const outs = [...selected.values()].filter((s) => CAN_CHECK_OUT.includes(s.status)).length;
    $('#bulk-bar').hidden = !n;
    $('#bulk-count').textContent = `${n} selected`;
    $('#bulk-in').disabled = !ins;
    $('#bulk-in').textContent = ins ? `Check in (${ins})` : 'Check in';
    $('#bulk-out').disabled = !outs;
    $('#bulk-out').textContent = outs ? `Check out (${outs})` : 'Check out';
    const on = all.filter((c) => c.checked).length;
    $('#sel-all').checked = !!all.length && on === all.length;
    $('#sel-all').indeterminate = on > 0 && on < all.length;
  }
  function toggle(cb) {
    if (cb.checked) selected.set(cb.dataset.sel, { status: cb.dataset.st, code: cb.dataset.code });
    else selected.delete(cb.dataset.sel);
    cb.closest('tr').classList.toggle('is-selected', cb.checked);
  }
  if (staff) {
    tbody.addEventListener('change', (e) => { if (e.target.matches('input[data-sel]')) { toggle(e.target); syncBulk(); } });
    $('#sel-all').addEventListener('change', (e) => {
      boxes().forEach((cb) => { cb.checked = e.target.checked; toggle(cb); });
      syncBulk();
    });
    $('#bulk-clear').addEventListener('click', () => { boxes().forEach((cb) => { cb.checked = false; toggle(cb); }); selected.clear(); syncBulk(); });
    $('#bulk-in').addEventListener('click', () => runBulk('check_in'));
    $('#bulk-out').addEventListener('click', () => runBulk('check_out'));
  }

  async function runBulk(act) {
    const eligible = act === 'check_in' ? CAN_CHECK_IN : CAN_CHECK_OUT;
    const ids = [...selected].filter(([, s]) => eligible.includes(s.status)).map(([id]) => id);
    if (!ids.length) return;
    const label = act === 'check_in' ? 'Check in' : 'Check out';
    const skipped = selected.size - ids.length;
    if (!await confirmDialog(`${label} ${ids.length} booking${ids.length === 1 ? '' : 's'}?`,
      `${label} ${ids.length} selected booking${ids.length === 1 ? '' : 's'}.${skipped ? ` ${skipped} selected booking${skipped === 1 ? ' is' : 's are'} not eligible and will be skipped.` : ''}`,
      { confirmLabel: label })) return;
    const btns = ['#bulk-in', '#bulk-out', '#bulk-clear'].map((s) => $(s));
    btns.forEach((b) => { b.disabled = true; });
    $('#bulk-count').textContent = `Working… 0 / ${ids.length}`;
    let done = 0;
    const balanceDue = [];
    const failed = [];
    for (const id of ids) {
      try {
        await rpc('booking_action', { p_booking: id, p_action: act, p_force: false });
        done++;
      } catch (err) {
        if (act === 'check_out' && /Balance/.test(err.message)) balanceDue.push(id);
        else failed.push(`${selected.get(id)?.code || id}: ${err.message}`);
      }
      $('#bulk-count').textContent = `Working… ${done + balanceDue.length + failed.length} / ${ids.length}`;
    }
    if (balanceDue.length && await confirmDialog('Balance still due',
      `${balanceDue.length} booking${balanceDue.length === 1 ? ' has' : 's have'} a balance due (${balanceDue.map((id) => selected.get(id)?.code).join(', ')}). Check out anyway?`,
      { confirmLabel: 'Check out anyway', danger: true })) {
      for (const id of balanceDue) {
        try { await rpc('booking_action', { p_booking: id, p_action: act, p_force: true }); done++; }
        catch (err) { failed.push(`${selected.get(id)?.code || id}: ${err.message}`); }
      }
    } else if (balanceDue.length) failed.push(`${balanceDue.length} left checked in (balance due)`);
    toast(`${label}: ${done} done${failed.length ? ` · ${failed.length} not done — ${failed.slice(0, 3).join('; ')}` : '.'}`,
      { error: !!failed.length && !done, ms: failed.length ? 8000 : 3500 });
    await refreshCounts();
    reload();
  }

  async function refreshCounts() {
    try {
      const c = await rpc('booking_status_counts', { p_property: ctx.property_id });
      document.querySelectorAll('[data-status]').forEach((b) => {
        const label = CHIPS.find(([v]) => v === b.dataset.status)?.[1];
        b.textContent = `${label} (${b.dataset.status ? c[b.dataset.status] || 0 : c.all || 0})`;
      });
      setSubtitle(`${c.all || 0} recent & upcoming bookings · ${ctx.property_name}`);
    } catch { /* counts are cosmetic; the list reload still shows the truth */ }
  }

  function reload() {
    selected.clear();
    state.request++;
    state.loading = false;
    state.cursor = null;
    state.upcoming = [];
    state.shown = 0;
    tbody.innerHTML = '';
    $('#more-wrap').hidden = true;
    syncBulk();
    load(true);
  }

  async function load(first) {
    if (state.loading) return;
    state.loading = true;
    $('#more').disabled = true;
    const request = state.request;
    const nearest = state.nearest;
    const status = state.status;
    const q = state.q;
    const query = (cursor, limit) => rpc('list_bookings', {
      p_property: ctx.property_id, p_status: status || null, p_q: q || null,
      p_cursor_check_in: cursor?.at || null, p_cursor_id: cursor?.id || null, p_limit: limit,
    });
    try {
      if (nearest) {
        if (first) {
          tbody.innerHTML = '<tr><td colspan="${cols}" class="ns-empty">Loading upcoming check-ins…</td></tr>';
          const currentDay = ymd();
          const upcoming = [];
          let cursor = null;
          let batch;
          do {
            batch = await query(cursor, 100);
            if (request !== state.request) return;
            upcoming.push(...batch.filter((b) => ymd(b.check_in_at) >= currentDay));
            const last = batch[batch.length - 1];
            cursor = last ? { at: last.check_in_at, id: last.id } : null;
          } while (batch.length === 100 && ymd(cursor.at) >= currentDay);
          upcoming.sort((a, b) => new Date(a.check_in_at) - new Date(b.check_in_at) || a.id.localeCompare(b.id));
          state.upcoming = upcoming;
          tbody.innerHTML = '';
        }
        const rows = state.upcoming.slice(state.shown, state.shown + 30);
        if (first && !rows.length) {
          tbody.innerHTML = `<tr><td colspan="${cols}" class="ns-empty">${q ? 'No upcoming check-ins match your search.' : 'No upcoming check-ins for this filter.'}</td></tr>`;
        }
        tbody.insertAdjacentHTML('beforeend', rows.map(row).join(''));
        state.shown += rows.length;
        $('#more-wrap').hidden = state.shown >= state.upcoming.length;
        return;
      }
      const rows = await query(state.cursor, 30);
      if (request !== state.request) return;
      if (first && !rows.length) {
        tbody.innerHTML = `<tr><td colspan="${cols}" class="ns-empty">${q ? 'No bookings match your search.' : 'No bookings here yet.'}</td></tr>`;
      }
      tbody.insertAdjacentHTML('beforeend', rows.map(row).join(''));
      const last = rows[rows.length - 1];
      state.cursor = last ? { at: last.check_in_at, id: last.id } : null;
      $('#more-wrap').hidden = rows.length < 30;
    } catch (e) {
      if (request !== state.request) return;
      tbody.innerHTML = `<tr><td colspan="${cols}" class="ns-empty">${esc(e.message)}</td></tr>`;
    } finally {
      if (request === state.request) { state.loading = false; $('#more').disabled = false; syncBulk(); }
    }
  }

  function row(b) {
    const actionable = CAN_CHECK_IN.includes(b.status) || CAN_CHECK_OUT.includes(b.status);
    const sel = !staff ? '' : `<td class="bk-sel">${actionable
      ? `<input type="checkbox" class="ns-check" data-sel="${esc(b.id)}" data-st="${esc(b.status)}" data-code="${esc(b.code)}" aria-label="Select ${esc(b.code)} · ${esc(b.guest_name)}">`
      : ''}</td>`;
    return `<tr data-href="booking-detail.html?id=${esc(b.id)}" tabindex="0">${sel}
      <td><div style="display:flex;align-items:center;gap:10px">${avatar(b.guest_name)}<div>
        <div style="font-size:13px;font-weight:700">${esc(b.guest_name)}</div>
        <div class="ns-muted" style="font-size:11px">${esc(b.guest_phone || '')}</div></div></div></td>
      <td style="font-weight:600">${esc(b.code)}</td>
      <td>${esc(unitName(b.room_name, b.bed_label))}</td>
      <td>${fmtDayTime(b.check_in_at)}</td>
      <td>${fmtDayTime(b.check_out_at)}</td>
      <td style="font-weight:700">${rupees(b.total_paise)}</td>
      <td>${['cancelled', 'no_show'].includes(b.status) && !b.paid_paise ? '—' : payPill(b.total_paise, b.paid_paise)}</td>
      <td>${statusPill(b.status)}</td></tr>`;
  }

  await load(true);
});
