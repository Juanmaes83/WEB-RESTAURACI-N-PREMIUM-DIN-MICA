/* Cobros del restaurante con Stripe Connect (alta y estado). Apagado salvo COMMERCE_ENABLED=1: ver docs/CONNECT-COBROS.md */
module.exports = async (req, res) => (await import('../server/commerce-http.mjs')).connectRoute(req, res);
