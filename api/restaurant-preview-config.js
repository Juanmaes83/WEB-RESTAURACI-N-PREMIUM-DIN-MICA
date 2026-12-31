/* Configuración PÚBLICA de Supabase para el navegador: Studio con sesión (restaurant-cloud-preview.js)
   y «Mi cuenta» del cliente (customer-account.mjs). Solo URL y clave publicable; nunca la secreta.
   · Preview: el sandbox (RESTAURANT_SANDBOX_*), igual que siempre.
   · Producción (M01 · R0, docs/M01-PRODUCCION.md): APAGADO salvo STUDIO_ALLOW_PRODUCTION=1, y entonces
     solo SUPABASE_URL + SUPABASE_PUBLISHABLE_KEY, la misma base que usa el servidor. Nunca el sandbox:
     si SUPABASE_URL apunta al sandbox, se niega.
   · Cualquier otro caso: 404, como hasta ahora. */
const SUPABASE_URL = /^https:\/\/[a-z0-9]+\.supabase\.co$/;
const PUBLISHABLE_KEY = /^sb_publishable_[A-Za-z0-9_-]+$/;

function publicConfig(env = {}) {
  let url, key;
  if (env.VERCEL_ENV === 'preview') {
    url = env.RESTAURANT_SANDBOX_URL;
    key = env.RESTAURANT_SANDBOX_PUBLISHABLE_KEY;
  } else if (env.VERCEL_ENV === 'production') {
    if (env.STUDIO_ALLOW_PRODUCTION !== '1') return { error: 'Studio no está habilitado en producción' };
    url = env.SUPABASE_URL;
    key = env.SUPABASE_PUBLISHABLE_KEY;
    if (url && url === env.RESTAURANT_SANDBOX_URL) return { error: 'Producción no puede usar el sandbox' };
  } else {
    return { error: 'Entorno sin Studio' };
  }
  if (!SUPABASE_URL.test(url || '') || !PUBLISHABLE_KEY.test(key || '')) {
    return { error: env.VERCEL_ENV === 'preview' ? 'Sandbox de Preview no configurado' : 'Base de datos de producción no configurada' };
  }
  /* C45 · «Quién ve qué»: algún local lo usa. Sin esto, el Studio no pregunta a la base por los locales del equipo */
  const equipo = env.VERCEL_ENV !== 'production' && env.EQUIPO_STUDIO_TEST === '1'
    || /[:,]\s*equipo-studio\s*(?=[,;]|$)/i.test(env.MODULES_BY_RESTAURANT || '');
  return equipo ? { url, key, equipo } : { url, key };
}

module.exports = (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const config = publicConfig(process.env);
  if (config.error) return res.status(404).json({ error: config.error });
  res.json(config);
};
module.exports.publicConfig = publicConfig;
