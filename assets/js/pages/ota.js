// OTA calendar sync (iCal) — export each bed/room's NammaStay calendar to OTAs, import OTA calendars back.
import { fmtDate, rupees, modal, page, rpc, sb, content, setSubtitle, headerActions, esc, toast, confirmDialog, field, options, showFatal, W,
  FUNCTIONS_URL, OTA, DEMO, $, $$ } from '../core.js';
import { otaIcon, OTA_LIST } from '../ota-icons.js';
import { requireAddon } from '../addon-gate.js';
import { wireBedList } from '../bed-list.js';

const ADDON = {
  rpc: 'ota_addon', name: 'OTA sync', eyebrow: 'OTA SYNC', ctaLabel: 'Turn on OTA sync',
  ownerHeading: 'Sell on many OTAs without double bookings', staffHeading: 'OTA sync is off for this property',
  channels: true,
  features: ['Connect several OTAs at the same time', 'A night booked on one site closes on all the others', 'OTA bookings show up on your TheNammaStay calendar', 'Automatic sync every 30 minutes'],
  ownerText: 'Connect Airbnb, Booking.com, Agoda and more so availability and bookings stay in step automatically and double bookings are avoided.',
  staffText: 'Ask the property owner to turn on OTA sync. Once enabled, your calendars stay in step with the OTAs.',
  asideIcon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 007.07 0l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 00-7.07 0l-3 3A5 5 0 0011 21.07l1.71-1.71"></path></svg>',
  asideOwner: ['Your calendars stay in sync with every OTA', 'Nights booked here close on the OTAs, and OTA bookings appear on your calendar.'],
  asideStaff: ['OTA sync is managed by the owner', 'Your current access and bookings are unchanged.'],
};

const ago = (iso) => {
  if (!iso) return 'not synced yet';
  const m = Math.round((Date.now() - new Date(iso)) / 60000);
  return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`;
};
const HOWTO = [
  ['airbnb', 'Airbnb', 'Listing → <b>Availability</b> → <b>Connect calendars</b> (Sync calendars). <b>Export</b>: copy Airbnb’s link and add it here. <b>Import</b>: “Connect another calendar” → paste TheNammaStay link.'],
  ['booking', 'Booking.com', 'Extranet → <b>Rates & availability</b> → <b>Sync calendars</b> (if your listing offers it — mostly homes & apartments). Export Booking.com’s link → add it here; import TheNammaStay link there.'],
  ['agoda', 'Agoda', 'YCS → <b>Calendar</b> → <b>Calendar sync / iCal</b> (homes listings). Same two steps.'],
  ['vrbo', 'Vrbo', 'Calendar → <b>Import & export</b>. Same two steps.'],
  ['google', 'Google Calendar', 'Settings → your calendar → <b>Secret address in iCal format</b> → add it here (e.g. owner’s personal blocks).'],
];
const isChannexPropertyId = (id) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

page('ota', async (ctx) => {
  if (!ctx.isAdmin && !ctx.can('owner', 'manager')) { showFatal('Only the owner or manager can set up OTA sync.'); return; }
  if (!await requireAddon(ctx, ADDON)) return;
  const canEdit = ctx.canManageRooms();
  const bl = { find: '', collapsed: new Set() };   // bed list search and collapsed rooms, kept across redraws
  headerActions().innerHTML = '<button type="button" class="ns-btn ns-refresh-button" id="sync-now"><svg class="ns-refresh-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 2v6h-6"></path><path d="M21 13a9 9 0 1 1-2.64-6.36L21 8"></path></svg><span>Sync calendars</span></button>';

  async function draw() {
    const beds = await rpc('ota_overview', { p_property: ctx.property_id });
    const feeds = beds.flatMap((b) => b.feeds);
    const errs = feeds.filter((f) => f.last_status === 'error').length;
    const lastSync = feeds.map((f) => f.last_synced_at).filter(Boolean).sort().pop();
    setSubtitle(`${feeds.length} OTA calendar${feeds.length === 1 ? '' : 's'} connected · last sync ${ago(lastSync)}${errs ? ` · ${errs} need attention` : ''}`);
    const groups = new Map();
    beds.forEach((b) => { if (!groups.has(b.room)) groups.set(b.room, []); groups.get(b.room).push(b); });
    content(`
      <div id="cx-card"></div>
      <div class="ns-card ota-intro">
        <div class="ns-h3">Connect as many OTAs as you like — all in step with TheNammaStay</div>
        <div class="ns-muted">Add one calendar for each OTA you sell on. Every OTA you connect shares availability, so a night booked anywhere closes everywhere.</div>
        <div class="ota-chips">${OTA_LIST.map((o) => {
          const n = feeds.filter((f) => f.channel === o.key).length;
          return `<span class="ota-chip${n ? ' is-on' : ''}">${otaIcon(o)}${esc(o.name)}<em>${n ? `✓ ${n} connected` : 'Not connected'}</em></span>`;
        }).join('')}<span class="ota-chip ota-chip-more">+ Any other OTA with an iCal link</span></div>
        <div class="ota-steps">
          <div><span>1</span><b>Export to the OTA</b><br>Copy a ${W.unit}’s TheNammaStay link and paste it in the OTA’s “import calendar”. Nights booked here close there.</div>
          <div><span>2</span><b>Import from the OTA</b><br>Copy the OTA’s calendar (export / iCal) link and add it below. Their bookings appear on your calendar as 🔗 blocks.</div>
          <div><span>3</span><b>Automatic</b><br>TheNammaStay checks every 30 minutes, or tap <b>Sync calendars</b>. A clash with an existing booking sends you an alert.</div>
        </div>
        <details class="ota-howto"><summary>Where to find the calendar links on each OTA</summary>
          ${HOWTO.map(([k, n, t]) => `<div class="ota-how"><span class="ota-dot" style="background:${OTA[k].color}"></span><div><b>${n}</b> — ${t}</div></div>`).join('')}
          <div class="ns-help" style="margin-top:8px">iCal shares <b>dates only</b> — not prices or guest details. OTAs refresh imported calendars on their own schedule (often every few hours), so a booking made on two sites within minutes can still clash. Hostelworld, MakeMyTrip and Booking.com hotel/hostel listings usually need a channel manager instead of iCal.</div>
        </details>
      </div>
      ${beds.length ? `<div class="bl-tools">
        <label class="ns-search"><input type="search" data-bl-find placeholder="Find a ${W.unit} or room…" aria-label="Find a ${W.unit} or room"></label>
        <span class="bl-count" data-bl-count></span>
        <span class="bl-tools-r"><button type="button" class="ns-btn-ghost" data-bl-expand>Expand all</button><button type="button" class="ns-btn-ghost" data-bl-collapse>Collapse all</button></span>
      </div>` : ''}
      ${[...groups].map(([name, list]) => `<div class="bl-group ota-grp" data-room="${esc(name)}">
        <button type="button" class="bl-group-h" data-toggle-room aria-expanded="true"><span class="bl-chev" aria-hidden="true">▾</span><b>${esc(name)}</b><span class="bl-group-n">${list.length} ${W.units}</span></button>
        <div class="bl-body">${list.map((b) => `<div class="ns-card ota-bed bl-item${b.is_active ? '' : ' is-off'}" data-q="${esc(`${b.label} ${b.room}`.toLowerCase())}" data-bed="${esc(b.bed_id)}">
          <div class="ota-bed-head"><b>${esc(b.label)}</b>${b.is_active ? '' : ' <span class="ns-pill grey">Not in use</span>'}</div>
          <div class="ota-cols">
            <div class="ota-col">
              <div class="ota-lbl">⬆ TheNammaStay link — paste into the OTA</div>
              <div class="ota-export">
                <select class="ns-input" data-exp-ch aria-label="For which OTA">${options(Object.entries(OTA).filter(([k]) => k !== 'other').map(([k, v]) => [k, `For ${v.name}`]).concat([['', 'Any OTA']]), 'airbnb')}</select>
                <input class="ns-input" readonly data-exp-url value="${esc(`${FUNCTIONS_URL}/ical?t=${b.token}&c=airbnb`)}" aria-label="Calendar link">
                <button type="button" class="ns-btn-ghost" data-copy>Copy</button>
              </div>
              <button type="button" class="ota-link-btn" data-newtok>Make a new link (if this one was shared by mistake)</button>
            </div>
            <div class="ota-col">
              <div class="ota-lbl">⬇ OTA calendars — imported here <span class="ota-count">${b.feeds.length} connected</span></div>
              ${b.feeds.length ? b.feeds.map((f) => `<div class="ota-feed${f.last_status === 'error' ? ' is-err' : ''}">
                  <span class="ota-badge" style="background:${(OTA[f.channel] || OTA.other).color}">${esc((OTA[f.channel] || OTA.other).name)}</span>
                  <span class="ota-feed-main"><span class="ota-url">${esc(f.import_url)}</span>
                    <span class="ota-status">${f.last_status === 'error' ? `⚠ ${esc(f.last_error || 'Sync failed')}` : `✓ ${ago(f.last_synced_at)} · ${f.events_count} upcoming booking${f.events_count === 1 ? '' : 's'}`}</span></span>
                  ${canEdit ? `<button type="button" class="ns-icon-del" data-del-feed="${esc(f.id)}" aria-label="Remove ${esc((OTA[f.channel] || OTA.other).name)} calendar" title="Remove">✕</button>` : ''}</div>`).join('') : ''}
              ${canEdit ? `<div class="ota-add">
                <select class="ns-input" data-add-ch aria-label="OTA">${options(Object.entries(OTA).map(([k, v]) => [k, v.name]), 'airbnb')}</select>
                <input class="ns-input" data-add-url placeholder="Paste the OTA’s calendar link (https://…ics)" aria-label="OTA calendar link">
                <button type="button" class="ns-btn" data-add>Add</button></div>` : ''}
              ${!b.feeds.length ? '<div class="ns-muted" style="font-size:12.5px">No OTA calendar yet. Add one per OTA — you can connect several.</div>' : ''}
            </div>
          </div></div>`).join('')}</div></div>`).join('') || '<div class="ns-card ns-empty">Add your rooms and beds first (Rooms).</div>'}`);

    cxCard(ctx);
    wireBedList(bl, W.units);
    $$('.ota-bed').forEach((card) => {
      const bed = beds.find((x) => x.bed_id === card.dataset.bed);
      const urlEl = card.querySelector('[data-exp-url]'); const chEl = card.querySelector('[data-exp-ch]');
      const setUrl = () => { urlEl.value = `${FUNCTIONS_URL}/ical?t=${bed.token}${chEl.value ? '&c=' + chEl.value : ''}`; };
      chEl.addEventListener('change', setUrl);
      card.querySelector('[data-copy]').onclick = async () => {
        try { await navigator.clipboard.writeText(urlEl.value); toast(`Link copied — paste it in ${chEl.value ? OTA[chEl.value].name : 'the OTA'}’s “import calendar”.`); }
        catch { urlEl.select(); toast('Select the link and copy it.'); }
      };
      card.querySelector('[data-newtok]').onclick = async () => {
        if (!await confirmDialog('Make a new link', `The old link for ${bed.label} stops working. You’ll need to paste the new one into every OTA that uses it.`, { confirmLabel: 'Make new link' })) return;
        await rpc('ota_new_token', { p_bed: bed.bed_id }); toast('New link made — update it on your OTAs.'); draw();
      };
      card.querySelector('[data-add]')?.addEventListener('click', async (e) => {
        const url = card.querySelector('[data-add-url]').value.trim();
        if (!/^https:\/\//.test(url)) return toast('Paste the full calendar link from the OTA — it starts with https://', { error: true });
        e.target.disabled = true;
        try {
          await rpc('ota_feed_save', { p_property: ctx.property_id, p: { bed_id: bed.bed_id, channel: card.querySelector('[data-add-ch]').value, import_url: url } });
          toast('Calendar added — syncing…'); await syncNow(true);
        } catch (err) { toast(err.message, { error: true }); e.target.disabled = false; }
      });
      card.querySelectorAll('[data-del-feed]').forEach((b) => b.addEventListener('click', async () => {
        if (!await confirmDialog('Remove OTA calendar', 'Its imported bookings disappear from your calendar. Bookings on the OTA itself are not affected.', { confirmLabel: 'Remove', danger: true })) return;
        await rpc('ota_feed_delete', { p_feed: b.dataset.delFeed }); toast('Removed.'); draw();
      }));
    });
  }

  async function syncNow(quiet = false) {
    const btn = $('#sync-now'); btn.disabled = true;
    btn.querySelector('span').textContent = 'Syncing…';
    btn.querySelector('svg').classList.add('is-spinning');
    try {
      const { data, error } = await sb.functions.invoke('ota-sync', { body: { property_id: ctx.property_id } });
      if (error) throw new Error(error.message || 'Sync failed.');
      const r = data?.results || [];
      const add = r.reduce((t, x) => t + (x.added || 0), 0); const clash = r.reduce((t, x) => t + (x.clashes || 0), 0); const bad = r.filter((x) => x.error).length;
      if (!quiet || bad || clash) toast(`Synced ${r.length} calendar${r.length === 1 ? '' : 's'} · ${add} new booking${add === 1 ? '' : 's'}${clash ? ` · ⚠ ${clash} clash${clash > 1 ? 'es' : ''} — see notifications` : ''}${bad ? ` · ${bad} failed` : ''}`, { error: !!(bad || clash) });
    } catch (e) {
      toast(DEMO ? e.message : `${e.message} — check the ota-sync function is deployed (docs/GO-LIVE.md §35).`, { error: true });
    } finally {
      btn.disabled = false;
      btn.querySelector('span').textContent = 'Sync calendars';
      btn.querySelector('svg').classList.remove('is-spinning');
      draw();
    }
  }
  $('#sync-now').onclick = () => syncNow();
  await draw();
});

// ------------------------------------------------------------ Two-way channel manager (Channex)
async function cxCard(ctx) {
  const host = document.getElementById('cx-card'); if (!host) return;
  const st = await rpc('cx_status', { p_property: ctx.property_id }).catch(() => null);
  if (!st) { host.remove(); return; }                                              // database not updated yet (027)
  const call = async (body) => { const { data, error } = await sb.functions.invoke('channex', { body: { property_id: ctx.property_id, ...body } });
    if (error || data?.error) { let m = data?.error || error?.message; try { const j = await error?.context?.json?.(); if (j?.error) m = j.error; } catch { /* ignore */ } throw new Error(m || 'Channel manager unavailable.'); } return data; };
  const link = st.link; const owner = ctx.can('owner');
  const ago = (iso) => { if (!iso) return 'never'; const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
  const mapped = st.maps.filter((m) => m.cx_room_type_id);
  const lastTask = (() => { try { return JSON.parse(localStorage.getItem(`channex_tasks_${ctx.property_id}`) || '[]')[0] || null; } catch { return null; } })();
  const unmappedGroups = st.groups.filter((g) => !st.maps.some((m) => m.group_key === g.group_key && m.cx_room_type_id));
  const OTA_COL = { 'Booking.com': '#003580', BookingCom: '#003580', Airbnb: '#FF5A5F', Agoda: '#5C2D91', MakeMyTrip: '#E8352E', Goibibo: '#2276E3', Hostelworld: '#F25621', Expedia: '#1B2B5A', Yatra: '#D7262C' };
  host.innerHTML = `<div class="ns-card cx-card">
    <div class="cx-head"><div><div class="ns-h3">⚡ Two-way channel manager <span class="ns-pill amber" style="font-size:10.5px">Test mode</span></div>
      <div class="ns-muted" style="font-size:12.5px">Real-time with Booking.com, Agoda, Expedia, Airbnb, MakeMyTrip/Goibibo, Hostelworld and more: free ${W.units} and your prices (with seasonal &amp; weekend rules) go out, OTA bookings come in with the guest’s details.</div></div>
      ${link?.cx_property_id ? `<span class="ns-pill ${link.enabled ? (link.last_error ? 'red' : 'green') : 'grey'}">${link.enabled ? (link.last_error ? 'Needs attention' : 'Connected') : 'Paused'}</span>` : ''}</div>
    ${!link?.cx_property_id ? `
      <ol class="cx-steps"><li><b>Set up</b> — TheNammaStay creates your ${W.units} and prices on the channel manager.</li><li><b>Connect your OTAs</b> — sign in to Booking.com, MakeMyTrip… once, inside NammaStay.</li><li><b>Done</b> — everything stays in sync automatically.</li></ol>
      <div class="cx-acts"><button type="button" class="ns-btn" id="cx-setup">Set up channel manager</button>${ctx.isAdmin ? '<a class="ns-btn-ghost" href="channel-manager.html">🔑 Channex key</a>' : ''}
        <details class="cx-adv"><summary>Already have a Channex property?</summary><div style="display:flex;gap:8px;margin-top:6px"><input class="ns-input" id="cx-existing" placeholder="Channex property ID" style="height:36px"><button type="button" class="ns-btn-ghost" id="cx-link" style="height:36px">Link it</button></div></details></div>`
    : `
      <div class="cx-stats"><span>Prices &amp; availability sent <b>${ago(link.last_push_at)}</b></span><span>Bookings checked <b>${ago(link.last_pull_at)}</b></span><span>${mapped.length} ${mapped.length === 1 ? 'room type' : 'room types'} linked</span></div>
      ${lastTask ? `<div class="ns-muted" id="cx-last" style="font-size:12.5px">Last sent from this device: <b>${esc(lastTask.kind)}</b> · ${ago(lastTask.at)}${lastTask.ids?.length ? ` · task ${lastTask.ids.map((i) => `<code>${esc(String(i).slice(0, 8))}…</code>`).join(' ')}` : ''}</div>` : ''}
      ${link.last_error ? `<div class="cx-err">⚠ ${esc(link.last_error)}</div>` : ''}
      ${owner ? `<div class="ns-muted" style="font-size:12.5px">Channex property ID: <code>${esc(link.cx_property_id)}</code></div>` : ''}
      ${unmappedGroups.length ? `<div class="cx-err" style="background:#FFF7E8;border-color:#F3D9A6;color:#7A4F0F">${unmappedGroups.length} new ${unmappedGroups.length === 1 ? 'room/price group isn’t' : 'room/price groups aren’t'} on the channel manager yet — tap <b>Update rooms</b>.</div>` : ''}
      <div class="cx-acts"><button type="button" class="ns-btn" id="cx-connect">🔗 Connect your OTAs</button><button type="button" class="ns-btn-ghost cx-sync-button" id="cx-sync"><svg class="ns-refresh-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 2v6h-6"></path><path d="M21 13a9 9 0 1 1-2.64-6.36L21 8"></path></svg><span>Sync now</span></button>
        ${unmappedGroups.length ? '<button type="button" class="ns-btn-ghost" id="cx-setup">Update rooms</button>' : ''}
        ${owner ? '<button type="button" class="ns-btn-ghost" id="cx-change-id">Change property ID</button>' : ''}
        ${owner ? `<button type="button" class="ns-btn-ghost" id="cx-toggle" style="margin-left:auto">${link.enabled ? 'Pause' : 'Resume'}</button>` : ''}</div>
      <details class="cx-adv"><summary>Rooms on the channel manager (${mapped.length})</summary>
        ${mapped.map((m) => `<div class="pl-row"><span><b>${esc(m.title)}</b> · ${m.beds} ${m.beds === 1 ? W.unit : W.units}</span><span class="ns-muted">${rupees(m.rate_paise)} base</span></div>`).join('')}</details>
      <div class="cx-bk"><div class="ns-muted" style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.05em">Latest OTA bookings</div>
        ${st.bookings.length ? st.bookings.slice(0, 8).map((b) => `<div class="cx-bk-row${b.problem ? ' is-bad' : ''}">
            <span class="ota-badge" style="background:${OTA_COL[b.ota] || '#6B7280'}">${esc(b.ota || 'OTA')}</span>
            <span class="cx-bk-main"><b>${esc(b.guest || '')}</b> · ${b.arrival ? fmtDate(b.arrival + 'T12:00:00+05:30') : ''} → ${b.departure ? fmtDate(b.departure + 'T12:00:00+05:30') : ''} · ${esc(b.code || '')}${b.amount ? ` · ${b.currency === 'INR' || !b.currency ? '₹' + Number(b.amount).toLocaleString('en-IN') : esc(b.currency) + ' ' + b.amount}` : ''}
              ${b.problem ? `<br><span style="color:#B23A3A">⚠ ${esc(b.problem)}</span>` : ''}</span>
            <span class="ns-pill ${b.status === 'cancelled' ? 'grey' : b.problem ? 'red' : 'green'}">${b.status === 'cancelled' ? 'Cancelled' : b.status === 'modified' ? 'Changed' : 'New'}</span>
            ${b.booking_ids?.[0] ? `<a class="ns-btn-ghost" style="height:30px;font-size:12px" href="booking-detail.html?id=${esc(b.booking_ids[0])}">Open</a>` : ''}</div>`).join('')
          : '<div class="ns-muted" style="font-size:12.5px">No OTA bookings yet. They appear here — and on your calendar — as soon as they arrive.</div>'}</div>`}
  </div>`;
  const busy = (b, t) => { b.disabled = true; b.dataset.t = b.textContent; b.textContent = t; };
  const done = (b) => { b.disabled = false; b.textContent = b.dataset.t; };
  host.querySelector('#cx-setup')?.addEventListener('click', async (e) => {
    busy(e.target, 'Setting up…');
    try { const r = await call({ action: 'setup' }); toast(`Channel manager ready — ${r.rooms} room type${r.rooms === 1 ? '' : 's'} created, prices & availability sent.`); cxCard(ctx); }
    catch (err) { toast(err.message, { error: true }); done(e.target); }
  });
  host.querySelector('#cx-link')?.addEventListener('click', async (e) => {
    const id = host.querySelector('#cx-existing').value.trim(); if (!isChannexPropertyId(id)) return toast('Paste a valid Channex property ID.', { error: true });
    busy(e.target, 'Linking…');
    try { await call({ action: 'setup', cx_property_id: id }); toast('Linked.'); cxCard(ctx); } catch (err) { toast(err.message, { error: true }); done(e.target); }
  });
  host.querySelector('#cx-change-id')?.addEventListener('click', () => {
    modal({
      title: 'Change Channex property',
      body: `<p style="margin:0 0 12px;font-size:13.5px;line-height:1.6">Enter the new property ID provided by your TheNammaStay admin. It must belong to the same Channex account and Test/Live environment as the saved API key.</p>
        <div class="ns-field"><label for="cx-new-id">New Channex property ID</label><input class="ns-input" id="cx-new-id" autocomplete="off" spellcheck="false" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"></div>
        <div class="cx-err" style="margin-top:12px">Changing this ID recreates room mappings and resumes syncing on the new Channex property. Reconnect your OTAs there. The old Channex property and its OTA connections are not deleted.</div>`,
      actions: [
        { label: 'Cancel' },
        { label: 'Change property', kind: 'primary', onClick: async (dialog) => {
          const id = dialog.querySelector('#cx-new-id').value.trim();
          if (!isChannexPropertyId(id)) throw new Error('Paste a valid Channex property ID.');
          if (id === link.cx_property_id) throw new Error('That is already the linked Channex property ID.');
          if (!await confirmDialog('Confirm property change', 'TheNammaStay will link this property to the new Channex ID, recreate its room mappings, and resume syncing. You will need to connect your OTAs again on the new Channex property.', { confirmLabel: 'Replace property', danger: true })) return false;
          const result = await call({ action: 'setup', cx_property_id: id });
          toast(`Channex property changed — ${result.rooms} room type${result.rooms === 1 ? '' : 's'} set up. Reconnect your OTAs on the new property.`);
          cxCard(ctx);
        } },
      ],
    });
  });
  host.querySelector('#cx-sync')?.addEventListener('click', async (e) => {
    const button = e.currentTarget;
    button.disabled = true;
    button.querySelector('span').textContent = 'Syncing…';
    button.querySelector('svg').classList.add('is-spinning');
    try {
      const r = await call({ action: 'sync' });                                  // 2 Channex calls: availability + rates & restrictions
      const ids = [...(r.task_ids?.availability || []), ...(r.task_ids?.restrictions || [])];
      try { const k = `channex_tasks_${ctx.property_id}`; const list = JSON.parse(localStorage.getItem(k) || '[]');
        localStorage.setItem(k, JSON.stringify([{ at: new Date().toISOString(), kind: 'Full sync (Sync now)', ids, summary: `availability ${r.availability_updates} range(s), rates & restrictions ${r.price_updates} range(s)` }, ...list].slice(0, 30))); } catch { /* ignore */ }
      const warn = [...(r.warnings || []), ...(r.problems || [])];
      toast(`Synced to Channex ✓ ${ids.length} update${ids.length === 1 ? '' : 's'} sent (availability + rates & restrictions)${r.saved ? `, ${r.saved} OTA booking update${r.saved === 1 ? '' : 's'}` : ''}.${warn.length ? ' ⚠ ' + warn[0] : ''}`, { error: !!warn.length, ms: 8000 });
      await cxCard(ctx); }
    catch (err) {
      toast(`Sync failed: ${err.message}`, { error: true, ms: 8000 });
      button.disabled = false;
      button.querySelector('span').textContent = 'Sync now';
      button.querySelector('svg').classList.remove('is-spinning');
    }
  });
  host.querySelector('#cx-connect')?.addEventListener('click', async (e) => {
    busy(e.target, 'Opening…');
    try {
      const { url } = await call({ action: 'iframe' });
      const connectionModal = modal({ title: 'Connect your OTAs', width: 1200,
        body: `<div class="ns-muted" style="font-size:12.5px;margin-bottom:8px">Choose an OTA (Booking.com, MakeMyTrip, Agoda…), sign in with your OTA account, then match each OTA room to a room in TheNammaStay. Each OTA may also need you to approve TheNammaStay’s channel manager in its own extranet.</div>
          ${url === 'demo' ? `<div class="cx-frame cx-demo-frame"><div><b>Channex’s “Connect a channel” screen opens here</b><br>Pick an OTA → sign in with your Booking.com / MakeMyTrip / Hostelworld account → match each OTA room to a room in TheNammaStay (e.g. “Mixed Dorm bed” → “6-Bed Mixed Dorm · ₹700”) → Activate.<br><br><span class="ns-muted">Demo: nothing to connect here — tap Done, then Sync now.</span></div></div>`
            : `<iframe class="cx-frame" src="${esc(url)}" title="Connect OTAs"></iframe>`}`,
        actions: [{ label: 'Done', kind: 'primary', onClick: () => { setTimeout(() => cxCard(ctx), 50); } }] });
      connectionModal.el.querySelector('.ns-modal').classList.add('cx-connect-modal');
    } catch (err) { toast(err.message, { error: true }); }
    done(e.target);
  });
  host.querySelector('#cx-toggle')?.addEventListener('click', async () => {
    await rpc('cx_set_enabled', { p_property: ctx.property_id, p_enabled: !link.enabled }); toast(link.enabled ? 'Paused — nothing is sent or received.' : 'Resumed.'); cxCard(ctx);
  });
}
