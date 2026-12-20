/* Encendido por locales en Producción (M01 · R2, docs/M01-PRODUCCION.md).
   COMMERCE_ALLOW_PRODUCTION=1 ya no basta: el local debe estar además en COMMERCE_PRODUCTION_RESTAURANTS
   (UUID separados por comas; «*» = todos). Vacía o sin definir = ninguno. Así se enciende nadie → un local → pocos,
   y se apaga un local quitándolo de la lista. Preview y local: sin cambios (todos).
   Alcance: todo lo que pasa por prepare() de server/commerce-http.mjs (presupuesto, web publicada, pedidos,
   seguimiento, cocina, Connect, TPV con sesión, contacto). Los avisos FIRMADOS de Stripe y del TPV no pasan
   por aquí a propósito: un pago ya hecho se confirma aunque el local se retire de la lista. */
export function productionRestaurants(e=process.env){
  return String(e.COMMERCE_PRODUCTION_RESTAURANTS||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
}

export function restaurantAllowed(restaurantId,e=process.env){
  if(e.VERCEL_ENV!=='production')return true;
  const list=productionRestaurants(e);
  return list.includes('*')||list.includes(String(restaurantId||'').toLowerCase());
}
