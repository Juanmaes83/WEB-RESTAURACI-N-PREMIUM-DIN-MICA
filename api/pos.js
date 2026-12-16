/* TPV y reservas externas (ficha 56). Apagada salvo COMMERCE_ENABLED=1: ver docs/INTERFAZ-TPV-56.md */
module.exports = async (req, res) => (await import('../server/commerce-http.mjs')).pos(req, res);
