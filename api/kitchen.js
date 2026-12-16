/* Bandeja de cocina (FS08+FS12 · ficha 05). Apagada salvo COMMERCE_ENABLED=1: ver docs/FS12-BANDEJA-PEDIDOS.md */
module.exports = async (req, res) => (await import('../server/commerce-http.mjs')).kitchen(req, res);
