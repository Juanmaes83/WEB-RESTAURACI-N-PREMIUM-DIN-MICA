/* Alta del pedido (FS11 · ficha 05). Apagado salvo COMMERCE_ENABLED=1: ver docs/FS11-PAGO-ORDEN.md */
module.exports = async (req, res) => (await import('../server/commerce-http.mjs')).orders(req, res);
