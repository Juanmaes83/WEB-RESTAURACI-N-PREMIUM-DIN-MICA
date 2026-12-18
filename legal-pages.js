(function () {
  'use strict';
  const config = window.RestaurantLegalConfig || {};
  document.querySelectorAll('[data-legal]').forEach(function (node) {
    const value = config[node.dataset.legal];
    if (value !== undefined) node.textContent = String(value);
  });
  document.querySelectorAll('[data-legal-year]').forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });
  document.querySelectorAll('[data-draft-notice]').forEach(function (node) {
    node.hidden = config.IS_DRAFT === false;
  });
})();
