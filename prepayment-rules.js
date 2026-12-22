/* C06 · Prepago opcional con reglas del local (en rama, sin fusionar). SIMULACIÓN: sin proveedor de pagos, sin tarjeta,
   sin cobro. Decide CUÁNDO una reserva pediría señal, escribe la política en lenguaje claro antes de pagar y resuelve
   sola qué pasaría con la señal (devolver, quedársela o descontarla) según la política aceptada. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RestaurantPrepaymentRules = api;
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';
  const RULES_KEY = 'restaurant.prepayment-rules.v1';
  const SETTLE_KEY = 'restaurant.prepayment-settlements.v1';
  /* apagado por defecto: la reserva normal no pide dinero */
  const DEFAULT_RULES = Object.freeze({ groupsFrom: null, peakFrom: null, peakTo: null, dates: Object.freeze([]), all: false });
  const time = (v) => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v || '')) ? String(v) : null;
  const date = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : null;
  const minutes = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

  function normalizeRules(input) {
    const r = input && typeof input === 'object' ? input : {};
    const g = r.groupsFrom == null || r.groupsFrom === '' ? null : Number(r.groupsFrom);
    if (g != null && (!Number.isInteger(g) || g < 2 || g > 40)) throw new Error('Grupos: desde 2 hasta 40 personas');
    const from = r.peakFrom ? time(r.peakFrom) : null, to = r.peakTo ? time(r.peakTo) : null;
    if ((r.peakFrom || r.peakTo) && !(from && to)) throw new Error('Hora punta: indica inicio y fin (HH:MM)');
    const dates = Array.from(new Set((Array.isArray(r.dates) ? r.dates : String(r.dates || '').split(/[\s,;]+/)).filter(Boolean)));
    if (dates.some((d) => !date(d))) throw new Error('Fechas señaladas: formato AAAA-MM-DD');
    if (dates.length > 60) throw new Error('Fechas señaladas: como mucho 60');
    return Object.freeze({ groupsFrom: g, peakFrom: from, peakTo: to, dates: Object.freeze(dates.sort()), all: r.all === true });
  }
  const isOff = (r) => !r.all && r.groupsFrom == null && !r.peakFrom && !r.dates.length;

  /* el panel lo desaconseja en voz alta, no lo facilita en silencio */
  function warnings(rules) {
    const r = normalizeRules(rules), out = [];
    if (r.all) out.push('Pedir señal en TODAS las reservas es la forma rápida de perder reservas. Úsalo solo en los casos que de verdad te cuestan mesas.');
    if (r.groupsFrom != null && r.groupsFrom <= 2) out.push('Desde 2 personas es casi todo: piensa en grupos de 6 o más.');
    if (r.peakFrom && r.peakTo && ((minutes(r.peakTo) - minutes(r.peakFrom) + 1440) % 1440) > 360) out.push('Una «hora punta» de más de 6 horas es casi todo el servicio.');
    return out;
  }

  function requiresDeposit(rules, reservation) {
    const r = normalizeRules(rules), v = reservation || {}, reasons = [];
    const party = Number(v.party), t = time(v.time), d = date(v.date);
    if (!Number.isInteger(party) || party < 1 || !t || !d) throw new Error('Reserva incompleta: fecha, hora y personas');
    if (r.all) reasons.push('el local pide señal en todas las reservas');
    if (r.groupsFrom != null && party >= r.groupsFrom) reasons.push(`grupo de ${party} (desde ${r.groupsFrom} personas)`);
    if (r.peakFrom && r.peakTo) {
      const x = minutes(t), a = minutes(r.peakFrom), b = minutes(r.peakTo);
      if (a <= b ? x >= a && x < b : x >= a || x < b) reasons.push(`hora punta (${r.peakFrom}–${r.peakTo})`);
    }
    if (r.dates.includes(d)) reasons.push('fecha señalada');
    return Object.freeze({ required: reasons.length > 0, reasons: Object.freeze(reasons) });
  }

  const euros = (c) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(c / 100);
  /* la política en una pantalla: importe, hasta cuándo se cancela gratis y qué pasa si no se aparece */
  function policyText({ amountCents, cancellationHours, reasons }) {
    const h = Number(cancellationHours);
    if (!Number.isInteger(amountCents) || amountCents <= 0) throw new Error('Importe de la señal no válido');
    if (!Number.isInteger(h) || h < 0 || h > 720) throw new Error('Antelación: horas entre 0 y 720');
    return Object.freeze([
      `Esta reserva pide una señal de ${euros(amountCents)}${reasons && reasons.length ? ' porque es ' + reasons.join(', ') : ''}.`,
      h ? `Si cancelas hasta ${h} ${h === 1 ? 'hora' : 'horas'} antes, te la devolvemos entera, sin llamar a nadie.` : 'Puedes cancelar hasta la hora de la reserva y te la devolvemos entera.',
      'Si cancelas más tarde o no vienes, el local se queda la señal.',
      'Si vienes, se descuenta de tu cuenta.',
      'Food Studio no cobra comisión sobre la señal. Si el medio de pago tiene un coste, se dice aparte antes de activarla.'
    ]);
  }

  /* qué pasaría con la señal, sin nadie en medio: siempre según la política aceptada */
  function settle(request, event) {
    const q = request || {}, e = event || {};
    const at = Date.parse(e.at), slot = Date.parse(q.reservationAt);
    if (!Number.isInteger(q.amountCents) || q.amountCents <= 0) throw new Error('Señal sin importe');
    if (Number.isNaN(slot)) throw new Error('Falta la hora de la reserva');
    if (e.type === 'completed') return Object.freeze({ outcome: 'deduct', amountCents: q.amountCents, text: `Vino: ${euros(q.amountCents)} descontados de su cuenta.` });
    if (e.type === 'no-show') return Object.freeze({ outcome: 'retain', amountCents: q.amountCents, text: `No vino: el local se queda ${euros(q.amountCents)}, según la política aceptada.` });
    if (e.type !== 'cancel' || Number.isNaN(at)) throw new Error('Evento no válido');
    const deadline = slot - Number(q.cancellationHours) * 3600000;
    return at <= deadline
      ? Object.freeze({ outcome: 'refund', amountCents: q.amountCents, text: `Canceló a tiempo: devolución automática de ${euros(q.amountCents)}.` })
      : Object.freeze({ outcome: 'retain', amountCents: q.amountCents, text: `Canceló fuera de plazo: el local se queda ${euros(q.amountCents)}, según la política aceptada.` });
  }

  /* registro de cada movimiento simulado; un evento por solicitud (reintentar no duplica) */
  function readSettlements(storage) { try { const r = JSON.parse(storage.getItem(SETTLE_KEY) || '[]'); return Array.isArray(r) ? r : []; } catch (_) { return []; } }
  function recordSettlement(storage, requestId, event, result) {
    const rows = readSettlements(storage);
    const existing = rows.find((r) => r.requestId === requestId);
    if (existing) return { row: existing, duplicate: true };
    const row = { requestId, type: event.type, at: event.at, outcome: result.outcome, amountCents: result.amountCents, simulated: true };
    rows.push(row); storage.setItem(SETTLE_KEY, JSON.stringify(rows));
    return { row, duplicate: false };
  }
  /* lo que se enseña: huecos cubiertos y reservas que se completaron, no cobros */
  function summary(rows) {
    return (rows || []).reduce((s, r) => {
      if (r.outcome === 'deduct') s.completed += 1;
      if (r.outcome === 'retain' && r.type === 'no-show') s.noShowsCovered += 1;
      if (r.outcome === 'retain' && r.type === 'cancel') s.lateCancels += 1;
      if (r.outcome === 'refund') s.refunds += 1;
      return s;
    }, { completed: 0, noShowsCovered: 0, lateCancels: 0, refunds: 0 });
  }
  function readRules(storage) { try { return normalizeRules(JSON.parse(storage.getItem(RULES_KEY) || 'null') || DEFAULT_RULES); } catch (_) { return DEFAULT_RULES; } }
  function saveRules(storage, rules) { const r = normalizeRules(rules); storage.setItem(RULES_KEY, JSON.stringify(r)); return r; }
  return Object.freeze({ RULES_KEY, SETTLE_KEY, DEFAULT_RULES, normalizeRules, isOff, warnings, requiresDeposit, policyText, settle, readSettlements, recordSettlement, summary, readRules, saveRules });
});

/* La interfaz de reglas se inicializa únicamente en prepago.html. */
(function main() {
  'use strict';
  if (typeof document === 'undefined') return;
  /* dormida salvo confirmación (reservas-ensayo.js): espera a que se decida y arranca solo si está encendida */
  if (document.documentElement.dataset.ensayo !== 'on') {
    if (document.documentElement.dataset.ensayo === 'checking') document.addEventListener('reservas:ensayo', (e) => { if (e.detail === true) main(); }, { once: true });
    return;
  }
  const form = document.getElementById('rules-form');
  if (!form) return;
  const R = window.RestaurantPrepaymentRules, P = window.RestaurantPrepayment;
  const $ = (id) => document.getElementById(id);
  const fill = (rules) => {
    form.elements.groupsOn.checked = rules.groupsFrom != null; form.elements.groupsFrom.value = rules.groupsFrom ?? 8;
    form.elements.peakOn.checked = !!rules.peakFrom; form.elements.peakFrom.value = rules.peakFrom || '21:00'; form.elements.peakTo.value = rules.peakTo || '22:30';
    form.elements.datesOn.checked = rules.dates.length > 0; form.elements.dates.value = rules.dates.join(', ');
    form.elements.all.checked = rules.all;
  };
  const current = () => ({ groupsFrom: form.elements.groupsOn.checked ? form.elements.groupsFrom.value : null,
    peakFrom: form.elements.peakOn.checked ? form.elements.peakFrom.value : null, peakTo: form.elements.peakOn.checked ? form.elements.peakTo.value : null,
    dates: form.elements.datesOn.checked ? form.elements.dates.value : [], all: form.elements.all.checked });
  function showState() {
    try {
      const rules = R.normalizeRules(current());
      $('rules-state').textContent = R.isOff(rules) ? 'Apagado: ninguna reserva pide señal.' : 'Encendido solo en los casos marcados.';
      $('rules-warnings').replaceChildren(...R.warnings(rules).map((w) => { const li = document.createElement('li'); li.textContent = w; return li; }));
      return rules;
    } catch (error) { $('rules-state').textContent = error.message; return null; }
  }
  form.addEventListener('input', showState);
  form.addEventListener('submit', (event) => { event.preventDefault(); const rules = showState(); if (!rules) return; R.saveRules(localStorage, rules); $('rules-feedback').textContent = 'Reglas guardadas en este navegador.'; });
  const check = document.getElementById('rules-check');
  check.addEventListener('submit', (event) => {
    event.preventDefault();
    try {
      const rules = R.normalizeRules(current()), data = Object.fromEntries(new FormData(check).entries());
      const need = R.requiresDeposit(rules, { date: data.date, time: data.time, party: Number(data.party) });
      const out = $('rules-check-result'); out.replaceChildren();
      if (!need.required) { out.textContent = 'Esta reserva no pide señal.'; return; }
      const amount = P.amountCents({ mode: 'per-person', amount: Number(data.amount), party: Number(data.party) });
      R.policyText({ amountCents: amount, cancellationHours: Number(data.hours), reasons: need.reasons }).forEach((line) => { const p = document.createElement('p'); p.textContent = line; out.append(p); });
      out.dataset.amount = String(amount);
      /* qué pasaría con esta señal, resuelto sin nadie en medio */
      const slot = new Date(`${data.date}T${data.time}:00`).toISOString(), id = `SIM-${Date.now().toString(36).toUpperCase()}`;
      const req = { amountCents: amount, cancellationHours: Number(data.hours), reservationAt: slot };
      const hour = 3600000, t = Date.parse(slot);
      const cases = [['Cancela a tiempo', { type: 'cancel', at: new Date(t - (Number(data.hours) + 1) * hour).toISOString() }],
        ['Cancela tarde', { type: 'cancel', at: new Date(t - hour / 2).toISOString() }], ['No viene', { type: 'no-show', at: slot }], ['Viene', { type: 'completed', at: slot }]];
      const box = document.createElement('div'); box.className = 'ops-actions'; box.setAttribute('data-settle', '');
      cases.forEach(([label, ev]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'rb-reset'; b.textContent = label;
        b.onclick = () => { const res = R.settle(req, ev), rec = R.recordSettlement(localStorage, id, ev, res);
          $('settle-feedback').textContent = rec.duplicate ? 'Esta señal ya se resolvió: no se repite el movimiento.' : res.text + ' (simulación, sin dinero real)'; renderSummary(); };
        box.append(b); });
      out.append(box);
    } catch (error) { $('rules-check-result').textContent = error.message; }
  });
  function renderSummary() {
    const s = R.summary(R.readSettlements(localStorage));
    $('settle-summary').textContent = `Simulación en este navegador · reservas con señal completadas: ${s.completed} · ausencias cubiertas por la señal: ${s.noShowsCovered} · cancelaciones tardías: ${s.lateCancels} · devoluciones automáticas: ${s.refunds}.`;
  }
  fill(R.readRules(localStorage)); showState(); renderSummary();
})();
