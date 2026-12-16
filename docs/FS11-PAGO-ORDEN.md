# FS11 · Pago y alta de la orden (contrato)

**Estado: contrato, adaptador en memoria y servidor en Postgres (ficha 05). Sin dinero real.** El alta (`POST /api/orders`) y los avisos del proveedor (`POST /api/payments/events`) van en el servidor. Dependen de la ficha 05 (servidor, Codex) y de 41 (pagos, que a su vez depende de 21 y 22), 45, 56 y 60. El proveedor de prueba lo elige el local. La web no carga este módulo.

## Qué fija (`commerce/orders.mjs`)

- **Pago alojado.** El intento de pago lleva orden, importe y moneda. Aquí no aparece ningún dato de tarjeta.
- **Idempotency-Key.** Misma clave y mismo cuerpo devuelven la misma orden (doble pulsación). Misma clave con otro cuerpo da 409. Sin clave, 400. El cuerpo se compara en JSON canónico.
- **Avisos firmados.** HMAC-SHA256 de `t.cuerpo` con el cuerpo original, comparación en tiempo constante, ventana de ±5 min y cuenta del proveedor, todo comprobado antes de cambiar nada. El evento se identifica por cuenta e id: un aviso repetido devuelve 200 sin repetir el efecto.
- **La página de «éxito» no acredita el pago.** Solo consulta.
- **Estados separados.** Pago: pending → authorized → captured → partially_refunded | refunded, o failed. Preparación: none → pending, o conciliation.
- **Un solo evento de preparación (outbox)**, y solo con cobro confirmado, orden vigente y unidades disponibles. Un cobro sin plaza (caducada, cancelada o última unidad ya vendida) o con importe distinto va a conciliación, nunca a cocina.
- **Cancelar no es reembolsar.** La devolución llega por aviso. No se devuelve más de lo cobrado.
- **Evidencia.** Cada transición queda registrada con su hora.

## Pruebas

`node tests/fs11-orders.mjs` → 10/10 (16/12):

- idempotencia;
- vuelta del navegador;
- aviso válido y repetido;
- firma inválida, cuerpo alterado, aviso viejo y otra cuenta;
- pago rechazado;
- última unidad pedida a la vez por dos clientes;
- aviso tardío tras caducar o cancelar;
- importe y moneda distintos;
- devolución parcial y total;
- historial.

## Pendiente (bloqueado)

- Proveedor real, cuentas, claves y política de cancelación y reembolso: los decide el local (41).
- Persistencia transaccional y cola real (outbox) en el servidor (05). En memoria todo es secuencial.
- El secreto de firma vive solo en el servidor. Nunca en el navegador ni en Git.

## Reversión

Módulo puro que la web no importa. Basta con revertir el commit.

## Servidor (ficha 05, 16/12)

- `supabase/migrations/20261216160000_orders_fs11.sql`: tablas `orders`, `payment_attempts`, `payment_events`, `order_idempotency`, `order_item_stock`, `order_outbox`, `order_history` y `order_quotes` (el presupuesto confirmado que rellenará FS10). Toda la lógica de estados está en funciones SQL transaccionales: `orders_create`, `orders_apply_event`, `orders_returned`, `orders_cancel`, `orders_history`, `orders_outbox`.
- **Seguridad:** RLS activado sin políticas y ningún permiso para `anon` ni `authenticated`; las funciones solo las ejecuta `service_role` (el servidor).
- **Importe:** sale siempre de `order_quotes`, nunca del cuerpo de la petición. Un presupuesto de otro restaurante o inexistente da 422.
- **Concurrencia:** la última unidad se reserva con `FOR UPDATE` sobre las filas de stock (en orden estable, sin interbloqueos); el mismo aviso entregado dos veces a la vez choca con la clave única `(account, event_id)` y aplica el efecto una sola vez; la misma Idempotency-Key a la vez espera con un bloqueo consultivo.
- `server/orders.mjs`: verifica la firma del aviso en Node sobre el cuerpo original y llama a las funciones por la API REST de Supabase con la clave secreta del servidor (sin dependencias).
- `node tests/fs11-orders-pg.mjs` → 15/15: los 10 casos del contrato y 5 del servidor, contra Postgres real en memoria (PGlite 0.6.3) con todas las migraciones aplicadas en orden. PGlite usa una sola conexión: la concurrencia real se comprueba en el sandbox de Supabase al aplicar la migración.
- **Aplicada en el sandbox** `rvkfzqdyjclfmnxwmuga` (16/12) y verificada allí: 8 tablas con RLS, sin permisos para el navegador; flujo real (alta, repetición, última unidad, aviso duplicado) en una transacción deshecha al final.
- Ruta `POST /api/orders` (apagada por defecto) con FS10. Pendiente: `POST /api/payments/events` con el proveedor de pago (Connect, ficha 41).
