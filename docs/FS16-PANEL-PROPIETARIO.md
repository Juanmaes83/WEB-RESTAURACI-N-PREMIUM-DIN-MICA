# FS16 · Panel del propietario (modelo)

**Estado: modelo del resumen sobre el libro de la ficha 56.** Los datos reales llegan al libro desde el TPV y desde los avisos de pago en el servidor (05, 56, FS11), y los pedidos en preparación vienen de FS12. Sin esos datos, un panel visible enseñaría cifras inventadas, así que la web no carga este módulo.

## Qué fija (`commerce/owner-summary.mjs`)

- **Reutiliza** `integrations/pos-ledger.mjs`: `ingest` (idempotente), `dayTotals` y `reconcile` con el cierre Z.
- **Resumen por sede, moneda y fecha comercial**, con las fuentes y la hora de corte.
- **Política propuesta, pendiente de acordar con el local:** cuentan las órdenes cobradas y las devoluciones parciales se descuentan del neto y se muestran aparte. Un pago fallido no es venta y un aviso repetido no suma.
- **Sin doble conteo:** la venta del proveedor de pago y su reflejo en el TPV comparten `orderRef` y se cuentan una vez (manda el TPV).
- **Interacciones aparte:** clics, presupuestos y simulaciones se informan por separado y nunca se suman al importe.
- **«Sin datos» (`null`) es distinto de cero**, también en la serie temporal.
- **Datos derivados:** ticket medio (neto entre órdenes cobradas), mezcla por categoría (lo no mapeado va a «Sin categoría») y una tabla accesible con encabezados y celdas en texto.

## Caso de aceptación (guía)

Dos ventas de 2000 y 3000, una devolución parcial de 500, un pago fallido y un aviso repetido dan **neto 4500 y ticket medio 2250**, con la devolución mostrada aparte. `node tests/fs16-owner-summary.mjs` → 6/6 (16/12).

## Observado en la ficha 56 (sin cambiar)

`reconcile()` lista los productos sin mapear de todos los locales del día, no solo los del local pedido. Conviene filtrar por `restaurantId` cuando se trabaje esa ficha.

## Pendiente

- Acordar con el local los impuestos, los gastos, las cancelaciones completas y los cierres nocturnos.
- Montar el panel visible cuando haya datos reales (05, 56).

## Reversión

Módulo puro que la web no importa. Basta con revertir el commit.
