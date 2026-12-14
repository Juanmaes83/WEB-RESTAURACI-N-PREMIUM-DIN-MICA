# Class 52 · Del obrador al horno (`modules.ovenJourney`)

Aprobado por el usuario el 13/12/2026 (noche). Rama `feature/horno-class52`. Apagado por defecto.

## Qué hace

Una sección sticky que avanza con el **scroll nativo**. Su contenido sale de un único progreso `p ∈ [0, 5]`, con lo que el fondo, el producto, el texto y el pedido nunca se contradicen.

| Etapa | Qué se ve |
|---|---|
| 1 · Ingredientes | La foto de los ingredientes del producto, a pantalla completa. |
| 2 · Preparación | La mesa de trabajo y el producto en crudo, que entra con un fundido. |
| 3 · Al horno | La boca del horno. El producto viaja hacia ella y se encoge, y el resplandor del fuego aparece. |
| 4 · Horneado | El interior del horno. El producto se posa en la piedra y el crudo se funde con el horneado al ritmo del scroll: cuanto más bajas, más hecho. El aire ondula por el calor (filtro SVG de turbulencia) y el producto toma la luz del fuego. |
| 5 · Sale humeante | De vuelta a la mesa, ya horneado, con vapor (canvas de partículas). Aparecen el precio y «Añadir al pedido». |

Otros elementos de la sección:
- **Raíl de etapas:** cada botón lleva el scroll al centro de su etapa, que queda marcada con `aria-current="step"`.
- **Selector de producto:** es un `radiogroup` que se maneja con las flechas.
- **Textos de cada etapa:** admiten `{nombre}`, `{ingredientes}`, `{temp}` y `{tiempo}`.

## Paralaje por planos (skill `nano-banana-parallax`, demolab de Google)

- **Planificación antes de generar.** Se fijó una cámara común (frontal, a 35° de elevación, luz cálida desde la izquierda) y los planos de cada escena:
  - un fondo opaco 16:9 por escena, que puede ser la mesa, la boca, el interior o los ingredientes;
  - el producto como recorte RGBA.
- **Estados registrados.** El horneado se genera con el crudo como referencia («same position, size, shape, perspective and framing»). El IoU de las siluetas va de 0,994 a 1,000, así que el fundido no salta.
- **Velocidades distintas.** El fondo se desplaza menos que el producto (`depth`, que se ajusta en el Studio) y crece un poco al alejarse del centro de la etapa.
- **Limpieza de alfa** al estilo de `clean-rgba`: se quitan las motas sueltas y el color bajo lo transparente. Los dos estados se recortan con la misma caja (`scripts/oven-journey/build-assets.py`).
- **QA con capturas deterministas por progreso.** La prueba usa `paintAt(p)` y además comprueba el recorrido real con el scroll.

## Datos (`modules.ovenJourney`)

- **Opciones generales:**
  - `enabled`, `demoMedia`, `eyebrow`, `title`, `lead`;
  - `pace`: pantallas de scroll por etapa, de 0,5 a 2;
  - `depth`: intensidad del paralaje, de 0 a 1;
  - `steam`.
- **`stages[5]`:** `{id, kicker, title, text}`.
- **`scenes`:** `{mesa, boca, interior}`, cada una `{src}` o `{ref}` (Media Library).
- **`products[]`** (hasta 8). Cada uno lleva:
  - `id`, `dishId` (el id de la carta o de una pizza de `pizzaSliceOrbit`), `name`;
  - `family` (`pizza | pan | reposteria | plato | asado`), `temp`, `time`, `ingredients`, `accent`, `enabled`;
  - `anchor {x, y, size}`;
  - `media {ingredientes, crudo, horneado}`.

Un producto se muestra solo si tiene `crudo` y `horneado`. Sin ningún producto usable, la sección no existe.

## Pedido (Class 32)

- `dishId` es el id con el que el producto entra en la bolsa. Vale un plato de la carta o una pizza de Pizza Slice Orbit (`RestaurantOrder.pizzas()`).
- Sin plato, el botón explica «No está en la carta». Sin precio, «Sin precio en la carta».
- El precio se formatea con la moneda del Pedido (6,50 €).

## Rendimiento y accesibilidad

- **Apagado:** no hay DOM ni escuchas, y el cargador no descarga los archivos.
- **Encendido:**
  - las fotos se piden a 900 px de la sección, y solo las del producto elegido y las tres escenas;
  - el bucle de calor y vapor corre solo con la sección a la vista, la pestaña activa y en sus etapas.
- **Movimiento reducido:** sin sticky ni animación. Las cinco etapas se muestran en lista, cada una con su composición.
- **Móvil:**
  - el producto sube sobre la tarjeta de texto (la prueba comprueba que el solape es ≤ 12 %);
  - el raíl se oculta (la tarjeta ya dice la etapa);
  - el selector queda en una fila con scroll horizontal.

## Medios

Las 15 imágenes son de **demostración** y se generaron con Nano Banana 3 por 11,25 créditos. El detalle está en `assets/oven-journey/PROVENANCE.json`: job, prompt, referencia, hash, ancla e IoU. Los productos no están en la carta de LÚMINA, así que su `dishId` va vacío.

## Prueba

`tests/class52-oven-journey-e2e.mjs` tiene 28 comprobaciones y pasó 28/28 con red y 28/28 con recursos locales. La 28.ª se añadió tras un rojo en CI: al repintarse el panel del Studio (cada cambio de configuración lo repinta) las fichas de producto abiertas se cerraban y el campo que se estaba editando desaparecía; ahora el panel recuerda qué fichas estaban abiertas. Workflow: `.github/workflows/class52-oven-journey.yml`, con regresión de Obrador (Class 42), Pedido (Class 32) y grupos del Studio (Class 51).
