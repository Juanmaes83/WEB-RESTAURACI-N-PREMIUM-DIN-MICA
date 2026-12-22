/* M17 · Dormida (Lote D, 22/12/2026): sin ?reservas=ensayo la página no se enseña ni se usa.
   Interruptor apagado por defecto. Va el primero en <head>, sin defer. */
(function (root) {
  'use strict';
  const awake = (search) => new URLSearchParams(search || '').get('reservas') === 'ensayo';
  if (typeof module === 'object' && module.exports) module.exports = { awake };
  const doc = root.document;
  if (!doc || !root.location) return;
  if (!awake(root.location.search)) {
    doc.documentElement.dataset.ensayo = 'off';
    const style = doc.createElement('style');
    style.textContent = 'html[data-ensayo=off] body>*{display:none!important}'
      + 'html[data-ensayo=off] body::before{content:"Página de ensayo. No disponible.";display:block;padding:2rem;font:16px/1.5 system-ui,sans-serif}';
    doc.head.append(style);
    return;
  }
  /* encendida: los enlaces entre las dos páginas conservan el interruptor */
  doc.addEventListener('DOMContentLoaded', () => {
    for (const a of doc.querySelectorAll('a[href="reservas.html"],a[href="prepago.html"]')) a.setAttribute('href', a.getAttribute('href') + '?reservas=ensayo');
  });
})(typeof window === 'object' ? window : globalThis);
