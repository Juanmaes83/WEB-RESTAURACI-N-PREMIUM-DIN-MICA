/* Avisos de Stripe de las cuentas conectadas (pedidos). Apagado salvo COMMERCE_ENABLED=1: ver docs/CONNECT-COBROS.md */
module.exports = async (req, res) => (await import('../../server/commerce-http.mjs')).paymentEvents(req, res);
