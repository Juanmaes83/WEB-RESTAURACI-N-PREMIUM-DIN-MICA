# Ficha 56 · Interfaz con TPV y reservas externas

**Ola 4 · Impacto alto · Esfuerzo 3 de 5 · Integraciones · Tras 02, 04**

> **Estado (16/12):** servidor y pantalla en Studio hechos y probados con **datos ficticios**; falta enlazar un **TPV real**. Conectar un TPV real requiere elegir el proveedor que ya usa el local, un servidor proxy del local y autorización para tocar Supabase y Vercel.

## Identificadores

| Id | Qué es | Ejemplo |
|---|---|---|
| `restaurantId` | Local en el Project State | `lumina` |
| `productId` | Plato o bebida de la carta | `dish-01`, `bodega:alb:copa` (el mismo id que el Pedido, ficha 06) |
| `source` | Origen del aviso | `tpv:proveedor`, `reservas:proveedor` |
| `eventId` | Id del TPV. `(source, eventId)` es la **clave de idempotencia** | `V1` |
| `businessDate` | Día de negocio del TPV, no la fecha del reloj | `2026-12-15` |

Los ids del TPV se traducen con una tabla por local (`mapping.products`, `mapping.restaurants`). Un producto sin traducir **no se pierde**: queda como diferencia en la conciliación.

## Avisos (webhook del servidor del local)

`POST {endpoint}/pos/events`, cuerpo JSON y cabecera `X-Signature: sha256=<HMAC-SHA256 del cuerpo>`. El secreto vive **solo en el servidor**.

```json
{"eventId":"V1","source":"tpv:demo","type":"sale","restaurantId":"tpv-local-7","businessDate":"2026-12-15",
 "currency":"EUR","lines":[{"productId":"P-GAMBA","qty":2,"amount":5600}],"total":5600}
```

- `type`: `sale`, `refund` (con `refundOf`) o `reservation` (con `ref`, `status`, `party` y `time`).
- **Importes en céntimos enteros.** `total` debe ser igual a la suma de las líneas.
- Respuestas: `200` aceptado o duplicado idéntico; `409` mismo `eventId` con otro contenido (no se sobrescribe); `422` errores de validación; `401` firma no válida.

## Si no contestamos: reintentar

Un servidor puede tardar en despertar o cortarse. Nos pasó una vez, el 29/12/2026, en la primera llamada de una versión nueva. Por eso el TPV **debe reintentar**, y puede hacerlo sin miedo:

| Qué recibe el TPV | Qué hace |
|---|---|
| `200` | Nada más. Está guardado, ahora o de antes (`duplicate`) |
| Sin respuesta, `500`, `502`, `503` o `504` | **Repite el mismo aviso**, con el mismo `eventId` y el mismo cuerpo, al minuto y cada vez más espaciado |
| `401`, `409`, `413` o `422` | No repite: hay algo que corregir. Lo enseña a una persona |

- **No se duplica.** El restaurante, el TPV y el `eventId` son la clave única de la tabla. Aunque lleguen dos avisos iguales a la vez, se guarda uno.
- **El `eventId` no cambia al reintentar.** Si el TPV pone uno nuevo, para nosotros es otra venta.

**Qué se miró (30/12/2026, C12).** Vercel guarda un solo corte en siete días. Nuestro código carga en unos 50 ms en el equipo de pruebas (cuatro medidas, de 47 a 90) y no espera a nada al arrancar: ni base de datos ni archivos. No parece la causa, pero **la causa exacta no se conoce**: Vercel no da más detalle. Si se repite, se vuelve a mirar.

## Cierre y conciliación

`reconcile(libro, cierreZ)` compara las ventas, devoluciones y número de tickets del cierre del TPV con el libro, y **cada diferencia queda identificada**:

- `importe`: campo, valor del TPV, valor del libro y diferencia en céntimos.
- `falta_en_libro` / `no_esta_en_tpv`: ticket concreto.
- `producto_sin_mapear`: id externo.
- `devolucion_sin_venta`.

## Reservas

`toReservation(evento)` devuelve `{ref, status, …}`, el mismo formato que el adaptador de reservas de Class 41 (`book` / `request`). Así la ficha 21 y la 56 comparten identificadores y estados.

## Archivos y pruebas

- `integrations/pos-ledger.mjs`: `validate`, `ingest` (idempotente), `dayTotals`, `reconcile`, `toReservation`, `sign` y `verifySignature`.
- `tests/pos-ledger-56.mjs`: 9/9 con datos ficticios. Incluye: reprocesar un día no duplica; el cierre coincide; cada diferencia identificada; conflicto sin sobrescritura; firma manipulada rechazada.
- `.github/workflows/pos-ledger-56.yml`.

## Bloqueos

1. **Proveedor de TPV**: hay que saber cuál usa el local piloto y si ofrece webhooks o exportación del cierre.
2. **Servidor**: una función del local (por ejemplo en Vercel o Supabase) que reciba, verifique y guarde. Tocar Supabase o Vercel requiere autorización expresa.
3. **Fichas 57–60** dependen de esta interfaz con datos reales.

## En el servidor (16/12)

- Migración `20261216210000_pos_ledger_56.sql`: `pos_connections` (origen, traducción de ids y secreto HMAC, solo servidor) y `pos_events` (un aviso por restaurante + `source` + `eventId`).
- `server/pos.mjs` + `POST /api/pos` (una sola función, apagada salvo `COMMERCE_ENABLED=1`):
  - **Aviso del TPV**: `POST /api/pos?restaurant=<id>` con `X-Signature: sha256=<HMAC del cuerpo>`. 401 firma, 422 validación (con detalle), 409 conflicto sin sobrescribir, 200 guardado o duplicado. Avisa de productos sin traducir.
  - **Dueño** (sesión de Supabase): `status`, `connect` (el secreto nuevo se devuelve una sola vez; `rotate:true` lo cambia) y `reconcile` con el cierre Z.
- Studio (`studio-pos.mjs`, solo el dueño): enlazar el TPV, ver dirección y secreto una vez, y conciliar el día en euros.
- Pruebas: `tests/pos-56-pg.mjs` (9/9 Postgres) y `tests/studio-kitchen-ui.mjs` (pantalla, 6/6).

**Sigue bloqueado:** elegir el proveedor de TPV del local piloto y que admita avisos (webhooks). Sin eso no hay datos reales. La tabla de traducción de productos ya tiene pantalla (`docs/PAREJAS-TPV.md`).

## Adaptador Square (sandbox, 16/12)

- `server/square.mjs`: verifica `x-square-hmacsha256-signature` (HMAC-SHA256 en base64 de URL de notificación + cuerpo) y traduce `payment.updated` / `refund.updated` **COMPLETED** al libro (`sq-pay-<id>`, `sq-ref-<id>`, `source: tpv:square`). Fecha comercial en hora de Madrid. Se guarda el evento traducido: los reenvíos de Square con otra hora no duplican ni crean conflicto. Lo demás responde 200 «ignored».
- Mismo `POST /api/pos?restaurant=<id>` (sin función nueva). El restaurante debe tener el TPV enlazado (Studio → TPV del local, origen `square`).
- Variables del propietario (solo Preview): `SQUARE_WEBHOOK_SIGNATURE_KEY` (Signature key de la suscripción) y `SQUARE_WEBHOOK_URL` (la URL exacta dada de alta en Square, que entra en la firma).
- Prueba: `tests/square-56-pg.mjs` 4/4 (firma, solo COMPLETED, reenvíos, devolución, conciliación y resumen del día).
- Límite: Square no manda las líneas en `payment.updated`; la venta entra como una línea «square:venta». El detalle por producto necesitará leer el pedido con la API de Orders (token de sandbox).

## Qué pide VeriFactu a esta interfaz (29/12)

Food Studio no emite facturas: las emite el TPV del local, que es quien debe estar adaptado y tener su declaración responsable.

- **Hecho:** una venta que anotan la web y el TPV cuenta una vez, y su devolución también. Antes la devolución se restaba dos veces en el resumen del día: un pedido de 30 € devuelto dejaba −30 €. Por pedido manda el lado que más ha devuelto, igual que en «Tu semana».
- **Parte común hecha, apagada: enviar al TPV los pedidos pagados en la web.** Cola, reintentos, sin tiques repetidos y aviso si algo no llega. Probada solo con un TPV simulado. Ver `docs/ENVIO-TPV.md`.
- **Hecho, apagado:** la pantalla para emparejar los productos de la carta con los del TPV (`docs/PAREJAS-TPV.md`).
- **Falta:** el adaptador del TPV que use el local piloto, probado antes en su entorno de pruebas.
- **Límite conocido:** el TPV debe mandar `orderRef` (la referencia del pedido web) en la venta. Sin ella no se sabe que son la misma y contaría dos veces.
