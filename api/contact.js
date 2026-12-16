/* Formulario de contacto y buzón del restaurante (FS17). Apagada salvo COMMERCE_ENABLED=1: ver docs/FS17-CONTACTO-REPUTACION.md */
module.exports = async (req, res) => (await import('../server/commerce-http.mjs')).contact(req, res);
