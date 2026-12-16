# FS04 · Ficha comprable (Food Studio)

Estado: **ensayo**, solo con `?tienda=ensayo`. Sin ese parámetro la ficha y el pedido son los de siempre; hay una e2e que lo comprueba. Guía: `docs/FOOD-STUDIO.md`, FS04 (R15, R23, R28).

## Qué añade

### Ficha (Class 21, ficha compartida `#dish-detail`)

- **Pestañas «Ingredientes» y «Alérgenos».** Usan `role=tablist`, `tab` y `tabpanel`, y se recorren con flechas, Inicio y Fin. Viven en `commerce/detail-tabs.mjs`.
- **Ingredientes.** Se toman de la receta del plato; si no hay, muestra «Pendiente de confirmar».
- **Alérgenos.** Solo se muestran si cocina revisó la receta (revisión de cocina, ficha 11) y la receta no ha cambiado desde entonces. En cualquier otro caso aparece «Pendiente de confirmar», el motivo y «Consultar al restaurante». Nunca se deducen de la foto, de IA ni del texto libre. Mientras están las pestañas, el texto libre de alérgenos de la ficha se oculta, porque no es una garantía.
- **Opiniones.** No hay pestaña ni se carga nada hasta FS17, como pide la guía.

### Pedido (Class 32)

**Modelo, retrocompatible:**
- `lineNote` limpia la instrucción por línea: una sola línea, sin caracteres de control y 200 caracteres como máximo (`NOTE_MAX`).
- `lineKey(…, note)` incluye la nota, pero **sin nota la clave es la de siempre**, así que las bolsas guardadas siguen valiendo.
- `add({…, note})`, `sanitize`, `totals` y `orderText` conservan la nota. En el texto del pedido va debajo de su línea, separada de la nota general.
- `setNote(bag, key, note)` cambia la nota de una línea. Si queda igual que otra línea, las dos se juntan.
- `canAdd(cat, {dishId, variant, extras, requireVariant}, cfg)` devuelve por qué no se puede añadir: `variant-required`, `extra-unavailable`, `ask` u otro motivo.

**Motor, solo en ensayo:**
- **Variante.** Es obligatoria: no viene marcada ninguna y «Añadir» queda con `aria-disabled`. Al pulsarlo explica el motivo y lleva el foco a las opciones.
- **Extras.** Un extra listado en `modules.order.unavailable` aparece desactivado y rotulado «Agotado».
- **Campo «Instrucciones para cocina (opcional)».** Tope de 200 con contador, letra de 16 px para que iOS no haga zoom, y aviso de que no sirve para avisar de alergias.
- **Precio no válido.** Un plato sin precio válido queda «a consultar» y no se añade.
- **Bolsa.** Cada línea muestra su instrucción y tiene «Añadir/Editar instrucciones» (Enter guarda, Escape cancela). La cantidad sigue siendo por línea.
- **Privacidad.** Las instrucciones viven en la bolsa del dispositivo. No van a analítica, no se guardan en el proyecto ni en el resumen del último pedido. Una prueba vigila que ninguna petición de red las lleve.

## Criterios de aceptación

| Criterio | Prueba |
|---|---|
| Dos líneas iguales con instrucciones distintas se editan por separado | Modelo y e2e: dos líneas; se cambia la instrucción y la cantidad de una sola. |
| La variante obligatoria sin elegir bloquea añadir | e2e: la bolsa sigue a 0, aparece el motivo y el foco va a las opciones. |
| Una suma sin precio válido queda «Consultar» | e2e: el plato «según mercado» no tiene «Añadir». En el modelo, `canAdd` devuelve `ask`. |
| Extra agotado | e2e: desactivado y rotulado. En el modelo, `extra-unavailable`. |
| Tabulación | Variante → extras → instrucciones → cantidad. «−» se salta porque está desactivado con cantidad 1. |
| Zoom y teclado virtual | A 390 px no hay desbordamiento horizontal, tampoco con zoom 200 %. Con la ventana a 480 px de alto (teclado abierto), «Añadir» sigue siendo alcanzable. |

## Pruebas

- `tests/fs04-line-notes.mjs`: 8/8.
- `tests/fs04-ficha-e2e.mjs`: 14/14, con red y con `FS04_MODE=local`.
- Regresión: `class32-order-e2e` 68/68, sin cambios fuera del ensayo.

## Límites y siguientes

- **Revisión de cocina.** El registro de la revisión es todavía el piloto por pestaña de la ficha 11 (sessionStorage). Para que valga entre dispositivos necesita el servidor de la ficha 05.
- **Opiniones.** Llegan con FS17.
