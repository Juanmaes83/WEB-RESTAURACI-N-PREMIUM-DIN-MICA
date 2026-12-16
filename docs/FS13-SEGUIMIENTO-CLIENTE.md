# FS13 · Seguimiento del cliente (contrato)

**Estado (16/12): servidor y pantalla del cliente hechos** (ver «En el servidor»). Antes: contrato y adaptador en memoria. La vista real (`GET /api/orders/{id}`) va en el servidor. Depende de FS12 y de la ficha 05 (Codex). La web no carga este módulo. No hay pantalla de seguimiento porque no hay pedidos reales.

## Qué fija (`commerce/tracking.mjs`)

- **Datos visibles:** referencia legible, hora, resumen histórico, importe y progreso por pasos. La recogida termina en «Recogido» y no muestra reparto.
- **Copia histórica.** El pedido conserva el nombre y el precio contratados aunque después cambie la carta.
- **El progreso no retrocede.** Eventos fuera de orden no deshacen un estado posterior: un «preparando» tardío no tapa un «entregado». «Cancelado» es final y un pedido entregado no se cancela.
- **Invitado:** token firmado (HMAC-SHA256) válido 2 horas, solo para ese pedido y revocable (época), comparado en tiempo constante. No lleva datos personales: solo referencia, caducidad y época. No debe escribirse en registros.
- **Autenticado:** se comprueba la propiedad en cada consulta. Un pedido ajeno, uno inexistente o un token no válido devuelven la misma respuesta (404): no se revela si el pedido existe.
- **Notificaciones externas:** solo con el canal disponible y consentimiento para ese canal.
- **Sin conexión:** `fetchWithFallback` muestra la última vista con su hora y permite reintentar.

## Pruebas

`node tests/fs13-tracking.mjs` → 7/7 (16/12).

## Pendiente (bloqueado)

- Servidor y eventos reales de FS12 (05).
- Canales reales (46, 47 y 50) y consentimiento de clientes (48).
- Pantalla de seguimiento, cuando exista el servidor.

## Reversión

Módulo puro que la web no importa. Basta con revertir el commit.

## En el servidor (16/12)

- Migración `20261216220000_tracking_fs13.sql`: `order_tracking` (época del enlace por pedido), `tracking_view(ref)` (sin contacto ni dirección) y `tracking_revoke(ref)`. Solo `service_role`.
- `server/tracking.mjs`: token de invitado HMAC de 2 h con referencia, caducidad y época; mismo 404 para pedido ajeno, inexistente, caducado, revocado o de otro restaurante. Estado: «Pendiente de pago», «Pago no completado», «Cancelado» o el paso de cocina (FS12), sin retroceder.
- `POST /api/orders` con `{restaurantId, action:'track', ref, token}`. Al crear un pedido, la respuesta incluye `trackingToken`, y Stripe vuelve a `seguimiento.html?r=<restaurante>&pedido=<ref>`.
- **Pantalla del cliente** `seguimiento.html` + `order-tracking.mjs`: referencia, estado, pasos, líneas y total. Se refresca cada 20 s y para en un estado final; sin conexión muestra la última vista con su hora y un botón «Reintentar». El token va en `#t=…`: no llega al servidor como dirección ni a los registros, y se guarda en la sesión del navegador.
- Variable nueva (solo Preview, la pone el propietario): `TRACKING_SECRET` (texto largo aleatorio). Sin ella, el seguimiento responde 503 y los pedidos se crean sin token.
- Pruebas: `tests/fs13-tracking-pg.mjs` (6/6, Postgres, pedido real de punta a punta) y `tests/order-tracking-ui.mjs` (4/4, Chrome).
- Pendiente: avisos por correo o SMS (canales 46, 47 y 50 y consentimiento 48). La pantalla de compra del cliente guardará `trackingToken` en `sessionStorage` (`rs-track:<ref>`) antes de ir a Stripe.
