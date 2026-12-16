// Ejecutar periódicamente desde un monitor externo con sus propios secretos.
import { pathToFileURL } from 'node:url';

export async function inspectPreview(url, expected, notify, request = fetch) {
  let reason = 'sin respuesta';
  try {
    const response = await request(url, {redirect:'error', cache:'no-store', signal:AbortSignal.timeout(8000)});
    reason = 'HTTP ' + response.status;
    if (response.status === 200) {
      reason = 'contenido inesperado';
      if ((await response.text()).includes(expected)) return true;
    }
  } catch { /* No registrar URLs ni cabeceras. */ }
  await notify('Restauración · Preview · ' + reason);
  return false;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { PREVIEW_URL, EXPECTED_MARKER, ALERT_WEBHOOK } = process.env;
  try {
    const target = new URL(PREVIEW_URL);
    if (!/^restaurant-class20-review-[a-z0-9-]+-juanma-espinosas-projects\.vercel\.app$/.test(target.hostname)
        || target.protocol !== 'https:' || !EXPECTED_MARKER?.trim()
        || new URL(ALERT_WEBHOOK).protocol !== 'https:') throw new Error();
    const ok = await inspectPreview(target, EXPECTED_MARKER, async text => {
      const result = await fetch(ALERT_WEBHOOK, {
        method:'POST', redirect:'error', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({text}), signal:AbortSignal.timeout(8000)
      });
      if (!result.ok) throw new Error();
    });
    if (!ok) process.exitCode = 1;
  } catch {
    console.error('Revisar configuración o entrega de la alerta');
    process.exitCode = 2;
  }
}
