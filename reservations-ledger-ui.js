/* Vista operativa demo: combina el libro local con las reservas demo de Class 41. */
(function main() {
  'use strict';
  const L = window.RestaurantReservationLedger, M = window.RestaurantReservationsModel, P = window.RestaurantReservationsProvider;
  /* dormida salvo confirmación (reservas-ensayo.js): espera a que se decida y arranca solo si está encendida */
  if (document.documentElement.dataset.ensayo !== 'on') {
    if (document.documentElement.dataset.ensayo === 'checking') document.addEventListener('reservas:ensayo', (e) => { if (e.detail === true) main(); }, { once: true });
    return;
  }
  document.documentElement.dataset.ensayoStarted = '1';   /* la interfaz arranca solo aquí */
  const form = document.getElementById('reservation-form');
  if (!form || !L || !M || !P) return;
  const $ = (id) => document.getElementById(id);
  const providers = new Map();
  let rows = [], availability = new Set(), editing = false;

  function settings(location) {
    const raw = window.RestaurantDefaults.modules.reservations;
    return M.normalize(Object.assign({}, raw, { enabled: true, provider: Object.assign({}, raw.provider, { type: 'demo', restaurantId: location }) }));
  }
  function provider(location) {
    if (!providers.has(location)) providers.set(location, P.create(settings(location), 'restaurant-operations.' + location));
    return providers.get(location);
  }
  function option(value, label, selected) {
    const node = document.createElement('option'); node.value = value; node.textContent = label; node.selected = Boolean(selected); return node;
  }
  function fillSelect(id, entries, allLabel) {
    const node = $(id), current = node.value; node.replaceChildren();
    if (allLabel) node.append(option('all', allLabel));
    Object.entries(entries).forEach(([value, label]) => node.append(option(value, label)));
    if (Array.from(node.options).some((item) => item.value === current)) node.value = current;
  }
  function reload() {
    rows = L.merge(L.readLedger(localStorage), L.readClass41(localStorage));
    render();
  }
  function filters() {
    return { location: $('filter-location').value, channel: $('filter-channel').value, status: $('filter-status').value, date: $('filter-date').value, query: $('filter-query').value };
  }
  function cell(text, className) {
    const node = document.createElement('td'); node.textContent = text; if (className) node.className = className; return node;
  }
  function historyDetails(row) {
    const detail = document.createElement('details'), title = document.createElement('summary'), list = document.createElement('ol');
    title.textContent = 'Historial'; detail.append(title);
    if (!row.history.length) {
      const note = document.createElement('p'); note.textContent = 'Class 41 expone el estado actual, pero no fechas históricas en esta demo.'; detail.append(note);
    } else row.history.forEach(function (entry) {
      const item = document.createElement('li');
      item.textContent = `${entry.at ? new Date(entry.at).toLocaleString('es-ES') : 'Fecha no expuesta'} · ${L.STATUSES[entry.status]}${entry.note ? ' · ' + entry.note : ''}`;
      list.append(item);
    });
    if (row.history.length) detail.append(list);
    return detail;
  }
  function statusControl(row) {
    const wrap = document.createElement('div'); wrap.className = 'ops-row-actions';
    if (row.source === 'ledger') {
      const select = document.createElement('select'); select.setAttribute('aria-label', 'Estado de ' + row.ref);
      Object.entries(L.STATUSES).forEach(([value, label]) => select.append(option(value, label, row.status === value)));
      select.addEventListener('change', function () {
        const updated = rows.map((item) => item === row ? L.transition(item, select.value) : item);
        L.writeLedger(localStorage, updated); reload();
      });
      wrap.append(select);
    } else if (row.status !== 'cancelled') {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'ops-link-button'; button.textContent = 'Cancelar con Class 41';
      button.addEventListener('click', async function () {
        if (!window.confirm(`¿Cancelar únicamente la reserva ${row.ref}?`)) return;
        button.disabled = true;
        try { await provider(row.location).cancel(row.ref); reload(); }
        catch (error) { $('ops-feedback').textContent = 'No se pudo cancelar: ' + error.message; }
      });
      wrap.append(button);
    }
    return wrap;
  }
  function render() {
    const visible = rows.filter((row) => L.matches(row, filters()));
    const body = $('reservation-rows'); body.replaceChildren();
    visible.forEach(function (row) {
      const tr = document.createElement('tr'); tr.dataset.status = row.status;
      tr.append(cell(row.guest), cell(row.ref), cell(L.LOCATIONS.find((item) => item.id === row.location).name),
        cell(`${M.dateLabel(row.date)} · ${row.time}`), cell(`${row.party} · ${row.table || 'Por asignar'}`), cell(L.CHANNELS[row.channel]), cell(L.STATUSES[row.status]));
      const actions = document.createElement('td'); actions.append(statusControl(row), historyDetails(row)); tr.append(actions); body.append(tr);
    });
    $('empty-reservations').hidden = visible.length > 0;
    const totals = L.summary(visible);
    $('metric-total').textContent = totals.total; $('metric-covers').textContent = totals.covers;
    $('metric-pending').textContent = totals.pending; $('metric-no-shows').textContent = totals.noShows;
    $('result-count').textContent = `${visible.length} de ${rows.length} reservas`;
  }
  async function refreshAvailability() {
    const location = form.elements.location.value, date = form.elements.date.value, time = form.elements.time.value, party = Number(form.elements.party.value);
    const select = form.elements.table; select.replaceChildren(option('', 'Comprueba fecha, hora y comensales'));
    if (!date || !time || !Number.isInteger(party) || party < 1) return;
    select.disabled = true; $('availability-note').textContent = 'Consultando disponibilidad demo…';
    try {
      const config = settings(location), result = await provider(location).availability({ date: date, time: time, party: party });
      const busy = new Set(result.busy);
      rows.filter((row) => row.location === location && row.date === date && row.status !== 'cancelled').forEach(function (row) {
        if (M.overlaps(row, { date: date, time: time }, config.service.duration)) busy.add(row.table);
      });
      availability = busy; select.replaceChildren();
      config.tables.forEach(function (table) {
        const status = M.statusOf(config, table, party, busy);
        const item = option(table.id, M.describe(config, table, party, status)); item.disabled = status !== 'free'; select.append(item);
      });
      const first = Array.from(select.options).find((item) => !item.disabled); if (first) first.selected = true;
      $('availability-note').textContent = 'Disponibilidad SIMULADA de Class 41; las reservas de otros canales también bloquean su mesa en esta vista.';
    } catch (error) { $('availability-note').textContent = 'Disponibilidad no disponible: ' + error.message; }
    finally { select.disabled = false; }
  }
  async function submit(event) {
    event.preventDefault(); if (editing) return;
    const data = Object.fromEntries(new FormData(form).entries());
    const table = form.elements.table.selectedOptions[0];
    if (!table || table.disabled || !table.value) { $('ops-feedback').textContent = 'Selecciona una mesa libre.'; return; }
    editing = true; $('save-reservation').disabled = true; $('ops-feedback').textContent = '';
    try {
      if (data.channel === 'web') {
        const result = await provider(data.location).request({ table: data.table, date: data.date, time: data.time, party: Number(data.party), guest: { name: data.guest }, key: 'ledger-' + Date.now() + '-' + Math.random() });
        $('ops-feedback').textContent = `Solicitud ${result.ref} guardada en la demo de Class 41.`;
      } else {
        const row = L.normalize(Object.assign({}, data, { party: Number(data.party), status: 'confirmed', source: 'ledger' }));
        const current = L.readLedger(localStorage); current.push(row); L.writeLedger(localStorage, current);
        $('ops-feedback').textContent = `Reserva ${row.ref} añadida al libro local.`;
      }
      form.reset(); form.elements.date.value = M.iso(new Date()); reload(); await refreshAvailability();
    } catch (error) { $('ops-feedback').textContent = error.message; }
    finally { editing = false; $('save-reservation').disabled = false; }
  }

  fillSelect('filter-location', Object.fromEntries(L.LOCATIONS.map((item) => [item.id, item.name])), 'Todos los locales');
  fillSelect('location', Object.fromEntries(L.LOCATIONS.map((item) => [item.id, item.name])));
  fillSelect('filter-channel', L.CHANNELS, 'Todos los canales'); fillSelect('channel', L.CHANNELS);
  fillSelect('filter-status', L.STATUSES, 'Todos los estados');
  ['filter-location', 'filter-channel', 'filter-status', 'filter-date', 'filter-query'].forEach((id) => $(id).addEventListener('input', render));
  ['location', 'date', 'time', 'party'].forEach((name) => form.elements[name].addEventListener('change', refreshAvailability));
  form.addEventListener('submit', submit);
  $('clear-filters').addEventListener('click', function () { $('filter-location').value = 'all'; $('filter-channel').value = 'all'; $('filter-status').value = 'all'; $('filter-date').value = ''; $('filter-query').value = ''; render(); });
  form.elements.date.value = M.iso(new Date()); $('filter-date').value = '';
  reload(); refreshAvailability();
})();
