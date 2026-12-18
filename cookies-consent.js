/* CMP ligero: los scripts opcionales deben usar type="text/plain" y data-cookie-category. */
(function () {
  'use strict';
  const KEY = 'restaurant.cookie-consent.v1';
  let state = null;
  let root = null;
  let previousFocus = null;

  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (value && value.version === 1 && typeof value.analytics === 'boolean' && typeof value.marketing === 'boolean') return value;
    } catch (_) { /* Almacenamiento no disponible: consentimiento solo en memoria. */ }
    return null;
  }
  function allowed(category) {
    return category === 'necessary' || Boolean(state && state[category]);
  }
  function activate(category) {
    if (!allowed(category)) return;
    document.querySelectorAll('script[type="text/plain"][data-cookie-category="' + category + '"]:not([data-cookie-activated])').forEach(function (original) {
      const script = document.createElement('script');
      Array.from(original.attributes).forEach(function (attr) {
        if (!['type', 'data-cookie-category', 'data-cookie-activated'].includes(attr.name)) script.setAttribute(attr.name, attr.value);
      });
      script.textContent = original.textContent;
      original.dataset.cookieActivated = 'true';
      original.parentNode.replaceChild(script, original);
    });
  }
  function apply() {
    ['analytics', 'marketing'].forEach(activate);
    document.dispatchEvent(new CustomEvent('cookieconsentchange', { detail: Object.assign({}, state) }));
  }
  function save(analytics, marketing) {
    state = { version: 1, necessary: true, analytics: analytics, marketing: marketing, updatedAt: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* Conserva elección durante esta página. */ }
    apply();
    close();
  }
  function focusFirst() {
    const target = root && root.querySelector('button:not([disabled]),input:not([disabled]),a[href]');
    if (target) target.focus();
  }
  function render(preferences) {
    previousFocus = document.activeElement;
    if (root) root.remove();
    root = document.createElement('div');
    root.className = 'cc-root';
    root.innerHTML = '<section class="cc-panel" role="dialog" aria-modal="true" aria-labelledby="cc-title" aria-describedby="cc-copy">' +
      '<h2 id="cc-title">Preferencias de cookies</h2>' +
      '<p id="cc-copy">Usamos almacenamiento técnico para recordar tu elección. La analítica y el marketing están desactivados hasta que los aceptes. Consulta la <a href="cookies.html">política de cookies</a>.</p>' +
      '<div class="cc-first">' +
      '<div class="cc-actions"><button type="button" class="cc-button" data-cc="reject">Rechazar todo</button><button type="button" class="cc-button" data-cc="configure">Configurar</button><button type="button" class="cc-button" data-cc="accept">Aceptar todas</button></div></div>' +
      '<form class="cc-second" hidden><div class="cc-options">' +
      '<label class="cc-option"><span><strong>Técnicas necesarias</strong><small>Conservan tus preferencias y permiten funciones esenciales.</small></span><span class="cc-switch"><input type="checkbox" checked disabled aria-label="Técnicas necesarias, siempre activas"> ON</span></label>' +
      '<label class="cc-option"><span><strong>Analítica</strong><small>Medición de uso; solo scripts etiquetados como analytics.</small></span><span class="cc-switch"><input type="checkbox" name="analytics" aria-label="Permitir analítica"> OFF</span></label>' +
      '<label class="cc-option"><span><strong>Marketing</strong><small>Contenido promocional; solo scripts etiquetados como marketing.</small></span><span class="cc-switch"><input type="checkbox" name="marketing" aria-label="Permitir marketing"> OFF</span></label></div>' +
      '<div class="cc-actions cc-secondary"><button type="button" class="cc-button" data-cc="back">Volver</button><button type="submit" class="cc-button">Guardar preferencias</button></div></form></section>';
    document.body.appendChild(root);
    const first = root.querySelector('.cc-first');
    const second = root.querySelector('.cc-second');
    const analytics = root.querySelector('[name="analytics"]');
    const marketing = root.querySelector('[name="marketing"]');
    function showPreferences() {
      first.hidden = true;
      second.hidden = false;
      analytics.checked = Boolean(state && state.analytics);
      marketing.checked = Boolean(state && state.marketing);
      analytics.focus();
    }
    root.querySelector('[data-cc="reject"]').addEventListener('click', function () { save(false, false); });
    root.querySelector('[data-cc="accept"]').addEventListener('click', function () { save(true, true); });
    root.querySelector('[data-cc="configure"]').addEventListener('click', showPreferences);
    root.querySelector('[data-cc="back"]').addEventListener('click', function () { second.hidden = true; first.hidden = false; root.querySelector('[data-cc="configure"]').focus(); });
    second.addEventListener('submit', function (event) { event.preventDefault(); save(analytics.checked, marketing.checked); });
    root.addEventListener('keydown', function (event) {
      if (event.key !== 'Tab') return;
      const items = Array.from(root.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]')).filter(function (el) { return el.offsetParent !== null; });
      if (!items.length) return;
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (event.shiftKey && document.activeElement === firstItem) { event.preventDefault(); lastItem.focus(); }
      else if (!event.shiftKey && document.activeElement === lastItem) { event.preventDefault(); firstItem.focus(); }
    });
    if (preferences) showPreferences(); else focusFirst();
  }
  function close() {
    if (root) root.remove();
    root = null;
    if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
  }
  window.openCookieSettings = function () { render(true); };
  window.getCookieConsent = function () { return state ? Object.assign({}, state) : null; };
  state = read();
  if (state) apply();
  else render(false);
})();
