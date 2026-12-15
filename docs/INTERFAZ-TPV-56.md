# Ficha 56 · Interfaz con TPV y reservas externas

**Ola 4 · Impacto alto · Esfuerzo 3 de 5 · Integraciones · Tras 02, 04**

> **Estado:** contrato documentado y libro de eventos probado con **datos ficticios**. **No hay servidor ni TPV conectado.** Conectar un TPV real requiere elegir el proveedor que ya usa el local, un servidor proxy del local y autorización para tocar Supabase y Vercel.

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
