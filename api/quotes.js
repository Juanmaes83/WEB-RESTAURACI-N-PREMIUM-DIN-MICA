/* Presupuesto (FS10 · ficha 05). Apagado salvo COMMERCE_ENABLED=1: ver docs/FS10-RESUMEN-PRESUPUESTO.md */
module.exports = async (req, res) => (await import('../server/commerce-http.mjs')).quotes(req, res);
