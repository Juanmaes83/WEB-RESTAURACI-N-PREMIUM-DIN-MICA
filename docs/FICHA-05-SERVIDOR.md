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
| FS08 + FS12 · Equipo y cocina | roles por sede (`staff_roles`), bandeja (`kitchen_orders`) desde `order_outbox`, eventos numerados (`kitchen_events`) | **PR en curso** | 11/11 + 9/9 memoria · 11/11 Postgres |
| FS13 · Seguimiento | estado visible para el cliente | Pendiente | — |
| FS09 · Franjas reales | ocupación desde `quote_slot_bookings` | Parcial (FS10 ya reserva y lee aforo) | — |
| FS14–FS16 · Perfil, recompensas, resumen del dueño | — | Pendiente | — |
| FS17 · Formulario de contacto | envío | Pendiente | — |

## Rutas HTTP (apagadas por defecto)

- `POST /api/quotes` — `{restaurantId, action:'create', …}` o `{restaurantId, action:'confirm', quoteId, accept}`. Vende solo la **versión publicada** del restaurante; sin publicación, 422 `not-published`.
- `POST /api/orders` — `{restaurantId, quoteId, lines, contact}` con cabecera `Idempotency-Key`. El importe sale del presupuesto confirmado.
- Variables (solo Preview): `COMMERCE_ENABLED=1`; para cobros, además, `STRIPE_SECRET_KEY` (de prueba), `PUBLIC_BASE_URL` y `STRIPE_CONNECT_WEBHOOK_SECRET`. En Production exigen `COMMERCE_ALLOW_PRODUCTION=1`.
- `POST /api/kitchen` — personal con sesión de Supabase: `{restaurantId, action:'list', locationId, q?, status?, mode?, date?}`, `{action:'transition', orderId, expectedVersion, to}` o `{action:'since', locationId, lastSeq}`. Permisos con `commerce/access.mjs`; cocina no ve contacto ni importe y no cancela; dos cambios a la vez → 409.
- `POST /api/connect` (alta y estado, solo el dueño) y `POST /api/payments/events` (avisos de cuentas conectadas): ver `docs/CONNECT-COBROS.md`. `/api/orders` abre el pago en la cuenta del restaurante.

## Límites conocidos

- Todas las sedes de un restaurante venden la misma carta publicada. Una carta distinta por sede necesita modelo propio.
- Las pizzas de la órbita no entran todavía en el presupuesto del servidor (dependen del motor visual).
- El alta de personal (invitaciones) aún no tiene pantalla: los roles se insertan en `staff_roles`. Sin TPV (ficha 56).
- PGlite usa una sola conexión: la concurrencia real (última unidad, aviso doble, franja llena) se comprueba en el sandbox de Supabase al aplicar cada migración.

## Siguiente

1. Connect: prueba real del propietario (pasos en `docs/CONNECT-COBROS.md`).
2. FS13 (seguimiento del cliente) sobre `kitchen_events`.
3. FS09 franjas reales, FS14–FS16, FS17; pantalla de equipo y bandeja en Studio.

## Decisiones del propietario pendientes (al final del día)

- Pasar Vercel a Hobby antes del 23/12.
- Cambiar la clave de paso de Vercel y actualizar la URL del webhook en Stripe.
- Supabase: activar la protección de contraseñas filtradas; revisar si `restaurant_publish_preview` debe seguir abierta a usuarios con sesión (aviso del asesor, anterior a esta ficha).
- Volver a poner el repositorio en privado.

Decidido: **Managed Payments sí** para las cuotas del SaaS (16/12).
