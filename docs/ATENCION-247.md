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
- **Studio** (`studio-atencion.mjs`, en el panel del restaurante con sesión): el botón «Conectar WhatsApp e Instagram» abre en otra pestaña `restaurant-atencion-247.vercel.app/dashboard/conectar?restaurant=<id>&web=<esta web>&name=<marca>`. Por aquí no pasa ninguna clave.
- **Atención 24/7** (`/dashboard/conectar`, en el fork):
  - Si no hay sesión, pide entrar y vuelve solo a esa ruta (no redirige a otros sitios).
  - Después decide el espacio, siempre uno por restaurante: usa el suyo si ya existe; si no, enlaza el actual si está libre; si no, crea uno nuevo en el servidor. Nunca mezcla dos restaurantes.
  - Acaba en Canales con un aviso, para conectar WhatsApp o Instagram.
- **Webs admitidas:** solo `https`. Opcionalmente, la lista `RESTAURANT_WEB_ORIGINS` del proyecto `restaurant-atencion-247` (recomendada antes de Producción).
- **Pruebas:** `tests/atencion-247-ui.mjs` (Chrome) y, en el fork, `lib/restaurant-connect.test.ts`.
- **Cuidado:** cualquiera con cuenta en Atención 24/7 podría enlazar un id de restaurante ajeno, pero solo vería datos que ya son públicos. Para Producción conviene un enlace firmado desde Studio (pendiente).

## Fase 4 · Español, marca y «Apagar bot»
- El interruptor «Apagar bot» está arriba del todo en Ajustes y se guarda al momento. Apagado: los mensajes llegan a la Bandeja, pero no responde nadie automáticamente.
- Marca «Atención 24/7 · Restaurant Studio», sin portada pública y fuera de los buscadores.
- En español: entrar y registrarse (también los errores), menú, Ajustes, Equipo, Canales, Bandeja y lista de flujos. Fechas en formato español.
- **Pendiente:** traducir por dentro el editor de flujos, Difusiones, Secuencias, Estadísticas, Captación y Plantillas.
