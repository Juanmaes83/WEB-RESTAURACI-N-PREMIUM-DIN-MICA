/* Qué base de Supabase usa el servidor (M01 · R1, docs/M01-PRODUCCION.md).
   · Producción: SOLO SUPABASE_URL y SUPABASE_PUBLISHABLE_KEY. Nunca el sandbox: si faltan, o si apuntan
     al sandbox, devuelve '' y cada ruta responde como «no configurado» (503/401), sin escribir en pruebas.
   · Preview y local: igual que antes (SUPABASE_URL o, si falta, el sandbox; clave del sandbox primero).
   middleware.js y server/site-host.mjs repiten la regla de la URL en línea (deben ser autocontenidos). */
const isProduction=e=>e.VERCEL_ENV==='production';

export function serverSupabaseUrl(e=process.env){
  if(isProduction(e)){
    const url=e.SUPABASE_URL||'';
    return url&&url!==e.RESTAURANT_SANDBOX_URL?url:'';
  }
  return e.SUPABASE_URL||e.RESTAURANT_SANDBOX_URL||'';
}

export function serverPublishableKey(e=process.env){
  if(isProduction(e)){
    const key=e.SUPABASE_PUBLISHABLE_KEY||'';
    return key&&key!==e.RESTAURANT_SANDBOX_PUBLISHABLE_KEY?key:'';
  }
  return e.RESTAURANT_SANDBOX_PUBLISHABLE_KEY||e.SUPABASE_PUBLISHABLE_KEY||'';
}
