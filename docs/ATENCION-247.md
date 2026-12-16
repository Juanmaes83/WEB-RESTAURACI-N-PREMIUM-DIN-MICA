# Atención 24/7 · WhatsApp e Instagram

Asistente de mensajes del restaurante. Vive en un proyecto aparte (fork de ZernFlow `Juanmaes83/zernflow`, Vercel `restaurant-atencion-247` + Supabase `restaurant-atencion-247`), así que no gasta funciones de esta web. Guía de despliegue: `docs/DESPLIEGUE-RESTAURANT-STUDIO.md` en el fork.

## Fases
| Fase | Estado |
|---|---|
| 1 · Fork, seguridad y despliegue de prueba | ✅ 16/12/2026 |
| 2 · Datos reales y asistente que solo responde con ellos | ✅ 16/12/2026 |
| 3 · Botón «Conectar WhatsApp e Instagram» en Studio y un espacio por restaurante | pendiente |
| 4 · Español, marca y botón «Apagar bot» | pendiente |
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
