/* Política y solicitudes de señal: simulación local, sin proveedor de pagos. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RestaurantPrepayment = api;
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';
  const REQUESTS_KEY = 'restaurant.prepayment-requests.v1';
  const finite = (value, label, max) => {
    const number = Number(value);
    if (!Number.isFinite(number) || number < 0 || number > max) throw new Error(`${label}: valor entre 0 y ${max}`);
    return number;
  };
  function amountCents(policy) {
    const p = policy || {}, party = finite(p.party, 'Comensales', 40);
    if (!Number.isInteger(party) || party < 1) throw new Error('Comensales: entero entre 1 y 40');
    const amount = finite(p.amount, 'Importe', 10000);
    if (p.mode === 'fixed') return Math.round(amount * 100);
    if (p.mode === 'per-person') return Math.round(amount * party * 100);
    if (p.mode === 'percent') {
      const percentage = finite(p.percentage, 'Porcentaje', 100), ticket = finite(p.averageTicket, 'Ticket medio', 10000);
      return Math.round(ticket * party * percentage);
    }
    throw new Error('Modalidad de señal no válida');
  }
  function createRequest(input, now) {
    const value = input || {}, ref = String(value.reservationRef || '').trim().slice(0, 80);
    if (!ref) throw new Error('Indica la referencia de la reserva');
    if (value.accepted !== true) throw new Error('Debes aceptar la política visible de la señal');
    const cancellationHours = finite(value.cancellationHours, 'Antelación', 720);
    if (!['full', 'manual', 'none'].includes(value.refundPolicy)) throw new Error('Política de devolución no válida');
    return Object.freeze({ id: `SIM-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      reservationRef: ref, amountCents: amountCents(value), cancellationHours: cancellationHours, refundPolicy: value.refundPolicy,
      accepted: true, status: 'simulated', simulated: true, paymentRequired: false, provider: 'none', createdAt: (now instanceof Date ? now : new Date(now || Date.now())).toISOString() });
  }
  function readRequests(storage) {
    try { const rows = JSON.parse(storage.getItem(REQUESTS_KEY) || '[]'); return Array.isArray(rows) ? rows.filter((row) => row && row.simulated === true && row.paymentRequired === false) : []; }
    catch (_) { return []; }
  }
  function saveRequest(storage, request) {
    if (!request || request.simulated !== true || request.paymentRequired !== false || request.provider !== 'none') throw new Error('Solo se admiten solicitudes simuladas sin pago');
    const rows = readRequests(storage); rows.push(request); storage.setItem(REQUESTS_KEY, JSON.stringify(rows)); return rows;
  }
  return Object.freeze({ REQUESTS_KEY, amountCents, createRequest, readRequests, saveRequest });
});

/* La interfaz se inicializa únicamente en prepago.html. */
(function main() {
  'use strict';
  if (typeof document === 'undefined') return;
  /* dormida salvo confirmación (reservas-ensayo.js): espera a que se decida y arranca solo si está encendida */
  if (document.documentElement.dataset.ensayo !== 'on') {
    if (document.documentElement.dataset.ensayo === 'checking') document.addEventListener('reservas:ensayo', (e) => { if (e.detail === true) main(); }, { once: true });
    return;
  }
  document.documentElement.dataset.ensayoStarted = '1';   /* la interfaz arranca solo aquí */
  const form = document.getElementById('prepayment-form');
  if (!form) return;
  const API = window.RestaurantPrepayment;
  const money = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
  const output = document.getElementById('deposit-amount');
  function values() {
    const data = Object.fromEntries(new FormData(form).entries());
    ['amount', 'percentage', 'averageTicket', 'party', 'cancellationHours'].forEach((key) => { data[key] = Number(data[key]); });
    data.accepted = form.elements.accepted.checked;
    return data;
  }
  function update() {
    const data = values();
    try { output.textContent = money.format(API.amountCents(data) / 100); }
    catch (_) { output.textContent = '—'; }
    form.elements.averageTicket.closest('label').hidden = data.mode !== 'percent';
    form.elements.percentage.closest('label').hidden = data.mode !== 'percent';
    form.elements.amount.closest('label').hidden = data.mode === 'percent';
    form.elements.amount.labels[0].firstChild.textContent = data.mode === 'per-person' ? 'Señal por comensal (€)' : 'Señal fija por reserva (€)';
    document.getElementById('policy-preview').textContent = `Cancelación con devolución según política: ${data.cancellationHours} h de antelación. Modalidad: ${form.elements.refundPolicy.selectedOptions[0].textContent}.`;
  }
  function renderRequests() {
    const list = document.getElementById('simulated-requests'); list.replaceChildren();
    API.readRequests(localStorage).slice().reverse().forEach(function (request) {
      const item = document.createElement('li');
      item.textContent = `${request.id} · ${request.reservationRef} · ${money.format(request.amountCents / 100)} · SIMULADA, sin cobro`;
      list.append(item);
    });
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    try {
      const request = API.createRequest(values()); API.saveRequest(localStorage, request);
      document.getElementById('prepayment-feedback').textContent = `${request.id}: solicitud guardada. No se ha cobrado ni autorizado ningún importe.`;
      form.elements.accepted.checked = false; renderRequests();
    } catch (error) { document.getElementById('prepayment-feedback').textContent = error.message; }
  });
  update(); renderRequests();
})();
