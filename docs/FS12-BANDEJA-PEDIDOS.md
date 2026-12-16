# FS12 · Bandeja de pedidos (contrato)

**Estado: contrato y adaptador en memoria.** El panel real por sede necesita el servidor y los permisos por fila: ficha 05 (Codex) y FS08. Recibe las órdenes del evento de preparación de FS11. Fichas 39, 45 y 56 (TPV). La web no carga este módulo. Un panel sin servidor enseñaría pedidos que no existen.

## Qué fija (`commerce/kitchen-board.mjs`)

- **Versión y transiciones** (`PATCH /api/staff/orders/{id}`). Si la versión cambió, 409: de dos personas que aceptan la misma orden, solo una lo consigue. Transiciones por modalidad: la recogida termina en «Recogido» y no pasa por reparto. Un salto no permitido da 422.
- **Permisos de FS08 en cada operación.** Cocina cambia estados de su sede, pero no cancela ni ve correo, teléfono, nombre, importe ni dirección completa: solo el código postal y las notas de cocina. Otra sede u otra organización: 403.
- **Menús desglosados para preparar**, sin multiplicar el importe.
- **Fecha comercial en la hora de la sede**, con corte a las 05:00: un pedido de las 00:30 cuenta en el día anterior. Aviso de retraso respecto a la hora prometida, en minutos.
- **Búsqueda sin tildes** por referencia o plato, y filtros por estado, modalidad y fecha.
- **Tiempo real.** Si se corta, se recupera desde el último evento confirmado y se informa de la hora de sincronización.
- **TPV.** Un fallo deja la venta en cola. Reintentar no crea una segunda venta (clave `sale:<orden>`). El mismo evento de FS11 no entra dos veces.

## Pruebas

`node tests/fs12-kitchen-board.mjs` → 9/9 (16/12).

## Pendiente (bloqueado)

- Servidor, permisos por fila y tiempo real (05, FS08).
- Integración con el TPV contratado (56). La ficha 69 (pantalla de cocina propia) sigue condicionada a 45 y la 70 queda fuera.
- La pantalla del panel llegará con el servidor.

## Reversión

Módulo puro que la web no importa. Basta con revertir el commit.

## En el servidor (16/12)

`server/kitchen.mjs` + `POST /api/kitchen` + migración `20261216190000_kitchen_fs12.sql`. Los pedidos cobrados pasan de `order_outbox` a `kitchen_orders` una sola vez; la transición es atómica por versión (409 a la segunda persona) y cada cambio queda en `kitchen_events` para recuperar el tiempo real con `since`. Prueba: `tests/fs12-kitchen-pg.mjs` (11/11). Ver `docs/FICHA-05-SERVIDOR.md`.

## Pantalla en Studio (16/12)

`studio-kitchen.mjs`, bajo Proyecto con `?cloud=1`. **Bandeja**: selector de sede, pestañas «En curso / Todos», tarjetas con platos, hora prometida y retraso en rojo, botones del siguiente estado (44 px). Se refresca cada 15 s y al volver a la pestaña; si otra persona cambió el pedido, avisa y recarga. Cocina no ve cliente ni importe. **Equipo** (solo el dueño): añadir por email con sede y rol, cambiar rol y quitar. Prueba: `tests/studio-kitchen-ui.mjs` (5/5 en Chrome).
