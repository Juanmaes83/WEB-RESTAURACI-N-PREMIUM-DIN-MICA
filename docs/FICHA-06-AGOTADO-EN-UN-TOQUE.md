# Ficha 06 · Agotado en un toque

Base `main` 948b75e. Esta rama añade al panel Pedido una lista de disponibilidad rápida para platos, pizzas y vinos publicados en Bodega. Un toque añade o elimina el identificador de `modules.order.unavailable`. La retirada manual se mantiene separada del contador diario de hornada.

## Comportamiento verificable

- “Disponible · agotar” cambia a “Agotado · reactivar” y expone `aria-pressed=true`.
- El motor recalcula el catálogo cuando cambia la configuración. Una línea que ya estaba en la cesta se elimina mediante la regla existente `sanitize`.
- Reactivar permite volver a pedir si el producto tiene precio y no está agotado por hornada.
- El control detallado “Se puede pedir desde la web” usa la misma función y no duplica identificadores.
- Los vinos aparecen por copa o botella con sus identificadores `bodega:<vino>:copa|botella`.

## Pruebas y evidencias

`tests/class32-order-e2e.mjs` comprueba el modelo, un plato dentro de la cesta, la retirada desde Studio, la limpieza de la cesta y un vino agotado. `tests/record-availability-video.mjs` genera `06-disponibles.png`, `06-agotados.png` y `06-agotado-en-un-toque.webm`. El flujo Class 32 Order conserva el artefacto `class32-order-evidence`.

Antes de fusionar, revisar en escritorio y móvil que los botones no se recortan, que el nombre del producto es legible y que la ficha abierta pierde el botón de añadir. Repetir tras recargar y desde el Preview privado. La publicación pública sigue bloqueada por la ficha 05. No se ha añadido sincronización inmediata entre clientes. La disponibilidad se comparte al guardar/publicar el Project State, mientras que la hornada continúa siendo local según el alcance existente.
