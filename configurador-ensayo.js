/* M13 · Dormida (22/12/2026; mismo interruptor de tres llaves que M17). Interruptor apagado por defecto.
   Va el primero en <head>, sin defer. Tres llaves, y basta que falte una para que siga apagada:
     1 · ?configurador=ensayo en la dirección, o ?configurador=1, la de los clientes (C4: esa pregunta al servidor siempre);
     2 · el sitio: en localhost (desarrollo y pruebas) basta la dirección; en cualquier otro sitio
         decide el servidor («configurador-status»: CONFIGURADOR_TEST=1; en Producción, solo el local que esté en la lista);
     3 · mientras el servidor no confirma, la página está oculta y la interfaz no arranca.
   La dirección no puede encenderla en Producción: sin local, o con uno que no esté en la lista, su servidor dice que no. */
(function (root) {
  'use strict';
  const limpia = (search) => new URLSearchParams(search || '').get('configurador') === '1';
  const asked = (search) => new URLSearchParams(search || '').get('configurador') === 'ensayo' || limpia(search);
  const local = (host) => /^(localhost|127\.0\.0\.1|\[::1\])$/.test(String(host || ''));
  const NIL = '00000000-0000-4000-8000-000000000000';
  const place = (search) => { const id = new URLSearchParams(search || '').get('restaurantSite') || ''; return /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id) ? id : NIL; };
  /* el servidor tiene la última palabra fuera de localhost; cualquier duda → apagada */
  async function confirm(fetchImpl, search) {
    try {
      const r = await fetchImpl('/api/quotes', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ restaurantId: place(search), action: 'configurador-status' }) });
      const d = await r.json().catch(() => ({}));
      return r.ok && d.ok === true && d.enabled === true;
    } catch { return false; }
  }
  async function decide({ search, host, fetchImpl }) {
    if (!asked(search)) return false;
    if (local(host) && !limpia(search)) return true;
    return confirm(fetchImpl, search);
  }
  if (typeof module === 'object' && module.exports) module.exports = { asked, local, limpia, decide };
  const doc = root.document;
  if (!doc || !root.location) return;
  const html = doc.documentElement;
  const style = doc.createElement('style');
  style.textContent = 'html:not([data-ensayo=on]) body>*{display:none!important}'
    + 'html[data-ensayo=off] body::before{content:"' + (limpia(root.location.search) ? 'Esta página no está disponible.' : 'Página de ensayo. No disponible.') + '";display:block;padding:2rem;font:16px/1.5 system-ui,sans-serif}';
  doc.head.append(style);
  html.dataset.ensayo = 'checking';
  decide({ search: root.location.search, host: root.location.hostname, fetchImpl: root.fetch.bind(root) }).then((on) => {
    html.dataset.ensayo = on ? 'on' : 'off';
    doc.dispatchEvent(new CustomEvent('configurador:ensayo', { detail: on }));
  });
})(typeof window === 'object' ? window : globalThis);
