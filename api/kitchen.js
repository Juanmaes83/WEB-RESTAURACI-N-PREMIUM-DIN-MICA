/* Bandeja de cocina (FS08+FS12 · ficha 05). Apagada salvo COMMERCE_ENABLED=1: ver docs/FS12-BANDEJA-PEDIDOS.md.
   Herramientas comerciales de Studio (?herramientas=1): misma función, puerta propia con sesión (server/sales-tools.mjs). */
module.exports = async (req, res) => /[?&]herramientas=1(?:&|$)/.test(req.url || '')
  ? (await import('../server/sales-tools.mjs')).salesTools(req, res)
  : (await import('../server/commerce-http.mjs')).kitchen(req, res);
