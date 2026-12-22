import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const Ledger = require('../reservations-ledger.js');
const Prepayment = require('../prepayment.js');
const Model = require('../class41-reservations-model.js');
const NOW = new Date('2026-12-18T12:00:00.000Z');
const base = { ref: 'RES-TEST', location: 'local-1', channel: 'phone', date: '2026-12-19', time: '20:30', party: 2, table: 's1', guest: '[CLIENTE_PRUEBA]' };
class Storage {
  constructor(entries = {}) { this.map = new Map(Object.entries(entries)); }
  get length() { return this.map.size; }
  key(index) { return Array.from(this.map.keys())[index] ?? null; }
  getItem(key) { return this.map.get(key) ?? null; }
  setItem(key, value) { this.map.set(key, String(value)); }
  removeItem(key) { this.map.delete(key); }
}

test('Libro: valida fecha, hora, canal, local y comensales', () => {
  const row = Ledger.normalize(base, NOW);
  assert.equal(row.ref, 'RES-TEST');
  assert.equal(row.status, 'confirmed');
  assert.equal(row.history[0].at, NOW.toISOString());
  for (const patch of [{ date: '19/12/2026' }, { time: '25:00' }, { party: 0 }, { party: 2.5 }, { channel: 'unknown' }, { location: 'unknown' }]) {
    assert.throws(() => Ledger.normalize({ ...base, ...patch }, NOW));
  }
});

test('Libro: historial inmutable y transiciones operativas', () => {
  const row = Ledger.normalize(base, NOW);
  const seated = Ledger.transition(row, 'seated', new Date('2026-12-19T20:35:00Z'));
  const completed = Ledger.transition(seated, 'completed', new Date('2026-12-19T22:00:00Z'));
  assert.equal(row.status, 'confirmed');
  assert.equal(row.history.length, 1);
  assert.deepEqual(completed.history.map((entry) => entry.status), ['confirmed', 'seated', 'completed']);
  assert.throws(() => Ledger.transition({ ...row, source: 'class41' }, 'cancelled'), /proveedor/);
  assert.throws(() => Ledger.transition(row, 'invalid'), /Estado/);
});

test('Libro: filtros multicanal/multi-local y métricas sin cubiertos cancelados', () => {
  const rows = [
    Ledger.normalize(base, NOW),
    Ledger.normalize({ ...base, ref: 'WEB-2', location: 'local-2', channel: 'web', status: 'pending', party: 4 }, NOW),
    Ledger.normalize({ ...base, ref: 'NO-3', channel: 'walkin', status: 'no-show', party: 3 }, NOW),
    Ledger.normalize({ ...base, ref: 'CAN-4', channel: 'marketplace', status: 'cancelled', party: 8 }, NOW)
  ];
  assert.equal(rows.filter((row) => Ledger.matches(row, { location: 'local-2' })).length, 1);
  assert.equal(rows.filter((row) => Ledger.matches(row, { channel: 'web', status: 'pending' })).length, 1);
  assert.equal(rows.filter((row) => Ledger.matches(row, { query: 'no-3' })).length, 1);
  assert.equal(rows.filter((row) => Ledger.matches(row, { date: '2026-12-20' })).length, 0);
  assert.deepEqual(Ledger.summary(rows), { total: 4, covers: 9, noShows: 1, pending: 1 });
});

test('Libro: importa reservas Class 41 por local y deduplica al combinar', () => {
  const storage = new Storage({
    'rubik.reservations.demo.marca.local-1': JSON.stringify({ bookings: [{ ...base, ref: 'C41-1', channel: undefined, source: undefined }] }),
    'rubik.reservations.demo.marca.local-2': JSON.stringify({ bookings: [{ ...base, ref: 'C41-2', channel: undefined, source: undefined }] }),
    'rubik.reservations.demo.invalido': '{bad json',
    'otra.clave': JSON.stringify({ bookings: [base] })
  });
  const imported = Ledger.readClass41(storage);
  assert.equal(imported.length, 2);
  assert.deepEqual(imported.map((row) => row.location), ['local-1', 'local-2']);
  assert.ok(imported.every((row) => row.source === 'class41' && row.channel === 'web'));
  assert.equal(Ledger.merge(imported, imported).length, 2);
});

test('Libro: persistencia aislada de solicitudes Class 41', () => {
  const storage = new Storage();
  Ledger.writeLedger(storage, [Ledger.normalize(base, NOW)]);
  assert.equal(Ledger.readLedger(storage).length, 1);
  Ledger.writeLedger(storage, [{ ...Ledger.normalize(base, NOW), source: 'class41' }]);
  assert.equal(Ledger.readLedger(storage).length, 0);
  assert.ok(storage.getItem(Ledger.STORAGE_KEY));
});

test('Integración Class 41: disponibilidad, reserva y cancelación usan el proveedor existente', async () => {
  const storage = new Storage(), sessions = new Storage();
  const window = { RestaurantReservationsModel: Model };
  vm.runInNewContext(read('class41-reservations-provider.js'), { window, localStorage: storage, sessionStorage: sessions, setTimeout, Date, Math, Promise, JSON, Object, Array, Map, Set, Error, encodeURIComponent });
  const config = Model.normalize({ enabled: true, provider: { type: 'demo', restaurantId: 'test' }, demo: { rate: 0 },
    plan: { zones: [{ id: 'sala', name: 'Sala' }] }, tables: [{ id: 's1', name: 'Mesa 1', zone: 'sala', seats: { min: 1, max: 4 } }] });
  const provider = window.RestaurantReservationsProvider.create(config, 'prueba.local-1');
  const query = { date: '2026-12-19', time: '20:30', party: 2 };
  assert.deepEqual(Array.from((await provider.availability(query)).busy), []);
  const held = await provider.hold({ ...query, table: 's1', current: '' });
  const booked = await provider.book({ ...query, table: 's1', holdId: held.holdId, guest: { name: '[PRUEBA]' }, key: 'test-idempotency' });
  assert.equal(booked.status, 'confirmed');
  assert.deepEqual(Array.from((await provider.availability(query)).busy), ['s1']);
  assert.equal((await provider.cancel(booked.ref)).ok, true);
  assert.deepEqual(Array.from((await provider.availability(query)).busy), []);
});

test('Señal: cálculo fijo, por comensal, porcentual y redondeo a céntimos', () => {
  assert.equal(Prepayment.amountCents({ mode: 'fixed', amount: 10, party: 2 }), 1000);
  assert.equal(Prepayment.amountCents({ mode: 'per-person', amount: 10, party: 2 }), 2000);
  assert.equal(Prepayment.amountCents({ mode: 'percent', amount: 0, percentage: 20, averageTicket: 30, party: 2 }), 1200);
  assert.equal(Prepayment.amountCents({ mode: 'fixed', amount: 10.105, party: 1 }), 1011);
  assert.equal(Prepayment.amountCents({ mode: 'fixed', amount: 0, party: 1 }), 0);
  assert.throws(() => Prepayment.amountCents({ mode: 'fixed', amount: -1, party: 1 }));
  assert.throws(() => Prepayment.amountCents({ mode: 'percent', amount: 0, percentage: 101, averageTicket: 30, party: 2 }));
});

test('Señal: consentimiento obligatorio y solicitud siempre simulada', () => {
  const input = { reservationRef: 'RES-TEST', mode: 'fixed', amount: 10, party: 2, cancellationHours: 24, refundPolicy: 'full', accepted: true };
  const request = Prepayment.createRequest(input, NOW);
  assert.equal(request.amountCents, 1000);
  assert.equal(request.simulated, true);
  assert.equal(request.paymentRequired, false);
  assert.equal(request.provider, 'none');
  assert.equal(request.createdAt, NOW.toISOString());
  assert.throws(() => Prepayment.createRequest({ ...input, accepted: false }, NOW), /aceptar/);
  assert.throws(() => Prepayment.createRequest({ ...input, reservationRef: '' }, NOW), /referencia/);
  const storage = new Storage();
  Prepayment.saveRequest(storage, request);
  assert.equal(Prepayment.readRequests(storage).length, 1);
  assert.throws(() => Prepayment.saveRequest(storage, { ...request, paymentRequired: true }), /simuladas sin pago/);
});

test('Dormidas: reservas-ensayo.js va el primero; ?reservas=ensayo solo basta en localhost, fuera manda el servidor', () => {
  const { asked, local } = require('../reservas-ensayo.js');
  assert.equal(asked(''), false);assert.equal(asked('?reservas=1'), false);assert.equal(asked('?reservas=Ensayo'), false);
  assert.equal(asked('?reservas=ensayo'), true);assert.equal(asked('?x=1&reservas=ensayo'), true);
  assert.equal(local('localhost'), true);assert.equal(local('restaurant-class20-review.vercel.app'), false);
  assert.match(read('reservas-ensayo.js'), /reservas-ensayo-status/);
  for (const page of ['reservas.html', 'prepago.html']) {
    const head = read(page).split('</head>')[0];
    assert.match(head, /<meta charset="utf-8"><script src="reservas-ensayo\.js"><\/script>/, page);
    const first = [...head.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m => m[1])[0];
    assert.equal(first, 'reservas-ensayo.js', `${page}: el interruptor va antes que el resto`);
  }
  for (const ui of ['reservations-ledger-ui.js', 'prepayment.js', 'prepayment-rules.js']) assert.match(read(ui), /dataset\.ensayo !== 'on'\) \{/, ui);
});

test('Páginas: estructura responsive, enlaces locales y contrato sin pagos reales', () => {
  for (const page of ['reservas.html', 'prepago.html']) {
    const html = read(page);
    assert.match(html, /<html lang="es">/);
    assert.match(html, /<meta name="viewport"/);
    assert.match(html, /<meta name="robots" content="noindex,nofollow">/);
    /* M17: extraído sin arrastrar lo legal — ni páginas legales, ni banner de cookies, ni tarifas */
    assert.doesNotMatch(html, /legal|cookie|condiciones\.html|privacidad|aviso-legal|tarifas|calculadora/i);
    assert.doesNotMatch(html, /<script[^>]+src="https?:/i);
    for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      const target = match[1];
      if (/^(?:https?:|#|mailto:|tel:)/.test(target)) continue;
      assert.ok(existsSync(new URL(`../${target}`, import.meta.url)), `${page}: falta ${target}`);
    }
  }
  assert.match(read('reservations-ledger-ui.js'), /P\.create\(settings/);
  assert.match(read('reservations-ledger-ui.js'), /provider\(row\.location\)\.cancel/);
  assert.match(read('prepayment.js'), /provider: 'none'/);
  assert.doesNotMatch(read('prepayment.js'), /\bfetch\s*\(|XMLHttpRequest|PaymentRequest/);
  assert.match(read('operations.css'), /@media\(max-width:560px\)/);
});
