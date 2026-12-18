(function (root) {
  'use strict';
  const DEFAULTS = Object.freeze({ marketplaceCovers: 600, commissionPerCover: 1.5, averageTicket: 32, noShows: 20, noShowReduction: 30, weeklyHours: 6, hourlyCost: 18, toolsCost: 90, saasFee: 120 });
  function number(value, fallback) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : (fallback || 0);
  }
  function calculate(input) {
    const value = Object.assign({}, DEFAULTS, input || {});
    const rawReduction = Number(value.noShowReduction);
    const reduction = Number.isFinite(rawReduction) ? Math.min(50, Math.max(20, rawReduction)) : DEFAULTS.noShowReduction;
    const commissions = number(value.marketplaceCovers, DEFAULTS.marketplaceCovers) * number(value.commissionPerCover, DEFAULTS.commissionPerCover);
    const noShows = number(value.noShows, DEFAULTS.noShows) * number(value.averageTicket, DEFAULTS.averageTicket) * reduction / 100;
    const time = number(value.weeklyHours, DEFAULTS.weeklyHours) * 4.33 * number(value.hourlyCost, DEFAULTS.hourlyCost);
    const tools = number(value.toolsCost, DEFAULTS.toolsCost) - number(value.saasFee, DEFAULTS.saasFee);
    const net = commissions + noShows + time + tools;
    return { commissions: commissions, noShows: noShows, time: time, tools: tools, net: net, reduction: reduction };
  }
  const api = Object.freeze({ DEFAULTS: DEFAULTS, calculate: calculate });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.RestaurantRoiCalculator = api;

  function init() {
    const form = document.getElementById('roi-form');
    if (!form) return;
    const money = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
    const values = function () {
      return Object.fromEntries(Array.from(new FormData(form).entries()).map(function (entry) { return [entry[0], Number(entry[1])]; }));
    };
    function update() {
      const result = calculate(values());
      ['commissions', 'noShows', 'time', 'tools', 'net'].forEach(function (key) {
        document.querySelectorAll('[data-result="' + key + '"]').forEach(function (output) {
          const amount = output.hasAttribute('data-year') ? result[key] * 12 : result[key];
          output.textContent = money.format(amount);
        });
      });
      document.getElementById('reduction-value').textContent = result.reduction + ' %';
      document.querySelectorAll('.calc-total').forEach(function (node) { node.dataset.negative = String(result.net < 0); });
    }
    form.addEventListener('input', update);
    form.addEventListener('reset', function () { requestAnimationFrame(update); });
    update();
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
