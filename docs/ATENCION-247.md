# Atención 24/7 · WhatsApp e Instagram

Asistente de mensajes del restaurante. Vive en un proyecto aparte (fork de ZernFlow `Juanmaes83/zernflow`, Vercel `restaurant-atencion-247` + Supabase `restaurant-atencion-247`), así que no gasta funciones de esta web. Guía de despliegue: `docs/DESPLIEGUE-RESTAURANT-STUDIO.md` en el fork.

## Fases
| Fase | Estado |
|---|---|
| 1 · Fork, seguridad y despliegue de prueba | ✅ 16/12/2026 |
| 2 · Datos reales y asistente que solo responde con ellos | ✅ 16/12/2026 |
| 3 · Botón «Conectar WhatsApp e Instagram» en Studio y un espacio por restaurante | ✅ 16/12/2026 |
| 4 · Español, marca y botón «Apagar bot» | ✅ 16/12/2026 (pantallas del dueño; faltan por dentro el editor de flujos y las secciones avanzadas) |
| 5 · Piloto en un local | pendiente (número de WhatsApp y cuenta de Instagram de empresa) |

## Fase 2 · Datos reales
**Ruta (sin función nueva):** `POST /api/quotes {restaurantId, action:'facts'}`, en `server/facts.mjs`.
- **Origen:** solo la carta **publicada** (la misma que usa el presupuesto, vía `quotes_context`). Un borrador no sale nunca.
- **Devuelve:** nombre, datos de visita, sedes (dirección, horario por días en español, días cerrados, recogida y reparto), platos activos (nombre, descripción, precio y alérgenos en lista) y enlaces de carta, pedido, reserva y contacto.
- **Reglas para el asistente:** solo responde con estos datos; si algo no está, dice que no lo sabe y da el contacto. Ante una alergia grave, recomienda confirmar con el personal. No inventa ofertas ni toma pedidos o reservas en el chat. Las quejas pasan a una persona.
- **Lo que no sale:** dueño, códigos postales, tarifas de reparto, aforos ni cupones.
- **Sin carta publicada:** responde 404. El asistente calla; nunca usa datos de ejemplo.
- **Apagada en Producción**, como el resto del comercio (`COMMERCE_ENABLED`).
- **Pruebas:** `tests/facts-247-pg.mjs` (Postgres real, 5 comprobaciones), en el CI «servidor-pedidos».

**Asistente (en el fork):** `lib/restaurant-facts.ts` y el nodo de IA.
- Cada espacio guarda `restaurant_id` y `restaurant_web_url` (migración 00019).
- Si están puestos, la IA recibe las reglas y los datos reales, con temperatura de 0,3 como máximo. El tono del restaurante no puede quitar las reglas.
- Los datos se guardan 5 minutos en memoria.
- Si no se pueden leer, **no responde**.
- Para leer una web en Preview protegida, se pone `RESTAURANT_WEB_BYPASS` en el proyecto `restaurant-atencion-247`. Es secreto y lo pone el dueño.
- **Pruebas:** `lib/restaurant-facts.test.ts` (vitest, 6 comprobaciones).

## Fase 3 · Conectar desde Studio
- **Studio** (`studio-atencion.mjs`, en el panel del restaurante con sesión): el botón «Conectar WhatsApp e Instagram» abre en otra pestaña `restaurant-atencion-247.vercel.app/dashboard/conectar`. Por aquí no pasa ninguna clave.
- **Atención 24/7** (`/dashboard/conectar`, en el fork):
  - Si no hay sesión, pide entrar y vuelve solo a esa ruta (no redirige a otros sitios).
  - Después decide el espacio, siempre uno por restaurante: usa el suyo si ya existe; si no, enlaza el actual si está libre; si no, crea uno nuevo en el servidor. Nunca mezcla dos restaurantes.
  - Acaba en Canales con un aviso, para conectar WhatsApp o Instagram.
- **Webs admitidas:** solo `https`. Opcionalmente, la lista `RESTAURANT_WEB_ORIGINS` del proyecto `restaurant-atencion-247` (recomendada antes de Producción).
- **Pruebas:** `tests/atencion-247-ui.mjs` (Chrome) y, en el fork, `lib/restaurant-connect.test.ts`.

## Fase 4 · Español, marca y «Apagar bot»
- El interruptor «Apagar bot» está arriba del todo en Ajustes y se guarda al momento. Apagado: los mensajes llegan a la Bandeja, pero no responde nadie automáticamente.
- Marca «Atención 24/7 · Restaurant Studio», sin portada pública y fuera de los buscadores.
- En español: entrar y registrarse (también los errores), menú, Ajustes, Equipo, Canales, Bandeja y lista de flujos. Fechas en formato español.
- **Pendiente:** traducir por dentro el editor de flujos, Difusiones, Secuencias, Estadísticas, Captación y Plantillas.

## Enlace firmado de prueba · 16/12/2026

El botón pide a /api/kitchen la acción atencion-link con la sesión vigente. Solo se firma para el dueño del restaurante. La web debe tener RESTAURANT_CONNECT_ORIGIN con el origen HTTPS exacto y sin barra final. El dueño configura RESTAURANT_CONNECT_SECRET en ambos servidores con el mismo valor aleatorio de al menos 32 caracteres. En Atención debe incluir el origen en RESTAURANT_WEB_ORIGINS. Mantener el comercio apagado en producción.

HMAC-SHA256 cubre la versión del protocolo, el restaurante, el origen, el nombre y la caducidad. La firma permite completar el acceso durante cinco minutos. No es de un solo uso. No compartir la URL completa ni registrarla en informes. Si caduca durante el inicio de sesión, volver a Studio y pulsar de nuevo. Sin configuración se rechaza la conexión.

Pruebas con datos ficticios. En la web ejecutar node tests/atencion-247-link.mjs y node tests/atencion-247-ui.mjs. En el fork ejecutar npx vitest run, npx tsc --noEmit y npx eslint. Se comprobaron los dos módulos juntos en Node, el rechazo por permisos, el reintento y la pestaña sin acceso a la inicial en Chromium. 110 pruebas del fork pasaron, sin errores de tipos ni de lint. Quedan 45 avisos de lint.

Juanma debe revisar el acceso con dos restaurantes de prueba cuando ambos servidores estén configurados. Verificar que cambiar de cuenta no enlaza espacios ajenos y que el enlace caducado no cambia datos. No conectar canales reales. Siguiente paso, revisar las pantallas pendientes en español.

## Actualización del 17/12

La configuración y aceptación vigentes están en [Integración de firma y cola](ATENCION-SYNC-ENSAYO.md). Studio requiere ATTENTION_APP_ORIGIN para el destino de prueba.

## Dormida en Producción (Lote A, 22/12/2026)

- **Interruptor apagado por defecto:** el panel de Atención 24/7 de Studio solo se pinta si `/api/kitchen` (`atencion-status`, solo el dueño) dice `enabled:true`. Eso exige `ATTENTION_APP_ORIGIN` válido y nunca ocurre en Producción (`VERCEL_ENV=production`). Sin respuesta clara, no se pinta nada.
- **Cambio visible frente a `main`:** hoy `main` enseña en Studio un enlace a Atención 24/7. Con esta PR, en Producción ese panel desaparece, coherente con no prometer Atención 24/7 hasta que funcione en producción verificada.
- **Sin migración en el camino de fusión:** la proyección de Atención pasa de `supabase/migrations/20261217200000_attention_sync.sql` a `supabase/candidates/attention_sync.sql`. Solo la carga su prueba (`tests/attention-sync.mjs`). Aplicarla en cualquier base es decisión de Juan.
- **Servidor:** `attention-sync` y la búsqueda ampliada de clientes siguen exigiendo `ATTENTION_SYNC_TEST=1` fuera de Producción.

## M12 · «Probar respuestas» (26/12/2026, dormido)

Motor de respuestas solo con la carta y la web publicadas, y panel de prueba en el Studio. Sin IA generativa, sin red y sin ningún canal conectado. Alérgenos, quejas, pagos y reservas concretas siempre se derivan a una persona. Dormido salvo `ATENCION_RESPUESTAS_TEST=1`, nunca en Producción. Detalle en [M12 · Probar respuestas](M12-RESPUESTAS-PUBLICADAS.md).
