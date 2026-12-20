# Ficha 05 · Servidor (seguimiento)

Hoja viva del bloque que desbloquea Food Studio FS08–FS17. Se actualiza en cada PR. Regla: cada contrato de `commerce/*.mjs` se cumple en el servidor con **sus mismas pruebas**, ahora contra Postgres real (PGlite en CI, el sandbox de Supabase al aplicar).

## Base disponible

| Pieza | Dónde | Estado |
|---|---|---|
| Supabase de pruebas | `rvkfzqdyjclfmnxwmuga` (eu-west-1, gratis) | En uso |
| Identidad y permisos | Supabase Auth + RLS por propietario | En `main` |
| Funciones de servidor | `api/*.js` en Vercel (CommonJS que importa `server/*.mjs`) | En `main` |
| Facturación del SaaS | Stripe Billing, `docs/STRIPE-FACTURACION-SAAS.md` | En `main` (#220), Preview |
| Pruebas con Postgres real | `tests/support/pg-sandbox.mjs` (PGlite 0.6.3, todas las migraciones en orden) | En `main` (#221) |

## Avance por ficha

| Ficha | Qué guarda el servidor | Estado | Pruebas |
|---|---|---|---|
| FS11 · Pago y alta de la orden | pedidos, intentos, avisos, stock, outbox de cocina, historial | **En `main` (#221) y aplicada en el sandbox** (16/12) | 10/10 memoria · 15/15 Postgres |
| FS10 · Presupuesto | presupuestos, ocupación de franjas, canjes de cupón; confirmación → `order_quotes` | **En `main` (#222) y aplicada en el sandbox** (16/12) | 10/10 memoria · 15/15 Postgres |
| Connect · Cobro de pedidos | cuenta conectada por restaurante, pago en su cuenta, avisos → FS11 | **En `main` (#223) y aplicada en el sandbox** (16/12) | 9/9 Stripe simulado + Postgres |
| FS08 + FS12 · Equipo y cocina | roles por sede (`staff_roles`), bandeja (`kitchen_orders`) desde `order_outbox`, eventos numerados (`kitchen_events`) | **En `main` (#224) y aplicada en el sandbox** (16/12). Pantallas de Bandeja y Equipo en Studio: en `main` (#225) | 11/11 + 9/9 memoria · 12/12 Postgres · 5/5 Chrome |
| FS13 · Seguimiento | enlace de invitado firmado, vista sin datos personales, `seguimiento.html` | **En `main` (#227) y aplicada en el sandbox** (16/12) | 7/7 memoria · 6/6 Postgres · 4/4 Chrome |
| FS09 · Franjas reales | ocupación desde `quote_slot_bookings` para el localizador (sin código postal) | **En `main` (#228)** (sin migración nueva) | 5/5 Postgres · e2e 14/14 |
| FS16 · Resumen del dueño | `owner_day` + libro del TPV, `action:'summary'` en `/api/pos`, «Resumen del día» en Studio | **En `main` (#230) y aplicada en el sandbox** (16/12) | 6/6 modelo · 5/5 Postgres · Chrome |
| FS14 · Perfil del cliente | `customers`, consentimientos, «Mi cuenta», Studio → Clientes | **En `main` (#239) y aplicada en el sandbox** (17/12) | 7/7 memoria · 8/8 Postgres · Chrome |
| FS15 · Club de puntos | `reward_moves`, reglas v1, saldo en «Mi cuenta» | **En `main` (#240) y aplicada en el sandbox** (canje en la compra: pendiente) | 6/6 memoria · 6/6 Postgres |
| Ficha 56 · TPV | avisos firmados (`pos_events`), enlace por restaurante (`pos_connections`), conciliación del cierre Z | **En `main` (#226) y aplicada en el sandbox** (16/12); TPV real pendiente de proveedor | 9/9 Postgres · Chrome |
| FS17 · Formulario de contacto | buzón del restaurante (`contact_messages`), límite por remitente, «Mensajes» en Studio | **En `main` (#228) y aplicada en el sandbox** (16/12) | 5/5 modelo · 6/6 Postgres · Chrome |

## Rutas HTTP (apagadas por defecto)

- `POST /api/quotes` — `{restaurantId, action:'create', …}` o `{restaurantId, action:'confirm', quoteId, accept}`. Vende solo la **versión publicada** del restaurante; sin publicación, 422 `not-published`.
- `POST /api/orders` — `{restaurantId, quoteId, lines, contact}` con cabecera `Idempotency-Key`. El importe sale del presupuesto confirmado.
- Variables (solo Preview): `COMMERCE_ENABLED=1`; para cobros, además, `STRIPE_SECRET_KEY` (de prueba), `PUBLIC_BASE_URL` y `STRIPE_CONNECT_WEBHOOK_SECRET`. En Production exigen `COMMERCE_ALLOW_PRODUCTION=1`.
- `POST /api/kitchen` — personal con sesión de Supabase: `{restaurantId, action:'list', locationId, q?, status?, mode?, date?}`, `{action:'transition', orderId, expectedVersion, to}` o `{action:'since', locationId, lastSeq}`; `{action:'locations'}` (sedes visibles) y `{action:'team', op:'list'|'add'|'remove', email?, locationId?, role?, userId?}` (solo el dueño). Permisos con `commerce/access.mjs`; cocina no ve contacto ni importe y no cancela; dos cambios a la vez → 409.
- `POST /api/orders` con `action:'track'`: seguimiento del cliente (FS13, `docs/FS13-SEGUIMIENTO-CLIENTE.md`).
- `POST /api/contact` — formulario de contacto y buzón del restaurante (FS17).
- `POST /api/pos` — avisos firmados del TPV y panel del dueño: ver `docs/INTERFAZ-TPV-56.md`.
- `POST /api/connect` (alta y estado, solo el dueño) y `POST /api/payments/events` (avisos de cuentas conectadas): ver `docs/CONNECT-COBROS.md`. `/api/orders` abre el pago en la cuenta del restaurante.

## Límites conocidos

- Todas las sedes de un restaurante venden la misma carta publicada. Una carta distinta por sede necesita modelo propio.
- Las pizzas de la órbita no entran todavía en el presupuesto del servidor (dependen del motor visual).
- Equipo: el dueño añade por email a quien **ya tenga cuenta** (no se envían correos de invitación). Sin TPV real (ficha 56: depende del proveedor del local).
- PGlite usa una sola conexión: la concurrencia real (última unidad, aviso doble, franja llena) se comprueba en el sandbox de Supabase al aplicar cada migración.

## Siguiente

1. Connect: prueba real del propietario (pasos en `docs/CONNECT-COBROS.md`).
2. Propietario: añadir `TRACKING_SECRET` en Preview (seguimiento).
3. FS16, FS14–FS15 (sin funciones nuevas: el proyecto tiene 12; el límite venía de Hobby y, ya en Pro, se mantiene la regla de reutilizar rutas). TPV real: cuando se elija el proveedor.

## Decisiones del propietario pendientes (al final del día)

- ~~Pasar Vercel a Hobby antes del 23/12.~~ **Decidido por Juan (20/12): seguimos en Vercel Pro**, porque Hobby no permite uso comercial. Queda ajustar el presupuesto y las alertas (`docs/M01-PRODUCCION.md`).
- Cambiar la clave de paso de Vercel y actualizar la URL del webhook en Stripe.
- Supabase: activar la protección de contraseñas filtradas; revisar si `restaurant_publish_preview` debe seguir abierta a usuarios con sesión (aviso del asesor, anterior a esta ficha).
- Volver a poner el repositorio en privado.

Decidido: **Managed Payments sí** para las cuotas del SaaS (16/12).

## Estado al cierre del 16/12 (para retomar)

- En `main` y aplicado en el sandbox: FS08+FS12 (#224), Studio Bandeja y Equipo (#225), TPV 56 (#226), FS13 (#227), FS09+FS17 (#228).
- **Funciones de Vercel: 12** (era el máximo de Hobby; en Pro, decidido el 20/12, se mantiene la regla de no crear funciones nuevas). FS16 irá como `action:'summary'` en `/api/pos`; FS14–FS15 deben reutilizar rutas.
- **Siguiente:** FS14 perfil y FS15 recompensas (sin funciones nuevas de Vercel).
- **Pendiente del propietario:** `TRACKING_SECRET` y `COMMERCE_ENABLED=1` en Preview; pasos reales de Connect (`docs/CONNECT-COBROS.md`); elegir proveedor de TPV; decidir proveedor de correo para avisos (FS13/FS17); decisiones «al final del día» (presupuesto de Vercel —el plan ya está decidido: Pro, 20/12—, rotar el bypass, protección de contraseñas filtradas en Supabase, repo privado, comisión por pedido).
- Lección: un `sed` dejó un paso de workflow con dos `run:` y el workflow no se ejecutó en #224 sin que nada fallara. Ahora se valida el YAML antes de subir.

## Decisiones del propietario (16/12, 17:23)

- **Aprobado Resend** para avisos por correo (seguimiento FS13 y mensajes FS17). Plan gratuito; la clave la crea y la pone el propietario en Vercel (`RESEND_API_KEY`, solo Preview). Se enviará solo con consentimiento del canal.
- **Aprobado Square (entorno de pruebas)** con un adaptador pequeño hacia el libro de la ficha 56. El propietario crea la app de sandbox en Square y pone la clave de firma de webhooks; Claude no ve claves.
- **Aprobadas las notificaciones del navegador** en el móvil (Web Push, gratis; en iPhone solo con la web añadida a la pantalla de inicio). Necesita claves VAPID en Vercel.
- SMS/WhatsApp: no por ahora (de pago por mensaje).

## Orden para la próxima sesión

1. Adaptador Square → `pos_events` (sandbox, firma de Square).
2. Avisos: Resend (correo) y Web Push, usando una sola función existente (límite de 12).
3. FS14 perfil y FS15 recompensas: necesitan cuentas de cliente (Supabase Auth con enlace por correo) y que el local decida plazos de conservación y reglas del club.

## Decisiones del propietario (16/12, 18:12)

- **Clientes (FS14):** inicio de sesión con enlace por correo, sin contraseña (Supabase Auth). Datos guardados mientras haya actividad; **anonimización a los 24 meses sin pedidos** (queda el pedido con importe y fecha, sin contacto). Promociones solo con consentimiento aparte y revocable. Pendiente de confirmar con asesoría antes del primer local.
- **Club (FS15), reglas básicas v1:** 1 punto por euro pagado (redondeo hacia abajo, sin envío); 100 puntos = 5 € de descuento; caducan a los 12 meses; máximo 200 puntos por pedido; las devoluciones restan los puntos de esa parte.
- **Comisión de plataforma por pedido:** 0 % durante las pruebas. Después, un porcentaje fijo tras estudiar competencia y márgenes.
- **Aviso de Supabase sobre `restaurant_publish_preview`:** se deja como está; Claude lo revisará con una prueba.
- **Al final del día (propietario):** 1) presupuesto de Vercel (plan decidido el 20/12: Pro), 2) rotar el bypass de Vercel, 3) protección de contraseñas filtradas en Supabase, 5) repositorio privado (se deja público de momento por el coste de GitHub Actions).
- Variables de Preview añadidas por el propietario: `RESEND_API_KEY`, `TRACKING_SECRET`, `COMMERCE_ENABLED`. App de Square `restaurant-studio` creada (sandbox); la suscripción de webhooks se hará con el adaptador.

## Fallos vistos por el propietario en Preview (16/12, 18:26) y corregidos

1. **Turnos (ficha 37):** los 3 avisos eran del **cierre de ayer**, no del de hoy, pero la pantalla no permitía completarlo y el aviso no se podía quitar. Ahora el aviso tiene «Completar el cierre de ayer» y «Volver a hoy»; las fechas salen como «ayer (15/12)»; «hoy» se calcula en la hora de España (antes en UTC: a las 00:30 contaba el día anterior); el ejemplo de evidencia depende de la tarea (antes siempre «cámara 2: 3 °C»). Prueba: `tests/operations-37-e2e.mjs` 10/10.
2. **Pedido (Class 32):** con «Publicar el pedido» marcado seguía diciendo «Sin publicar». El estado no se repintaba mientras el foco seguía en la casilla. Ahora se actualiza siempre. Prueba añadida en `tests/class32-order-e2e.mjs`.

## Productores más ágiles (16/12, tarde)

- **Foto en un paso:** arrastrar o elegir (también la cámara del móvil). Se reduce en el navegador a WebP de 640 px y se guarda en la ficha (menos de ~120 KB); botón «Quitar foto».
- **Formulario corto:** ubicación exacta, autorización e historia van plegadas en «Más datos».
- **Alta desde Google** (Places API New, Text Search): «Añadir desde Google» busca por nombre y pueblo y crea el productor con nombre, zona y dirección para revisar. Sin ficha en Google, alta manual. No se copian fotos de Google (licencia). Va como `action:'places'` en `/api/kitchen` (dueño, encargado o editor) para no pasar de 12 funciones. Variable del propietario: `GOOGLE_PLACES_API_KEY` (solo Preview); sin ella el Studio lo explica y sigue el alta manual.
- Pruebas: `tests/producers-32-e2e.mjs` 10/10 y `tests/places-google.mjs` 3/3.
- **Google Business Profile:** solicitud de acceso a la API en manos del propietario (pasos dados el 16/12). Cuando la aprueben: lectura de reseñas y publicación de respuestas aprobadas.

## Más reseñas: QR y página de opinión (16/12, tarde)

- Studio → Proyecto → **«Conseguir más reseñas»** (`studio-reviews.mjs`): busca la ficha de Google del restaurante (misma búsqueda de Places) o pega su Place ID; se guarda en `modules.reviews.googlePlaceId`. Genera un **QR descargable (PNG)** para mesas, tickets y bolsas (`vendor/qrcode-generator.js`, MIT).
- El QR abre **`opinion.html`**: a todos se les ofrece lo mismo —**«Dejar una reseña en Google»** o **«Escribir al restaurante en privado»** (llega al buzón «Mensajes» con consentimiento)—. Cumple las normas de Google: sin filtrar por valoración («review gating») y sin premios ni descuentos.
- Pruebas: `tests/studio-kitchen-ui.mjs` 11/11 (QR, enlace con la ficha y página de opinión).
- Siguiente en reseñas: petición por correo (Resend) tras pedido entregado **solo con consentimiento**, y lectura/respuesta automática cuando Google apruebe Business Profile.

## Avisos por correo con Resend (17/12)

- Migración `20261217090000_notifications.sql`: `order_notifications` (un aviso por pedido y tipo) y `notify_claim` / `notify_done`. Solo `service_role`.
- `server/notify.mjs`: **confirmación** al cobrarse el pedido (aviso de Stripe Connect) con enlace de seguimiento de 2 h; **petición de opinión** al marcar «Recogido» o «Entregado» en la bandeja, **solo si el cliente marcó `contact.reviewConsent`** (casilla aparte en la compra), con enlace a `opinion.html` (Google o privado, sin premios). Nunca bloquea el pedido; los fallos quedan anotados.
- Variables: `RESEND_API_KEY` (ya en Preview), `RESEND_FROM` opcional (hasta verificar un dominio en Resend, se usa `onboarding@resend.dev`, que solo entrega al correo de tu cuenta), `PUBLIC_BASE_URL` y `TRACKING_SECRET`.
- Prueba: `tests/notify-pg.mjs` 5/5.
- **Preview estable** para webhooks de prueba: rama `preview-estable` → https://restaurant-class20-review-git-c7ece1-juanma-espinosas-projects.vercel.app (se actualiza solo cuando hace falta probar).
- Pendiente: notificaciones del navegador (Web Push) y la pantalla de compra del cliente con las casillas de consentimiento.

## Notificaciones del navegador (Web Push, 17/12)

- `server/webpush.mjs` sin dependencias: firma VAPID (ES256) y cifrado aes128gcm (RFC 8291) con `node:crypto`; la prueba descifra el mensaje como lo haría el navegador.
- Migración `20261217100000_push_subscriptions.sql`: `order_push_subscriptions` (máx. 3 dispositivos por pedido) y `push_subscribe` / `push_targets` / `push_forget`. Se borran al terminar el pedido o si el servicio de push responde 404/410.
- `seguimiento.html`: botón **«Avisarme en este móvil»** (solo en conexión segura y con pedido en curso) + `sw.js` mínimo (solo notificaciones, sin caché). En iPhone hace falta añadir la página a la pantalla de inicio. El enlace de seguimiento se recuerda en este navegador para que el aviso reabra la página.
- Avisos: listo, en reparto, recogido, entregado, cancelado (al cambiar en la bandeja de cocina).
- Variables del propietario (solo Preview): `VAPID_PUBLIC_KEY` y `VAPID_PRIVATE_KEY` (entregadas en un archivo; no se escriben en el chat).
- Pruebas: `tests/webpush-pg.mjs` 4/4 y `tests/order-tracking-ui.mjs` 5/5.

- Nota 17/12: `humo` (modo recursos locales) falló una vez en CI en la PR #239 con «13 pestañas» del Studio; en local pasa 5/5 con 38 pestañas dos veces seguidas. Se considera inestable por tiempo de carga; vigilar.

## Pago online desde la bolsa (17/12)

- Nueva salida del pedido **«Pago online con tarjeta»** (Studio → Pedido → Salida). Solo funciona en la **carta publicada** (se conoce el restaurante) y con los cobros de Stripe Connect activos; si no, el botón lo explica.
- `online-checkout.mjs`: datos (nombre + correo o teléfono), casilla obligatoria de uso de datos para el pedido y casilla **opcional** de petición de opinión (`reviewConsent`) → presupuesto del **servidor** (FS10, precios de la carta publicada) → confirmar → pedido (FS11, `Idempotency-Key`) → pago en Stripe. Guarda el enlace de seguimiento (FS13) en el navegador.
- Las líneas de la bolsa se envían como platos (`item`) y menús (`combo`); los extras/variantes que la carta online no cobra no se envían y el total que se paga es el del servidor, enseñado antes.
- Prueba: `tests/online-checkout-ui.mjs` 3/3.
- Pendiente: elegir hora y reparto en el diálogo (hoy, recogida en la primera hora libre que asigna el servidor) y canjear puntos (FS15).
