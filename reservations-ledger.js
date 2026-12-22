/* Libro operativo multicanal. Class 41 sigue siendo la fuente de mesas y disponibilidad. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RestaurantReservationLedger = api;
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';
  const STORAGE_KEY = 'restaurant.reservation-ledger.v1';
  const CLASS41_PREFIX = 'rubik.reservations.demo.';
  const CHANNELS = Object.freeze({ web: 'Web propia', phone: 'Teléfono', walkin: 'Walk-in', marketplace: 'Marketplace' });
  const STATUSES = Object.freeze({ pending: 'Pendiente', confirmed: 'Confirmada', seated: 'Sentados', completed: 'Completada', cancelled: 'Cancelada', 'no-show': 'No-show' });
  const LOCATIONS = Object.freeze([{ id: 'local-1', name: '[LOCAL_1]' }, { id: 'local-2', name: '[LOCAL_2]' }]);
  const clean = (value, max) => String(value == null ? '' : value).trim().slice(0, max || 120);
  const validDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value + 'T12:00:00'));
  const validTime = (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
  const nowIso = (now) => (now instanceof Date ? now : new Date(now || Date.now())).toISOString();

  function normalize(input, now) {
    const value = input && typeof input === 'object' ? input : {};
    const date = clean(value.date, 10), time = clean(value.time, 5);
    if (!validDate(date)) throw new Error('Fecha de reserva no válida');
    if (!validTime(time)) throw new Error('Hora de reserva no válida');
    const party = Number(value.party);
    if (!Number.isInteger(party) || party < 1 || party > 40) throw new Error('Comensales: entero entre 1 y 40');
    const location = clean(value.location, 40), channel = clean(value.channel, 30);
    if (!LOCATIONS.some((item) => item.id === location)) throw new Error('Local no válido');
    if (!Object.hasOwn(CHANNELS, channel)) throw new Error('Canal no válido');
    const status = Object.hasOwn(STATUSES, value.status) ? value.status : 'confirmed';
    const source = value.source === 'class41' ? 'class41' : 'ledger';
    const ref = clean(value.ref, 80) || `RES-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const history = (Array.isArray(value.history) ? value.history : []).slice(-100).map((entry) => ({ at: clean(entry.at, 40), status: Object.hasOwn(STATUSES, entry.status) ? entry.status : status, note: clean(entry.note, 180) }));
    if (!history.length && source === 'ledger') history.push({ at: nowIso(now), status: status, note: 'Alta en el libro operativo' });
    return Object.freeze({ ref: ref, location: location, channel: channel, source: source, date: date, time: time, party: party,
      table: clean(value.table, 60), guest: clean(value.guest, 100) || '[CLIENTE_SIN_NOMBRE]', notes: clean(value.notes, 300), status: status, history: Object.freeze(history) });
  }

  function transition(reservation, status, now) {
    if (!Object.hasOwn(STATUSES, status)) throw new Error('Estado no válido');
    if (reservation.source === 'class41') throw new Error('Class 41 debe cambiar el estado mediante su proveedor');
    if (reservation.status === status) return reservation;
    return normalize(Object.assign({}, reservation, { status: status, history: (reservation.history || []).concat({ at: nowIso(now), status: status, note: 'Cambio de estado operativo' }) }), now);
  }

  function matches(reservation, filters) {
    const f = filters || {};
    const query = clean(f.query, 100).toLocaleLowerCase('es');
    return (!f.location || f.location === 'all' || reservation.location === f.location) &&
      (!f.channel || f.channel === 'all' || reservation.channel === f.channel) &&
      (!f.status || f.status === 'all' || reservation.status === f.status) &&
      (!f.date || reservation.date === f.date) &&
      (!query || [reservation.ref, reservation.guest, reservation.table, reservation.notes].join(' ').toLocaleLowerCase('es').includes(query));
  }

  function summary(items) {
    return items.reduce(function (totals, item) {
      totals.total += 1;
      totals.covers += item.status === 'cancelled' ? 0 : item.party;
      if (item.status === 'no-show') totals.noShows += 1;
      if (item.status === 'pending') totals.pending += 1;
      return totals;
    }, { total: 0, covers: 0, noShows: 0, pending: 0 });
  }

  function readLedger(storage) {
    try {
      const rows = JSON.parse(storage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(rows) ? rows.map((row) => normalize(row)).filter(Boolean) : [];
    } catch (_) { return []; }
  }

  function writeLedger(storage, items) {
    const rows = items.filter((item) => item.source !== 'class41').map((item) => normalize(item));
    storage.setItem(STORAGE_KEY, JSON.stringify(rows));
    return rows;
  }

  function readClass41(storage) {
    const rows = [];
    try {
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index);
        if (!key || !key.startsWith(CLASS41_PREFIX)) continue;
        const data = JSON.parse(storage.getItem(key) || '{}');
        const location = /(?:^|\.)local-2$/.test(key.slice(CLASS41_PREFIX.length)) ? 'local-2' : 'local-1';
        (Array.isArray(data.bookings) ? data.bookings : []).forEach(function (booking) {
          try { rows.push(normalize(Object.assign({}, booking, { location: location, channel: 'web', source: 'class41', guest: booking.guest && booking.guest.name, notes: 'Sincronización local de Class 41' }))); } catch (_) { /* Un registro incompleto no bloquea el resto. */ }
        });
      }
    } catch (_) { /* Almacenamiento no disponible o registro ajeno mal formado. */ }
    return rows;
  }

  function merge() {
    const groups = Array.from(arguments), seen = new Set(), output = [];
    groups.flat().forEach(function (row) {
      const key = row.source + '|' + row.location + '|' + row.ref;
      if (!seen.has(key)) { seen.add(key); output.push(row); }
    });
    return output.sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time) || a.ref.localeCompare(b.ref); });
  }

  return Object.freeze({ STORAGE_KEY, CLASS41_PREFIX, CHANNELS, STATUSES, LOCATIONS, normalize, transition, matches, summary, readLedger, writeLedger, readClass41, merge });
});
