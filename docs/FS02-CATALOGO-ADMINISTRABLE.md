# FS02 · Catálogo administrable (Food Studio)

Estado: **ensayo**, solo con `?tienda=ensayo`. Depende de FS01 (#200, ya en main). Guía de origen: `docs/FOOD-STUDIO.md` (PR #199), sección 5.

## Qué añade

Al abrir el Studio, aparece un bloque **«Carta comercial · ensayo» dentro del panel Pedido**. No es otra lista de platos: trabaja sobre los mismos platos del Studio y añade, para cada uno:

- **Categoría.** Cada categoría tiene un id estable y nombre en español e inglés. Se puede reordenar con los botones ↑ y ↓, que funcionan con el teclado, y archivar o restaurar.
- **Estado.** Los estados son *borrador*, *publicado* y *archivado*.
- **Recomendado.** Admite como máximo 8 platos.
- **Agotado.** Solo se muestra aquí. Se sigue cambiando en «Disponibilidad» del Pedido, de modo que la visibilidad y la disponibilidad son independientes y no se duplican.

El editor incluye búsqueda sin tildes, filtros por estado y por categoría, y recuentos que se anuncian a los lectores de pantalla.

**Copia de trabajo.** Los cambios se hacen sobre una copia, con «Deshacer» y «Descartar». «Previsualizar en la tienda» enseña esa copia en la tienda sin guardarla. «Guardar» la guarda de inmediato.

**Datos guardados.** Se guarda en `modules.storefront.catalog`, que Project Model v5 conserva entero:

```json
{"revision":3,
 "categories":[{"id":"pizzas","labels":{"es":"Pizzas","en":"Pizzas"},"order":0,"archived":false}],
 "items":[{"dishId":"p2","categoryId":"pizzas","state":"draft","featured":false}]}
```

Un plato que no tiene entrada en `items` se trata como publicado, en la categoría de su campo `category`.

## Criterios de aceptación de la guía

| Criterio | Cómo se cumple |
|---|---|
| Archivar una categoría en uso exige reasignar sus platos | `archiveCategory` devuelve `reassign-required` y la lista de platos afectados. El Studio pide «Mover platos a…» antes de archivar. |
| Un plato agotado conserva su ficha y no se puede comprar | Lo resuelve el Pedido (`unavailable`). El estado del catálogo no lo cambia. |
| Un borrador no llega a la vista pública ni al índice de búsqueda | `publicDishes` excluye los borradores y los archivados antes de `buildCatalog`. |
| Dos sesiones que editan la misma revisión reciben un conflicto recuperable | `commit` compara la revisión. El Studio ofrece «Cargar la versión guardada» o «Aplicar mis cambios encima». Entre pestañas se avisan con `localStorage` y el evento `storage`. |
| Cambiar un precio no modifica los pedidos aceptados | El texto del pedido se fija en el momento en que se acepta. Hay una prueba de modelo que lo comprueba. Los pedidos con servidor llegan en FS10–FS12. |
| Exportar, importar, deshacer y recargar | Prueba de ida y vuelta con `project-model.js` (`exportJSON` → `importJSON`). Deshacer desde el editor. La recarga se comprueba en la e2e. |

## Límites (honestos)

- **El conflicto es local.** Se detecta entre pestañas del mismo navegador. Entre dispositivos distintos hace falta el servidor de la ficha 05 (Codex) y la ruta `PATCH` con versión esperada de la sección 9 de la guía.
- **Contenido no traducido.** Las etiquetas de la interfaz de la tienda siguen en español. Su traducción corresponde a FS06.

## Archivos

| Archivo | Papel |
|---|---|
| `commerce/catalog-admin.mjs` | Modelo puro: `normalizeAdmin`, `setItem`, `upsertCategory`, `moveCategory`, `archiveCategory`, `restoreCategory`, `commit`, `adminRows` y `publicDishes`. |
| `commerce/catalog-studio.mjs` | Bloque del Studio. Se descarga solo al abrir el Studio con `?tienda=ensayo`. |
| `commerce/catalog.mjs` | `buildCatalog` acepta `admin` y `lang`: aplica la vista pública, el orden y las etiquetas, y marca `featured`. |
| `commerce/storefront.mjs` | Añade `preview(admin)`, el distintivo «Recomendado» y un observador de `<html lang>` para el selector ES/EN, que no emite ningún evento. |
| `tests/fs02-catalog-admin.mjs` | Pruebas del modelo, 12/12. |
| `tests/fs02-catalog-studio-e2e.mjs` | Recorrido en Chromium, 12/12, con red y con `FS02_MODE=local`. |

## Cómo probar

```sh
node tests/fs02-catalog-admin.mjs
node tests/fs02-catalog-studio-e2e.mjs
FS02_MODE=local node tests/fs02-catalog-studio-e2e.mjs
node tests/fs01-storefront-e2e.mjs        # FS01 sigue en verde
```

## Siguiente

FS03: portada modular (`modules.storefront.blocks`).
