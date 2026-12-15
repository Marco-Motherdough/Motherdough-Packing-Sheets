// Motherdough Sheets — "Which sheet?" picker plus a generic engine that draws
// the sheets in sheet-defs.js. The existing packing sheet is left untouched:
// picking it just opens its usual role picker.
//
// PREVIEW: saving to Google Sheets isn't connected yet. Save keeps the sheet
// on this device (localStorage) so the screens can be tried out end to end.
(function () {
  'use strict';
  const DEFS = window.MD_SHEETS;
  if (!DEFS) return;

  const STORE_NAMES = { FHK: 'Franschhoek', STB: 'Stellenbosch', JHK: 'Jonkershoek', BAR: 'Aperò bar' };
  const S = { sheet: null, role: null, store: null, date: null, data: {}, saved: {} };

  // ── helpers ──────────────────────────────────────────────
  const $ = (sel, root) => (root || document).querySelector(sel);
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const toast = (msg, ms) => (window.showToast ? window.showToast(msg, ms) : alert(msg));
  const isoDate = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return isoDate(d); };
  const niceDate = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const draftKey = () => 'md_sheet_' + S.sheet.id + '_' + S.date;
  const savedKey = () => 'md_sheet_saved_' + S.sheet.id + '_' + S.date;
  // TEST mode (the standalone test page): nothing leaves this page — values live
  // in memory only, so a sheet filled as a shop can be opened as the bakery.
  const TEST = !!window.MD_TEST_MODE, MEM = {};
  const loadJSON = k => {
    if (TEST) return MEM[k] ? JSON.parse(MEM[k]) : null;
    try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; }
  };
  const storeJSON = (k, v) => {
    if (TEST) { MEM[k] = JSON.stringify(v); return; }
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  };

  function storeData(store) {
    if (!S.data[store]) S.data[store] = { cells: {}, names: {}, other: [] };
    return S.data[store];
  }
  function savedData(store) {
    return (S.saved && S.saved[store]) || { cells: {}, names: {}, other: [] };
  }
  const persistDraft = () => storeJSON(draftKey(), S.data);

  // ── STEP 1: where are you? ───────────────────────────────
  const LOCATIONS = [
    { id: 'bakery', icon: '🍞', title: 'Bakery',  sub: 'Mixing, packing & deliveries' },
    { id: 'FHK',    icon: '🏪', title: 'FHK',     sub: 'Franschhoek' },
    { id: 'STB',    icon: '🏪', title: 'STB',     sub: 'Stellenbosch' },
    { id: 'JHK',    icon: '🏪', title: 'JHK',     sub: 'Jonkershoek' },
    { id: 'BAR',    icon: '🍸', title: 'BAR',     sub: 'Aperò bar at STB' },
  ];

  // Each tablet remembers its place, so a store iPad opens straight on its own sheets
  const PLACE_KEY = 'md_place';
  const getPlace = () => { try { const p = localStorage.getItem(PLACE_KEY); return LOCATIONS.some(l => l.id === p) ? p : null; } catch (e) { return null; } };
  const setPlace = p => { try { localStorage.setItem(PLACE_KEY, p); } catch (e) {} };

  function choiceHTML(attr, id, icon, title, sub) {
    return '<button class="md-choice" ' + attr + '="' + id + '">' +
      '<span class="md-choice-icon">' + icon + '</span>' +
      '<span><span class="md-choice-title">' + esc(title) + '</span>' +
      '<span class="md-choice-sub">' + esc(sub) + '</span></span></button>';
  }

  function showPicker() {
    const rp = $('#rolePicker');
    if (rp) rp.style.display = 'none';
    const ov = overlay();
    ov.innerHTML =
      '<div class="md-card">' +
        '<div class="md-brand">Motherdough Sheets</div>' +
        '<div class="md-lead">Where are you working? This tablet will remember it.</div>' +
        '<div class="md-choice-list">' +
          LOCATIONS.map(l => choiceHTML('data-loc', l.id, l.icon, l.title, l.sub)).join('') +
        '</div>' +
      '</div>';
    ov.querySelectorAll('[data-loc]').forEach(b => b.onclick = () => { setPlace(b.dataset.loc); showSheets(b.dataset.loc); });
  }

  // ── STEP 2: which sheet? (only the ones for that place) ──
  function sheetsFor(loc) {
    return DEFS.picker.filter(s => s.id === 'packing' ||
      (loc === 'bakery' ? s.hasBakeryRole : (s.stores || []).indexOf(loc) !== -1));
  }

  function showSheets(loc) {
    S.loc = loc;
    const place = LOCATIONS.find(l => l.id === loc);
    const ov = overlay();
    ov.innerHTML =
      '<div class="md-card">' +
        '<button class="md-back" data-back>⇄ Change store</button>' +
        '<div class="md-brand">' + place.icon + ' ' + esc(place.title) + (loc === 'bakery' ? '' : ' — ' + esc(place.sub)) + '</div>' +
        '<div class="md-lead">Which sheet do you want to fill in or view?</div>' +
        '<div class="md-choice-list">' +
          sheetsFor(loc).map(s => choiceHTML('data-sheet', s.id, s.icon, s.title, s.subtitle)).join('') +
        '</div>' +
        '<div class="md-choice-list md-view-entry">' +
          choiceHTML('data-view', '1', '👁', 'View sheets', 'See any store\'s sheet for a date') +
        '</div>' +
      '</div>';
    $('[data-back]', ov).onclick = showPicker;
    $('[data-view]', ov).onclick = () => showView(loc, isoDate(new Date()));
    ov.querySelectorAll('[data-sheet]').forEach(b => b.onclick = () => {
      const id = b.dataset.sheet;
      if (id === 'packing' && TEST) return toast('📦 The packing sheet is already live — it isn\'t part of this test', 3500);
      showDate(id === 'packing' ? { id: 'packing', title: 'Packing Sheet', icon: '📦', dateLabel: 'Sheet date', dateOffsetDays: 0 } : DEFS.byId[id], loc);
    });
  }

  // ── STEP 3: which date? ──────────────────────────────────
  function showDate(sheet, loc) {
    const ov = overlay();
    const today = isoDate(new Date());
    ov.innerHTML =
      '<div class="md-card">' +
        '<button class="md-back" data-back>← Sheets</button>' +
        '<div class="md-brand">' + sheet.icon + ' ' + esc(sheet.title) + '</div>' +
        '<div class="md-lead">' + (loc === 'bakery' ? 'Bakery' : esc(loc) + ' — ' + esc(STORE_NAMES[loc])) + '</div>' +
        '<label class="md-label" for="mdDate">' + esc(sheet.dateLabel) + '</label>' +
        '<input type="date" class="md-input" id="mdDate" value="' + addDays(today, sheet.dateOffsetDays || 0) + '">' +
        '<button class="md-role ' + (loc === 'bakery' ? 'md-role-bakery' : '') + '" data-open style="width:100%;text-align:center">Open ' + esc(sheet.title) + '</button>' +
      '</div>';
    $('[data-back]', ov).onclick = () => showSheets(loc);
    $('[data-open]', ov).onclick = () => {
      const date = $('#mdDate').value || today;
      if (sheet.id === 'packing') return openPacking(loc, date);
      openSheet(sheet, loc === 'bakery' ? 'bakery' : 'store', loc === 'bakery' ? sheet.stores[0] : loc, date);
    };
  }

  // ── VIEW: pick a date, then any store's sheet (read only) ──
  const VIEW_STORES = ['FHK', 'STB', 'JHK', 'BAR'];
  const savedFor = (id, date) => loadJSON('md_sheet_saved_' + id + '_' + date) || {};

  // The view date is the day the sheet was filled in. Order sheets are saved
  // under their pack / receive date (the next day), so look one day ahead.
  const sheetDateFor = (sheet, viewDate) => addDays(viewDate, sheet.dateOffsetDays || 0);

  function sheetStatus(sheet, store, date) {
    const saved = savedFor(sheet.id, sheetDateFor(sheet, date));
    const snap = JSON.parse(snapshot({ [store]: saved[store] }));
    if (!snap[store]) return 'Not filled in yet';
    const n = saved[store].names || {};
    const who = n.orderedBy || n.teamMember;
    return '✅ Filled in' + (who ? ' · ' + who : '');
  }

  function showView(loc, date) {
    S.loc = loc; S.viewDate = date;
    const ov = overlay();
    const groups = VIEW_STORES.map(st => {
      const list = DEFS.picker.filter(sh => sh.id !== 'packing' && (sh.stores || []).indexOf(st) !== -1);
      if (!list.length) return '';
      return '<div class="md-view-store">' + (st === 'BAR' ? '🍸' : '🏪') + ' ' + st + ' — ' + esc(STORE_NAMES[st]) + '</div>' +
        '<div class="md-choice-list">' +
        list.map(sh => choiceHTML('data-vsheet', sh.id + '|' + st, sh.icon, sh.title, sheetStatus(sh, st, date))).join('') +
        '</div>';
    }).join('');
    ov.innerHTML =
      '<div class="md-card">' +
        '<button class="md-back" data-back>← Sheets</button>' +
        '<div class="md-brand">👁 View sheets</div>' +
        '<div class="md-lead">Pick the day the sheet was filled in, then the sheet you want to see.</div>' +
        '<label class="md-label" for="mdViewDate">Sheet date</label>' +
        '<input type="date" class="md-input" id="mdViewDate" value="' + date + '">' +
        groups +
      '</div>';
    $('[data-back]', ov).onclick = () => showSheets(loc);
    $('#mdViewDate').onchange = e => showView(loc, e.target.value || isoDate(new Date()));
    ov.querySelectorAll('[data-vsheet]').forEach(b => b.onclick = () => {
      const [id, st] = b.dataset.vsheet.split('|');
      openSheet(DEFS.byId[id], 'view', st, sheetDateFor(DEFS.byId[id], date));
    });
  }

  function overlay() {
    let ov = $('#mdOverlay');
    if (!ov) { ov = document.createElement('div'); ov.id = 'mdOverlay'; ov.className = 'md-overlay'; document.body.appendChild(ov); }
    ov.style.display = 'flex';
    return ov;
  }
  const hideOverlay = () => { const ov = $('#mdOverlay'); if (ov) ov.style.display = 'none'; };

  // The packing sheet keeps its own code: fill in its date and start it as this
  // place, so nobody is asked "who are you?" twice. Its picker stays underneath
  // to show "Connecting…" and any error, same as before.
  function openPacking(loc, date) {
    hideOverlay();
    setHeaderTitle('Packing Sheet');
    const rp = $('#rolePicker'), d = $('#roleDate');
    if (rp) rp.style.display = 'flex';
    if (d) d.value = date;
    if (typeof window.startRole === 'function') window.startRole(loc === 'bakery' ? 'bakery' : loc);
  }

  // ── STEP 3: the sheet ────────────────────────────────────
  function openSheet(sheet, role, store, date) {
    S.sheet = sheet; S.role = role; S.store = store; S.date = date;
    S.saved = loadJSON(savedKey()) || {};
    S.data = role === 'view' ? JSON.parse(JSON.stringify(S.saved)) : (loadJSON(draftKey()) || {});
    hideOverlay();
    document.body.classList.add('md-engine');
    setHeaderTitle(sheet.title);
    render();
  }

  function root() {
    let r = $('#mdSheet');
    if (!r) {
      r = document.createElement('div'); r.id = 'mdSheet';
      const bar = document.createElement('div'); bar.id = 'mdActions'; bar.className = 'generate-wrap md-actions';
      document.body.appendChild(r); document.body.appendChild(bar);
    }
    return r;
  }

  function render() {
    const r = root();
    const sh = S.sheet;
    const VIEW = S.role === 'view';
    const roleNames = VIEW
      ? [].concat(((sh.names && sh.names.store) || []).map(n => Object.assign({ src: 'store' }, n)),
                  ((sh.names && sh.names.bakery) || []).map(n => Object.assign({ src: 'bakery' }, n)))
      : ((sh.names && sh.names[S.role]) || []);
    const d = storeData(S.store);
    const storeTabs = S.role === 'bakery' && !VIEW
      ? '<div class="store-toggle md-store-tabs">' + sh.stores.map(st =>
          '<button class="store-btn' + (st === S.store ? ' active' : '') + '" data-tab="' + st + '">' +
          '<span class="store-code">' + st + '</span><span class="store-name">' + STORE_NAMES[st] + '</span></button>').join('') + '</div>'
      : '<div class="md-store-fixed">🏪 ' + S.store + ' — ' + STORE_NAMES[S.store] + '</div>';
    const dateLine = sh.dateLine === 'prepFor'
      ? '<b>' + niceDate(S.date) + '</b> — prep for ' + niceDate(addDays(S.date, 1))
      : sh.kind === 'grid'
        ? 'Pack / receive <b>' + niceDate(S.date) + '</b> · ordered ' + niceDate(addDays(S.date, -1))
        : '<b>' + niceDate(S.date) + '</b>';
    // Bakery names (packed by / driver) are the same for every store tab
    const namesStore = S.role === 'bakery' ? storeData('_bakery') : d;
    const namesFor = n => (VIEW && n.src === 'bakery') ? storeData('_bakery') : namesStore;
    const empty = VIEW && !JSON.parse(snapshot({ [S.store]: S.saved[S.store] }))[S.store];

    r.innerHTML =
      '<div class="app md-app">' +
        headerHTML(sh) +
        (VIEW ? '<div class="md-preview md-view-banner">👁 <b>View only</b> — nothing can be changed here.' +
                (empty ? '<br>This sheet hasn\'t been filled in yet for this date.' : '') + '</div>' :
         TEST ? '<div class="md-preview">🧪 <b>Test version</b> — nothing is saved or sent. Try anything; it\'s all cleared when you close the page.</div>'
              : '<div class="md-preview">Preview — not connected to Google Sheets yet. <b>Save</b> keeps this sheet on this device.</div>') +
        '<div class="card"><div class="card-title">📋 ' + esc(sh.title) + '</div>' +
          storeTabs +
          '<div class="md-date-line">' + dateLine + '</div>' +
          (roleNames.length ? '<div class="field-row' + (roleNames.length === 1 ? ' full' : '') + '" style="margin-top:12px;">' +
            roleNames.map(n => '<div class="field"><label>' + esc(n.label) + '</label>' +
              '<input type="' + (n.type || 'text') + '" data-name="' + n.key + '"' + (n.type || VIEW ? '' : ' placeholder="Your name"') + ' value="' + esc(namesFor(n).names[n.key] || '') + '"></div>').join('') +
          '</div>' : '') +
          (sh.intro ? '<div class="md-intro">' + esc(sh.intro) + '<br><span class="md-pill md-ok">OK</span> enough for tomorrow &nbsp; <span class="md-pill md-need">NEED</span> not enough</div>' : '') +
        '</div>' +
        (sh.kind === 'grid' ? gridHTML(sh) : checklistHTML(sh)) +
        '<div style="height:' + (sh.kind === 'checklist' ? 180 : 110) + 'px"></div>' +
      '</div>';

    r.classList.toggle('md-view', VIEW);
    if (VIEW) {
      $('[data-home]', r).onclick = goHome;
      r.querySelectorAll('input, button:not([data-home])').forEach(el => { el.disabled = true; });
      r.querySelectorAll('[data-add-other]').forEach(el => el.parentNode.removeChild(el));
      $('#mdActions').innerHTML = '';
      if (sh.kind === 'checklist') updateProgress();
      else r.querySelectorAll('[data-row]').forEach(checkRow);
      return;
    }
    r.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.store = b.dataset.tab; render(); });
    r.querySelectorAll('[data-name]').forEach(inp => inp.oninput = () => {
      namesStore.names[inp.dataset.name] = inp.value; persistDraft(); refreshDirty();
    });
    $('[data-home]', r).onclick = goHome;
    if (sh.kind === 'grid') wireGrid(r); else wireChecklist(r);
    renderActions();
    refreshDirty();
  }

  function headerHTML(sh) {
    return '<div class="header"><div class="logo">🥐</div><div class="header-text" style="flex:1"><h1>Motherdough</h1>' +
      '<p>' + esc(sh.title) + '</p></div><button class="md-home" data-home>← Sheets</button></div>';
  }

  // ── GRID (order sheet) ───────────────────────────────────
  function visibleCols(sh) { return sh.columns.filter(c => !c.stores || c.stores.indexOf(S.store) !== -1); }

  function gridHTML(sh) {
    const cols = visibleCols(sh);
    const mine = cols.filter(c => c.by === S.role).map(c => c.label).join(', ');
    const theirs = cols.filter(c => c.by !== S.role).map(c => c.label).join(', ');
    const legend = theirs && S.role !== 'view' ? '<div class="md-legend"><span class="md-dot md-dot-mine"></span> You fill: <b>' + mine + '</b>' +
      ' &nbsp; <span class="md-dot"></span> ' + (S.role === 'bakery' ? 'Shop' : 'Bakery') + ' fills: ' + theirs + '</div>' : '';
    return legend + sh.sections.map(sec => {
      const rows = sec.other ? otherRows(cols) : sec.items.map(it => rowHTML(it.key, esc(it.name), cols)).join('');
      return '<div class="cat-section" style="margin-bottom:16px;">' +
        '<div class="cat-header"><span class="cat-header-text">' + esc(sec.title) + '</span>' +
        (sec.other ? '' : '<span class="cat-count">' + sec.items.length + ' items</span>') + '</div>' +
        '<div class="cat-body">' + rows + '</div></div>';
    }).join('') + extrasHTML(sh);
  }

  // Single numbers for the whole sheet (e.g. opening / closing egg) — halves allowed
  function extrasHTML(sh) {
    if (!sh.extras) return '';
    const c = storeData(S.store).cells;
    return '<div class="card md-check-card"><div class="card-title">' + esc(sh.extras.title) + '</div>' +
      sh.extras.items.map(x => '<div class="md-count-row"><span>' + esc(x.label) + '</span>' +
        '<input type="text" inputmode="decimal" placeholder="0" data-extra data-cell="extra|' + x.key + '" value="' + esc(c['extra|' + x.key] || '') + '"></div>').join('') +
      '</div>';
  }

  function rowHTML(key, nameHTML, cols) {
    return '<div class="product-row" data-row="' + key + '">' +
      '<div class="product-header"><div class="product-name">' + nameHTML + '</div></div>' +
      '<div class="fields-grid" style="grid-template-columns:repeat(' + cols.length + ',1fr)">' +
      cols.map(c => cellHTML(key, c)).join('') + '</div></div>';
  }

  function cellHTML(key, c) {
    const editable = c.by === S.role;
    const v = storeData(S.store).cells[key + '|' + c.key];
    const id = 'md-' + key + '-' + c.key;
    const label = '<label title="' + esc(c.label) + '">' + esc(c.short) + '</label>';
    if (c.type === 'flag') {
      return '<div class="field-cell">' + label +
        '<button class="md-flag' + (v ? ' on' : '') + '" id="' + id + '" data-cell="' + key + '|' + c.key + '" data-flag' +
        (editable ? '' : ' disabled') + '>' + (v ? '✕' : '') + '</button></div>';
    }
    return '<div class="field-cell">' + label +
      '<input type="number" min="0" inputmode="numeric" placeholder="—" id="' + id + '" data-cell="' + key + '|' + c.key + '"' +
      ' value="' + esc(v == null ? '' : v) + '"' + (editable ? '' : ' readonly class="md-locked"') + '></div>';
  }

  function otherRows(cols) {
    const other = storeData(S.store).other;
    const editableName = S.role === 'store';
    return other.map((o, i) => rowHTML('other' + i,
      editableName
        ? '<input type="text" class="md-other-name" data-other="' + i + '" placeholder="Item name" value="' + esc(o.name) + '">'
        : esc(o.name || '(no name)'),
      cols)).join('') +
      (editableName ? '<div class="product-row"><button class="md-add" data-add-other>+ Add an item</button></div>'
                    : (other.length ? '' : '<div class="product-row md-muted">Nothing extra ordered.</div>'));
  }

  function wireGrid(r) {
    r.querySelectorAll('input[data-extra]').forEach(inp => inp.oninput = () => setCell(inp.dataset.cell, inp.value.trim()));
    r.querySelectorAll('input[data-cell]:not([readonly]):not([data-extra])').forEach(inp => inp.oninput = () => {
      const v = inp.value === '' ? '' : String(Math.max(0, parseInt(inp.value, 10) || 0));
      setCell(inp.dataset.cell, v);
      checkRow(inp.closest('[data-row]'));
    });
    r.querySelectorAll('button[data-flag]:not([disabled])').forEach(b => b.onclick = () => {
      const on = !b.classList.contains('on');
      b.classList.toggle('on', on); b.textContent = on ? '✕' : '';
      setCell(b.dataset.cell, on ? '1' : '');
    });
    r.querySelectorAll('[data-other]').forEach(inp => inp.oninput = () => {
      storeData(S.store).other[+inp.dataset.other].name = inp.value; persistDraft(); refreshDirty();
    });
    const add = $('[data-add-other]', r);
    if (add) add.onclick = () => { storeData(S.store).other.push({ name: '' }); persistDraft(); render(); };
    r.querySelectorAll('[data-row]').forEach(checkRow);
  }

  // Orange row when what was ordered, packed and received don't line up
  function checkRow(row) {
    if (!row) return;
    const c = storeData(S.store).cells, k = row.dataset.row;
    const num = f => (c[k + '|' + f] === undefined || c[k + '|' + f] === '') ? null : +c[k + '|' + f];
    const ord = num('Ordered'), bar = num('OrderedBar'), packed = num('Packed'), recv = num('Received');
    const totalOrd = ord === null && bar === null ? null : (ord || 0) + (bar || 0);
    const bad = (totalOrd !== null && packed !== null && totalOrd !== packed) ||
                (packed !== null && recv !== null && packed !== recv);
    row.classList.toggle('md-mismatch', bad);
  }

  // ── CHECKLIST (panini / pizza daily) ─────────────────────
  function checklistHTML(sh) {
    const d = storeData(S.store).cells;
    const sections = sh.sections.map(sec =>
      '<div class="card md-check-card"><div class="card-title">' + esc(sec.title) + '</div>' +
        sec.items.map(it => {
          const st = d[it.key + '|status'] || '';
          return '<div class="md-check-row" data-item="' + it.key + '">' +
            '<div class="md-check-name">' + esc(it.name) + '</div>' +
            '<div class="md-check-ctrl">' +
              '<button class="md-pill md-ok' + (st === 'OK' ? ' on' : '') + '" data-status="OK">OK</button>' +
              '<button class="md-pill md-need' + (st === 'NEED' ? ' on' : '') + '" data-status="NEED">NEED</button>' +
              '<input type="text" class="md-amount" placeholder="Amount" data-text data-cell="' + it.key + '|amount"' +
              ' value="' + esc(d[it.key + '|amount'] || '') + '"' + (st === 'NEED' ? '' : ' disabled') + '>' +
            '</div></div>';
        }).join('') +
        (sec.counts || []).map(cn =>
          '<div class="md-count-row"><span>' + esc(cn.label) + '</span>' +
          '<input type="number" min="0" inputmode="numeric" placeholder="0" data-cell="count|' + cn.key + '" value="' + esc(d['count|' + cn.key] || '') + '"></div>').join('') +
        (sec.note ? '<div class="md-note">⏳ ' + esc(sec.note) + '</div>' : '') +
      '</div>').join('');
    const made = sh.madeToday
      ? '<div class="card"><div class="card-title">' + esc(sh.madeToday.title) + '</div><div class="md-made-grid">' +
          sh.madeToday.items.map(it => '<label class="md-made"><span>' + esc(it.name) + '</span>' +
            '<input type="number" min="0" inputmode="numeric" placeholder="0" data-cell="made|' + it.key + '" value="' + esc(d['made|' + it.key] || '') + '"></label>').join('') +
        '</div></div>'
      : '';
    return '<div class="md-progress" id="mdProgress"></div>' + sections + made + (sh.other ? checkOtherHTML() : '');
  }

  // "Anything else?" — items not printed on the sheet (written in the margin on paper)
  function checkOtherHTML() {
    const other = storeData(S.store).other;
    return '<div class="card md-check-card"><div class="card-title">Anything else needed?</div>' +
      other.map((o, i) => '<div class="md-check-row">' +
        '<input type="text" class="md-other-name" style="flex:1 1 150px;width:auto" data-other="' + i + '" placeholder="Item name" value="' + esc(o.name) + '">' +
        '<input type="text" class="md-amount" placeholder="Amount" data-other-amt="' + i + '" value="' + esc(o.amount || '') + '"></div>').join('') +
      (S.role === 'view' && !other.some(o => (o.name || '').trim()) ? '<div class="md-muted" style="padding:6px 0 8px">Nothing extra.</div>' : '') +
      '<div style="padding:10px 0 6px"><button class="md-add" data-add-other>+ Add an item</button></div></div>';
  }

  function wireChecklist(r) {
    r.querySelectorAll('.md-check-row').forEach(row => {
      const key = row.dataset.item;
      row.querySelectorAll('[data-status]').forEach(b => b.onclick = () => {
        const cur = storeData(S.store).cells[key + '|status'];
        const next = cur === b.dataset.status ? '' : b.dataset.status;
        setCell(key + '|status', next);
        row.querySelectorAll('[data-status]').forEach(x => x.classList.toggle('on', x.dataset.status === next));
        const amt = $('.md-amount', row);
        amt.disabled = next !== 'NEED';
        if (next === 'NEED') amt.focus();
        updateProgress();
      });
    });
    r.querySelectorAll('input[data-cell]').forEach(inp => inp.oninput = () => {
      if (inp.hasAttribute('data-text')) return setCell(inp.dataset.cell, inp.value.trim() ? inp.value : '');
      setCell(inp.dataset.cell, inp.value === '' ? '' : String(Math.max(0, parseInt(inp.value, 10) || 0)));
    });
    const other = storeData(S.store).other;
    r.querySelectorAll('[data-other]').forEach(inp => inp.oninput = () => { other[+inp.dataset.other].name = inp.value; persistDraft(); refreshDirty(); });
    r.querySelectorAll('[data-other-amt]').forEach(inp => inp.oninput = () => { other[+inp.dataset.otherAmt].amount = inp.value; persistDraft(); refreshDirty(); });
    const add = $('[data-add-other]', r);
    if (add) add.onclick = () => { other.push({ name: '', amount: '' }); persistDraft(); render(); const ins = r.querySelectorAll('[data-other]'); if (ins.length) ins[ins.length - 1].focus(); };
    updateProgress();
  }

  function checklistItems() { return [].concat.apply([], S.sheet.sections.map(s => s.items)); }

  function updateProgress() {
    const el = $('#mdProgress');
    if (!el) return;
    const items = checklistItems();
    const c = storeData(S.store).cells;
    const done = items.filter(it => c[it.key + '|status']).length;
    const need = items.filter(it => c[it.key + '|status'] === 'NEED').length;
    el.innerHTML = '<div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:' + Math.round(done / items.length * 100) + '%"></div></div>' +
      '<div class="progress-label">' + done + ' of ' + items.length + ' checked' + (need ? ' · <b>' + need + ' NEED</b>' : '') + '</div>';
  }

  // ── values, unsaved state, save & share ─────────────────
  function setCell(k, v) {
    const cells = storeData(S.store).cells;
    if (v === '') delete cells[k]; else cells[k] = v;
    persistDraft();
    refreshDirty();
  }

  // Comparable form of the data: no empty values, keys in a fixed order
  function snapshot(data) {
    const out = {};
    Object.keys(data || {}).sort().forEach(st => {
      const d = data[st] || {}, cells = {}, names = {};
      Object.keys(d.cells || {}).sort().forEach(k => { if (d.cells[k]) cells[k] = d.cells[k]; });
      Object.keys(d.names || {}).sort().forEach(k => { if (d.names[k]) names[k] = d.names[k]; });
      const other = (d.other || []).map(o => (o.name || '') + (o.amount ? '|' + o.amount : ''));
      if (Object.keys(cells).length || Object.keys(names).length || other.some(Boolean)) out[st] = { cells, names, other };
    });
    return JSON.stringify(out);
  }

  // Red = typed but not saved yet, same as the packing sheet
  function refreshDirty() {
    const cells = storeData(S.store).cells, saved = savedData(S.store).cells;
    let dirty = false;
    document.querySelectorAll('#mdSheet [data-cell]').forEach(el => {
      const k = el.dataset.cell;
      const changed = (cells[k] || '') !== (saved[k] || '');
      if (el.tagName === 'INPUT') el.classList.toggle('unsaved', changed);
    });
    dirty = snapshot(S.data) !== snapshot(S.saved);
    const btn = $('#mdSaveBtn');
    if (btn) {
      btn.style.background = dirty ? '#E67E22' : 'var(--sage)';
      btn.innerHTML = '<span style="font-size:18px;">💾</span> Save' + (dirty ? ' — unsaved changes' : '');
    }
  }

  function renderActions() {
    const bar = $('#mdActions');
    const btn = 'display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:15px 24px;border:none;border-radius:14px;font-family:var(--font-body);font-size:15px;font-weight:600;cursor:pointer;color:white;margin-top:8px;';
    bar.innerHTML = '<div style="display:flex;flex-direction:column;max-width:608px;margin:0 auto;">' +
      '<button id="mdSaveBtn" style="' + btn + 'background:var(--sage);"><span style="font-size:18px;">💾</span> Save</button>' +
      (S.sheet.kind === 'checklist' ? '<button id="mdShareBtn" style="' + btn + 'background:var(--espresso);"><span style="font-size:18px;">📤</span> Share order on the group</button>' : '') +
      '</div>';
    $('#mdSaveBtn').onclick = save;
    const share = $('#mdShareBtn');
    if (share) share.onclick = shareOrder;
  }

  function save() {
    if (S.sheet.kind === 'checklist') {
      const left = checklistItems().filter(it => !storeData(S.store).cells[it.key + '|status']).length;
      if (left) toast('⚠️ ' + left + ' items not checked yet — saved anyway', 4000);
    }
    S.saved = JSON.parse(JSON.stringify(S.data));
    storeJSON(savedKey(), S.saved);
    refreshDirty();
    toast(TEST ? '🧪 Test version — nothing was saved' : '💾 Saved on this device (preview)', 3000);
  }

  function shareOrder() {
    const sh = S.sheet, c = storeData(S.store).cells, names = storeData(S.store).names;
    const lines = [sh.icon + ' ' + sh.title + ' — ' + S.store + ' — ' + niceDate(S.date)];
    if (names.teamMember) lines.push('Team member: ' + names.teamMember);
    const needs = checklistItems().filter(it => c[it.key + '|status'] === 'NEED');
    const hasExtra = (storeData(S.store).other || []).some(o => (o.name || '').trim());
    lines.push('', needs.length ? 'NEED:' : hasExtra ? 'Everything on the sheet is OK.' : 'All OK — nothing needed.');
    needs.forEach(it => lines.push('• ' + it.name + (c[it.key + '|amount'] ? ' — ' + c[it.key + '|amount'] : '')));
    const extra = (storeData(S.store).other || []).filter(o => (o.name || '').trim());
    if (extra.length) { lines.push('', 'Also needed:'); extra.forEach(o => lines.push('• ' + o.name.trim() + (o.amount ? ' — ' + o.amount : ''))); }
    sh.sections.forEach(sec => (sec.counts || []).forEach(cn => {
      if (c['count|' + cn.key]) lines.push(sec.title + ': ' + cn.label.toLowerCase() + ' ' + c['count|' + cn.key]);
    }));
    if (sh.madeToday) {
      const made = sh.madeToday.items.filter(it => c['made|' + it.key]).map(it => it.name + ' ' + c['made|' + it.key]);
      if (made.length) lines.push('', 'Made on site today: ' + made.join(', '));
    }
    const left = checklistItems().length - checklistItems().filter(it => c[it.key + '|status']).length;
    if (left) lines.push('', '(' + left + ' items not checked)');
    const text = lines.join('\n');
    if (TEST) return showSharePreview(text);
    if (navigator.share) navigator.share({ text }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('📋 Copied — paste it in the group', 3000));
    else toast(text, 8000);
  }

  // Back to "Which sheet?". The live app reloads (resets the packing sheet too);
  // the test page just swaps screens so its in-memory values survive.
  function goHome() {
    if (S.role === 'view') {
      document.body.classList.remove('md-engine');
      ['#mdSheet', '#mdActions'].forEach(sel => { const el = $(sel); if (el) el.remove(); });
      window.scrollTo(0, 0);
      return showView(S.loc, S.viewDate || S.date);
    }
    if (!TEST) return location.reload();
    document.body.classList.remove('md-engine');
    ['#mdSheet', '#mdActions'].forEach(sel => { const el = $(sel); if (el) el.remove(); });
    window.scrollTo(0, 0);
    if (S.loc) showSheets(S.loc); else showPicker();
  }

  function showSharePreview(text) {
    const ov = overlay();
    ov.innerHTML = '<div class="md-card"><div class="md-brand">📤 Message for the group</div>' +
      '<div class="md-lead">In the real app this opens WhatsApp. In this test nothing is sent.</div>' +
      '<pre class="md-share-text">' + esc(text) + '</pre>' +
      '<button class="md-role md-role-bakery" data-close style="width:100%;text-align:center">Back to the sheet</button></div>';
    $('[data-close]', ov).onclick = hideOverlay;
  }

  // ── header button + start ────────────────────────────────
  function setHeaderTitle(t) {
    const p = $('.app .header-text p');
    if (p) p.textContent = t;
    document.title = 'Motherdough · ' + t;
  }

  function addHomeButtonToPacking() {
    const h = $('.app .header');
    if (!h || $('.md-home', h)) return;
    const txt = $('.header-text', h); if (txt) txt.style.flex = '1';
    const b = document.createElement('button');
    b.className = 'md-home'; b.textContent = '← Sheets';
    b.onclick = () => location.reload();
    h.appendChild(b);
  }

  document.title = 'Motherdough Sheets';
  addHomeButtonToPacking();
  const remembered = getPlace();
  if (remembered) showSheets(remembered); else showPicker();
})();
