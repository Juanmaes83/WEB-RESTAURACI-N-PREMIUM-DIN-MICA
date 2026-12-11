# Class 42 · Del obrador a la caja (`modules.ovenToBox`)

Primer corte de la pieza 4.11 del documento de estado (sección 8, «Encargo a Claude Code · Del obrador a la caja»). Rama `feature/obrador`, apilada sobre `feature/pedido` (PR #71), porque «Añadir al pedido» usa la API del Pedido (Class 32).

## Qué hace

Es una sección opcional que va justo antes de «Visita».

1. **Arriba, las pizzas en arco.** La pizza elegida manda en todo: la foto, los ingredientes, el color, el relato de cada etapa y el id que entra en el pedido.
2. **En el centro, la tabla vista desde arriba**, con cuatro etapas: masa, ingredientes, horno y corte. Se avanza así:
   - tocando la tabla;
   - con «Siguiente etapa» o con las pestañas de etapa;
   - con las flechas del teclado; Inicio vuelve a la masa y Fin lleva a la caja.
3. **«Llevar a la caja».** La pizza cortada se levanta con sombra y cae en la caja vacía. Después aparece la foto de esa pizza dentro de su caja.
4. **El resumen** muestra los ingredientes, el precio de la carta, la cantidad, «Añadir al pedido» y «Ver el pedido».
   - «Añadir al pedido» llama a `RestaurantOrder.add(dishId,{qty})` (Class 32).
   - El id es el del plato de la carta (`dishId`), y el precio es el de la carta.
5. **Half Orbit (Class 24).** Si está activo, la pizza que el visitante deja al frente del arco se elige también aquí.
   - Busca por id de carta, o por el id de `pizzaSliceOrbit` (`orbitIds`).
   - Una pizza sin fotos del obrador no cambia la elegida.
6. **Movimiento reducido.** No hay animaciones y se ven a la vez las cuatro etapas y la caja. Las pestañas marcan la etapa actual.
7. **Apagado.** No hay sección, ni motor, ni estilos, y no se descargan sus fotos: el cargador ni siquiera pide los archivos.
8. **Carga de fotos.** Las fotos se piden cuando la sección se acerca a la pantalla, a unos 700 px, y solo las de la pizza elegida, más las miniaturas del arco.

## Observado frente a inferido

| | |
|---|---|
| **Observado** (referencia PALA, 34,33 s, sección 8) | Selector en arco con pizzas enteras y color por producto; vista cenital con preparación sobre tabla, horno y corte; la pizza entra en una caja junto al resumen del pedido. |
| **Inferido** (la técnica de la web de referencia no está confirmada) | Las fotos de etapa están **registradas**: la pizza ocupa el mismo círculo en todas, como en el Relato de proceso (Class 30). La caja se registra al mismo círculo, así que la pizza «cae» dentro sin saltos. La transición es la pizza cortada recortada en círculo (`clip-path`), que se eleva y se posa mientras la tabla se funde con la caja. |

## Reutilización

- **Half Orbit (Class 24).** Se usa `RestaurantHalfOrbit.subscribe`; el obrador no tiene un arco propio en 3D.
  - El selector de la sección es un arco CSS ligero con las mismas pizzas.
  - La sincronización es en un sentido: Half Orbit → obrador.
- **Relato de proceso (Class 30).** Se reutiliza su contrato de registro: `anchor {x,y,size}` por foto, en fracciones de la imagen, y los mismos nombres de campos de etapa (`kicker`, `title`, `text`).
  - El motor de Class 30 no se embebe, por dos motivos: está ligado al scroll y vive en otra rama (#67).
  - Esta sección avanza por toque y teclado.
- **Pedido (Class 32).** Se usan `RestaurantOrder.add`, `state`, `dishes` y `open`, y `RestaurantOrderModel.catalog` y `format`.
  - El precio y si el plato se puede pedir salen de la carta, como en el resto del Pedido.
- **Media Library y Studio.** El panel «Obrador» sube a `project/oven-to-box/<marca>/…`, o elige de la biblioteca.
- **Project Model v5.** Todo vive en `modules.ovenToBox` y se guarda y se reabre con el proyecto.
- **Recortes de Class 27.** No se usan. No existen capas propias de estas pizzas en esta perspectiva cenital, y los recortes de `pizzaSliceOrbit` son porciones en otra perspectiva.

## Datos (`modules.ovenToBox`)

```js
{
  enabled, eyebrow, title, lead, demoMedia, syncHalfOrbit,
  board:{anchor:{x,y,size}},                 // círculo de la pizza en las fotos de tabla
  box:{anchor:{x,y,size}, empty:{src|ref}},  // círculo del papel en las fotos de caja; caja vacía para la animación
  shared:{masa:{src|ref}},                    // masa común (cada pizza puede tener la suya)
  stages:[{id:'masa'|'ingredientes'|'horno'|'corte', kicker, title, text}],  // {pizza} e {ingredientes}
  start:'diavola',
  pizzas:[{id, dishId, orbitIds:[], name, ingredients:[], accent, bg,
           media:{masa?, ingredientes, horno, corte, caja}, anchors?:{<etapa>:{x,y,size}}}]
}
```

- Una pizza se publica solo si tiene las cuatro fotos de etapa. La foto de la caja es opcional: sin ella no hay paso a la caja.
- **LÚMINA.** El módulo está apagado. LÚMINA no tiene estas pizzas en su carta, así que el resumen dice «El pedido en línea no está activo» o «Esta pizza no está en la carta», y el botón queda desactivado.
- **`presets/OBRADOR-PRUEBA.json`.** Parte de MAREA-ORDER y añade a la carta «Pizza Diavola (demo)» a 12 € y «Pizza Margarita (demo)» a 10 €.
  - Esos **precios son FICTICIOS**.
  - El Pedido va en modo de prueba (`simulated`): no va a cocina ni se cobra.

## Medios (DEMO)

Son 10 imágenes generadas con **Nano Banana 2**, modelo `nano_banana_2_1` en Higgsfield, en 1:1 a 1k y convertidas a WebP de 880×880 con calidad 74 (unos 130 KB cada una). Costaron **15 créditos**, a 1,5 cada una. La procedencia completa está en `assets/oven-to-box/PROVENANCE.json`: prompt, semilla, job, URL de origen y sha256 del PNG y del WebP.

- **Tablas.** `masa` es la referencia. Las tablas de ingredientes, horno y corte de cada pizza se generaron con el job de la masa como referencia, para conservar la cámara, la tabla y el círculo. Diferencia medida en pantalla: menos de 0,01 px (prueba de registro).
- **Cajas.** `caja-vacia` es la referencia de `diavola-caja` y `margarita-caja`.

**Para la versión comercial** hacen falta fotos propias del obrador. Ficha, según la sección 6.2:

- **Escena:** la tabla del obrador vista desde arriba, y la caja abierta sobre la mesa.
- **Finalidad:** etapas registradas del obrador y paso a la caja.
- **Archivos:** `<pizza>-masa|ingredientes|horno|corte|caja.webp`, más `masa.webp` y `caja-vacia.webp` comunes.
- **Sujeto:** la pizza de la carta, con sus ingredientes reales.
- **Encuadre:** cámara cenital fija en un trípode, sin moverla entre etapas. La pizza centrada, ocupando del 60 al 70 % del ancho.
- **Relación de aspecto y resolución:** 1:1, al menos 1600×1600.
- **Luz:** la misma en todas, lateral suave, sin flash.
- **Fondo:** la tabla de siempre y la caja de la casa, sin logotipos ajenos.
- **Transparencia o capas:** no hacen falta. Opcionalmente, una capa de ingredientes recortada para animarlos (Class 27).

## Verificación

`tests/class42-oven-to-box-e2e.mjs` hace 50 comprobaciones, con red y con recursos locales:

- modelo;
- apagado;
- escritorio con el preset: carga diferida, cuatro etapas registradas, vuelo a la caja, pedido con id y precio de carta;
- cambio de pizza;
- teclado;
- Half Orbit;
- móvil táctil;
- movimiento reducido;
- LÚMINA;
- Studio, página y recarga.

Regresiones ejecutadas en serie: Pedido (class32), Pizza Slice Orbit (class11), Half Orbit (class24), la ficha compartida (class21), la Preview real del Studio y el Project Model.

Vídeos en `tests/video/oven-to-box-desktop.mp4` y `oven-to-box-mobile.mp4`.

## Límites y pendiente

- **Fotos y precios.** Las fotos son de demostración y los precios del preset son ficticios. La revisión comercial necesita fotos propias y precios confirmados.
- **Half Orbit.** La sincronización es en un sentido: elegir en la sección no mueve el Half Orbit.
- **Animación de ingredientes.** No hay capas de ingredientes animados (Class 27): haría falta un recorte por ingrediente en esta perspectiva.
- **Inglés.** Los textos aún no tienen versión en inglés.
