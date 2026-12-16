/* Facturación del SaaS (Stripe). Apagada salvo BILLING_ENABLED=1 y almacenamiento duradero: ver docs/STRIPE-FACTURACION-SAAS.md */
module.exports = async (req, res) => (await import('../../server/billing-http.mjs')).checkout(req, res);
