/* M17 · Dormida (Lote D, 22/12/2026; corregido tras Muse). Interruptor apagado por defecto.
   Va el primero en <head>, sin defer. Tres llaves, y basta que falte una para que siga apagada:
     1 · ?reservas=ensayo en la dirección;
     2 · el sitio: en localhost (desarrollo y pruebas) basta la dirección; en cualquier otro sitio
         decide el servidor («reservas-ensayo-status»: RESERVAS_ENSAYO_TEST=1 y nunca en Producción);
     3 · mientras el servidor no confirma, la página está oculta y la interfaz no arranca.
   Producción no puede encenderla con la dirección: su servidor siempre dice que no. */
(function (root) {
  'use strict';
  const asked = (search) => new URLSearchParams(search || '').get('reservas') === 'ensayo';
  const local = (host) => /^(localhost|127\.0\.0\.1|\[::1\])$/.test(String(host || ''));
  const NIL = '00000000-0000-4000-8000-000000000000';
  /* el servidor tiene la última palabra fuera de localhost; cualquier duda → apagada */
  async function confirm(fetchImpl) {
    try {
      const r = await fetchImpl('/api/quotes', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ restaurantId: NIL, action: 'reservas-ensayo-status' }) });
      const d = await r.json().catch(() => ({}));
      return r.ok && d.ok === true && d.enabled === true;
    } catch { return false; }
  }
  async function decide({ search, host, fetchImpl }) {
    if (!asked(search)) return false;
    if (local(host)) return true;
    return confirm(fetchImpl);
  }
  if (typeof module === 'object' && module.exports) module.exports = { asked, local, decide };
  const doc = root.document;
  if (!doc || !root.location) return;
  const html = doc.documentElement;
  const style = doc.createElement('style');
  style.textContent = 'html:not([data-ensayo=on]) body>*{display:none!important}'
    + 'html[data-ensayo=off] body::before{content:"Página de ensayo. No disponible.";display:block;padding:2rem;font:16px/1.5 system-ui,sans-serif}';
  doc.head.append(style);
  html.dataset.ensayo = 'checking';
  decide({ search: root.location.search, host: root.location.hostname, fetchImpl: root.fetch.bind(root) }).then((on) => {
    html.dataset.ensayo = on ? 'on' : 'off';
    if (on) {
      /* encendida: los enlaces entre las dos páginas conservan el interruptor */
      const links = () => { for (const a of doc.querySelectorAll('a[href="reservas.html"],a[href="prepago.html"]')) a.setAttribute('href', a.getAttribute('href') + '?reservas=ensayo'); };
      if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', links); else links();
    }
    doc.dispatchEvent(new CustomEvent('reservas:ensayo', { detail: on }));
  });
})(typeof window === 'object' ? window : globalThis);
