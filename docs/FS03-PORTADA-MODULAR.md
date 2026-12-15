# FS03 · Portada modular de la tienda (Food Studio)

Estado: **ensayo**, solo con `?tienda=ensayo`. Depende de FS01 (#200) y FS02 (#201), ambas en main. Guía: `docs/FOOD-STUDIO.md`, FS03.

## Qué añade

La tienda pasa a componerse con **bloques** que se guardan en `modules.storefront.blocks`. Es una lista `[{id, type, visible, …}]` y el orden en que se muestran es el de la lista. Hay nueve tipos:

| Tipo | Qué muestra |
|---|---|
| `hero` Portada | El título y el texto de la tienda, editables. |
| `categories` Carta | El buscador, las categorías y las tarjetas de FS01. |
| `featured` Recomendados | Los platos marcados en FS02, como máximo 8. Muestran ids y el precio del catálogo, nunca un precio copiado. |
| `offer` Oferta | Título, texto, platos y fechas *desde/hasta*. Las fechas se comparan en el **huso del local** (`modules.storefront.timezone`, por defecto Europe/Madrid). |
| `composer` Compositor | Abre el compositor existente (Class 35). Solo aparece si ese módulo está activo. |
| `ingredients` Ingredientes | Los ingredientes de hasta 6 platos elegidos. |
| `delivery` Recogida y entrega | Las modalidades. La logística real llega en FS09. |
| `story` Historia | Foto o vídeo opcional, enlace a `#story` y el botón **«Reservar mesa»**, que abre la reserva de siempre. |
| `contact` Contacto | Hasta 4 enlaces. Solo se aceptan `#sección`, `tel:`, `mailto:` o `https://`; `javascript:`, `http:` y `data:` se rechazan. |

### Editor en el Studio

Está en Studio → Pedido → «Portada de la tienda · ensayo».

- **Ordenar.** Se pueden arrastrar los bloques o usar los botones ↑ y ↓. La posición nueva se anuncia.
- **Editar.** Cada bloque tiene casilla de *Visible*, un editor propio y la opción *Quitar*. También se pueden añadir bloques nuevos.
- **Guardado.** Cada cambio se guarda al momento y se puede deshacer desde el Studio.
- **Volver a la tienda original.** Borra la lista de bloques y la tienda vuelve a la de FS01.
- **Punto de partida.** «Empezar con la portada modular» reproduce la tienda de FS01 (portada, recomendados y carta) y deja los bloques nuevos apagados.

## Criterios de aceptación de la guía

| Criterio | Prueba |
|---|---|
| Ocultar una sección impide su descarga | Con la historia oculta no se pide su imagen; al mostrarla, sí. |
| Moverla con teclado persiste tras recargar | Se sube «Carta» con Enter y el orden sigue igual tras recargar. |
| Una oferta caducada desaparece y no deja un ancla vacía | Una oferta vigente se muestra; al caducar desaparece y no queda ningún enlace a `#fs-b-oferta`. |
| Sin configuración se restaura la home actual | Sin lista, la tienda es la de FS01. Además, sin `?tienda=ensayo` no cambia nada de la web. |
| Arrastrar, validar enlaces y fechas | Cubierto en la e2e y en las pruebas del modelo, que incluyen el huso horario. |

## Arreglo incluido

Los editores del Studio (catálogo y bloques) se protegen contra el repintado reentrante. Al retirar un campo que tiene el foco, el navegador dispara su `change` en mitad del repintado. Antes eso causaba el error de `replaceChildren` que detectó la e2e.

## Límites

- **Vista previa del Studio.** El iframe de vista previa no muestra la tienda, porque esta solo se monta en la ventana principal. Para revisar se usa la propia página con `?tienda=ensayo`.
- **Recomendados automáticos.** El ránking automático espera a FS16, según la guía.

## Archivos

- `commerce/blocks.mjs`: modelo puro.
- `commerce/blocks-studio.mjs`: editor.
- `commerce/storefront.mjs`: pinta los bloques sin mover la portada ni la carta si no cambian de sitio, para conservar el foco y la búsqueda.
- `commerce/styles-commerce.css`.
- `tests/fs03-blocks.mjs`: 11/11.
- `tests/fs03-blocks-e2e.mjs`: 10/10, con red y con `FS03_MODE=local`.

## Siguiente

FS04: ficha comprable.
