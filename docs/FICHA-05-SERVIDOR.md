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
| FS10 · Presupuesto | presupuestos, ocupación de franjas, canjes de cupón; confirmación → `order_quotes` | **PR en curso** | 10/10 memoria · 15/15 Postgres |
| FS12 · Cocina | consumir `order_outbox` | Pendiente | — |
| FS13 · Seguimiento | estado visible para el cliente | Pendiente | — |
| FS09 · Franjas reales | ocupación desde `quote_slot_bookings` | Parcial (FS10 ya reserva y lee aforo) | — |
| FS14–FS16 · Perfil, recompensas, resumen del dueño | — | Pendiente | — |
| FS17 · Formulario de contacto | envío | Pendiente | — |
| FS08 · Accesos del equipo | roles en servidor | Pendiente | — |

## Rutas HTTP (apagadas por defecto)

- `POST /api/quotes` — `{restaurantId, action:'create', …}` o `{restaurantId, action:'confirm', quoteId, accept}`. Vende solo la **versión publicada** del restaurante; sin publicación, 422 `not-published`.
- `POST /api/orders` — `{restaurantId, quoteId, lines, contact}` con cabecera `Idempotency-Key`. El importe sale del presupuesto confirmado.
- Variables (solo Preview): `COMMERCE_ENABLED=1`; para pedidos, además, `ORDERS_WEBHOOK_SECRET` y `ORDERS_PAYMENT_ACCOUNT` del proveedor de pago. En Production exigen `COMMERCE_ALLOW_PRODUCTION=1`.
- Pendiente: `POST /api/payments/events` (avisos del proveedor) con **Connect** (ficha 41).

## Límites conocidos

- Todas las sedes de un restaurante venden la misma carta publicada. Una carta distinta por sede necesita modelo propio.
- Las pizzas de la órbita no entran todavía en el presupuesto del servidor (dependen del motor visual).
- PGlite usa una sola conexión: la concurrencia real (última unidad, aviso doble, franja llena) se comprueba en el sandbox de Supabase al aplicar cada migración.

## Siguiente

1. FS10: fusionar y aplicar `20261216170000_quotes_fs10.sql` en el sandbox (requiere autorización).
2. **Connect** (cobro de pedidos en la cuenta de cada restaurante): alta del restaurante desde el Studio, cargos directos, `POST /api/payments/events`. Con eso el flujo presupuesto → pedido → cobro → cocina queda completo.
3. FS12 y FS13 (cocina y seguimiento) sobre `order_outbox`.

## Decisiones del propietario pendientes (al final del día)

- Pasar Vercel a Hobby antes del 23/12.
- Cambiar la clave de paso de Vercel y actualizar la URL del webhook en Stripe.
- Supabase: activar la protección de contraseñas filtradas; revisar si `restaurant_publish_preview` debe seguir abierta a usuarios con sesión (aviso del asesor, anterior a esta ficha).
- Volver a poner el repositorio en privado.

Decidido: **Managed Payments sí** para las cuotas del SaaS (16/12).
