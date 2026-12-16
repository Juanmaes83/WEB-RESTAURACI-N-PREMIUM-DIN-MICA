# Ficha 26 · Maridaje desde la Bodega

**Ola 3 · Impacto alto · Esfuerzo 1 de 5 · Sala · Tras 06, 07**

## Qué hace

En la ficha de un plato aparece «Maridaje sugerido» con **hasta dos bebidas** de la Bodega que maridan con él, **de precios distintos**: la más asequible y la más alta. Cada una muestra el **motivo de sala**, que se escribe en el Studio.

- **«Para la mesa»** adapta la sugerencia al grupo: con 1–2 personas sugiere copa; con 3 o más, botella. Si un vino no tiene precio en ese formato, se ofrece el otro.
- **Un vino agotado desaparece de la sugerencia.** Se usa la lista de la ficha 06 (`modules.order.unavailable`, con `bodega:<id>:copa|botella`). Si el Pedido está publicado, decide su propio criterio (`RestaurantOrder.orderable`). Una copa agotada no se cambia en silencio por la botella.
- **Con el Pedido publicado**, cada sugerencia lleva «Añadir copa» o «Añadir botella».
- **Apagado por defecto.** El local lo activa en Studio → Bodega → «Sugerir maridaje en la ficha del plato».

## Datos

| Ruta | Qué guarda |
|---|---|
| `modules.cellar.pairing.enabled` | Activa la sugerencia (por defecto, `false`) |
| `modules.cellar.pairing.title` | Título del bloque (por defecto, «Maridaje sugerido») |
| `modules.cellar.wines[].dishes` | Platos con los que marida cada vino (ya existía) |
| `modules.cellar.wines[].reasons[dishId]` | Motivo de sala, hasta 140 caracteres. Solo se guarda para platos que el vino marida |

## Medición

`window.RestaurantPairing.metrics()` devuelve:

- `shown`: veces que se vio una sugerencia.
- `added`: bebidas añadidas a la bolsa **desde la sugerencia**.
- `rate`: `added / shown`, en %.

Son añadidos a la bolsa, **no pedidos confirmados**. Se guardan solo en este navegador (`localStorage['restaurant.pairing.metrics']`), sin datos personales. Para medir ventas reales hace falta el TPV (ficha 56).

## Archivos

- `restaurant-pairing.js`: modelo puro (`price`, `suggest`, `servable`, `metrics`) y el bloque en la ficha, tanto en `#dish-detail` como en `#product-detail`.
- `class36-cellar-model.js`: normaliza `reasons` y `pairing`.
- `class36-cellar-studio.js`: interruptor, título y un motivo por plato marcado.
- `class4-runtime-guard.js`: carga `restaurant-pairing.js` con la Bodega, solo si está publicada.
- `tests/pairing-26.mjs`: modelo, 10 casos.
- `tests/pairing-26-e2e.mjs`: página real, 6 comprobaciones con capturas en `QA_DIR`.
- `.github/workflows/class36-cellar.yml`: ejecuta ambas pruebas.

## Pruebas (15/12/2026, Node 24, Playwright 1.55)

| Prueba | Con red | Recursos locales |
|---|---|---|
| `node tests/pairing-26.mjs` | 10/10 | — |
| `tests/pairing-26-e2e.mjs` | 6/6 | 6/6 |
| `class36-cellar-e2e` | 79 PASS | 79 PASS |
| `class32-order-e2e` | 66 PASS | 66 PASS |
| `pr-smoke` | ✅ | ✅ |
| `class21-unified-product-detail-e2e` | 49 PASS | 49 PASS |

## Pendiente o limitaciones

- **Revisión de sala.** Validar los motivos reales y si «3 o más → botella» encaja en el local piloto. Es una regla inicial y se puede cambiar.
- **Ficha 07** (Carta sencilla) aún no está en main. Esta ficha solo depende de la ficha del plato, que ya existe, y de la lista de agotados de la 06, que ya está en main (#180).
- **Medir 4 semanas** con turnos equivalentes, como pide la ola 3, antes de ampliar.

## Cómo revertir

Apagar «Sugerir maridaje» en el Studio. Para retirarla del código, revertir el commit de fusión de su PR: no cambia datos existentes y los `reasons` guardados se ignoran.
