# Class 53 · Del asador al rollo (`modules.doner`)

Aprobado por el usuario el 13/12/2026 (noche). Rama `feature/kebab-class53`. Apagado por defecto.

## Qué hace

Una sección sticky que avanza con el **scroll nativo**. Su contenido sale de un único progreso `p ∈ [0, 6]`, así el asador, el pan, el texto y el pedido nunca se contradicen.

| Etapa | Qué se ve |
|---|---|
| 1 · El asador | El asador vertical con el cono de carne **girando** delante de los quemadores. |
| 2 · El corte | La cámara se acerca. El cuchillo baja por el cono con un vaivén de sierra y las virutas caen a la bandeja. |
| 3 · El pan | Cambio a la encimera. El pan elegido (pita abierta o dürüm extendido) entra deslizando. |
| 4 · El relleno | Cae la carne cortada y luego cada ingrediente de la ensalada, uno tras otro, con un pequeño «aplastado» al posarse. |
| 5 · Las salsas | Cada salsa elegida se dibuja como un hilo (trazo SVG) al ritmo del scroll. Aparecen los botones para elegir salsas. |
| 6 · Listo | El pan se cierra (pita cerrada o dürüm enrollado y cortado). Aparecen el precio y «Añadir al pedido». |

Otros elementos de la sección:
- **Raíl de etapas:** cada botón lleva el scroll al centro de su etapa, que queda marcada con `aria-current="step"`.
- **Selector de pan:** es un `radiogroup` que se maneja con las flechas.
- **Salsas:** botones con `aria-pressed`. Quitar o poner una salsa cambia el dibujo, el texto de la etapa y lo que entra en el Pedido.
- **Textos de cada etapa:** admiten `{nombre}`, `{ensalada}` y `{salsas}`. Las listas se escriben en castellano («lechuga, tomate y cebolla»).

## El cono que gira (sin vídeo)

- La foto del asador es del aparato **vacío**: espetón, quemadores y bandeja, sin carne.
- El cono es un **cilindro CSS**. Lleva la textura de la carne repetida en horizontal y encima una sombra cilíndrica (bordes oscuros y brillo hacia el centro). Su silueta es un trapecio, más ancho arriba.
- **Giro:** la textura se desplaza en x con el tiempo y con el scroll (`spin`, que se ajusta en el Studio). El bucle corre solo en las etapas del asador, con la sección a la vista, la pestaña activa y sin movimiento reducido.
- **Registro con la foto:** `spit {x, top, bottom, topWidth, bottomWidth}` dice dónde está el espetón, en fracciones de la imagen. El cono se coloca en esas fracciones dentro del mismo contenedor que la foto, así nunca se separa de él aunque cambie el encuadre. La prueba lo comprueba con un error menor de 0,4 %.
- **Textura continua:** `scripts/kebab/build-assets.py` funde el borde derecho de la textura con el izquierdo para que, al repetirse, no se vea la costura.

## Paralaje por planos (skill `nano-banana-parallax`, demolab de Google)

- **Planificación antes de generar.** Cámara común: frontal, a 35° de elevación y con luz cálida. Los planos son:
  - un fondo opaco 16:9 por escena (asador vacío y encimera);
  - recortes RGBA para el cuchillo, la carne cortada, cada ingrediente y los panes;
  - la textura de la carne.
- **Estados registrados:**
  - la **pita cerrada** se generó con la abierta como referencia y sus siluetas coinciden (IoU 0,998), así que se funden en sitio;
  - el **dürüm cerrado** es otra composición (enrollado y cortado en dos, IoU 0,63), así que el cierre es un fundido con un leve «apretón».
- **Velocidades distintas.** El fondo se mueve menos que el pan y el relleno (`depth`).
- **Limpieza de alfa** al estilo de `clean-rgba`: se quitan los componentes sueltos de menos del 0,5 % del mayor y las motas casi invisibles. Los pares de pan se recortan con la misma caja.
- **QA con capturas deterministas por progreso.** La prueba usa `paintAt(p)` y además comprueba el recorrido real con el scroll.

## Datos (`modules.doner`)

- **Opciones generales:**
  - `enabled`, `demoMedia`, `eyebrow`, `title`, `lead`;
  - `pace`: pantallas de scroll por etapa, de 0,5 a 2;
  - `depth`: intensidad del paralaje, de 0 a 1;
  - `spin`: velocidad de giro del cono, de 0 a 3.
- **`stages[6]`:** `{id, kicker, title, text}`.
- **Escena y carne:**
  - `scenes {asador, encimera}`;
  - `spit {x, top, bottom, topWidth, bottomWidth}`;
  - `meat {texture, slices, knife, color}`.
- **Listas:**
  - `salad[]` (hasta 6): `{id, name, media}`;
  - `sauces[]` (hasta 5): `{id, name, color, extra, on}`. `extra` es el id de un extra del plato en el Pedido; `on` dice si sale marcada.
- **`products[]`** (panes, hasta 6). Cada uno lleva:
  - `id`, `dishId`, `variant` (el id de la variante de precio del plato), `name`;
  - `shape` (`pocket` para pita, `flat` para dürüm o wrap), `registered`, `accent`, `enabled`;
  - `media {abierto, cerrado}`.

La sección solo existe si hay foto del asador, textura de la carne y al menos un pan con sus dos recortes.

## Pedido (Class 32)

- **Plato:** `dishId` es el plato de la carta.
- **Pan:** el pan elegido pasa como **variante** de precio (`variant`). Si el plato no la tiene, se usa la primera.
- **Salsas:** las elegidas pasan como **extras**, pero solo las que tienen `extra` y el plato admite. Por ejemplo, el tahini sin extra se dibuja pero no cobra.
- **Comprobación:** la prueba mete «Döner kebab · Pan de pita» con «Salsa de yogur» por 7,90 € (7,50 + 0,40) y comprueba que el dürüm es la otra variante (8,20 €).
- **Sin plato:** el botón explica «No está en la carta». Sin precio: «Sin precio en la carta».

## Rendimiento y accesibilidad

- **Apagado:** no hay DOM ni escuchas, y el cargador no descarga los archivos.
- **Encendido:**
  - las fotos se piden a 900 px de la sección: las comunes y solo los dos recortes del pan elegido;
  - el bucle de giro se para fuera de la vista y a partir del pan.
- **Movimiento reducido:** sin sticky ni animación. Las seis etapas se muestran en lista y las salsas siguen siendo elegibles.
- **Móvil:**
  - el asador no se amplía para cubrir la pantalla vertical, porque el cono la llenaría. Se muestra como una banda ancha con los bordes fundidos y el aparato entero (la prueba exige que el cono ocupe como mucho el 45 % del ancho y quede sobre la tarjeta);
  - el pan queda sobre la tarjeta de texto;
  - sin raíl.

## Studio («Kebab», grupo «Escaparates de la carta»)

- Publicar, textos, largo del recorrido, paralaje, velocidad de giro y aviso de demostración.
- Las seis etapas.
- El asador, la encimera y los cinco números del espetón; la textura, la carne cortada y el cuchillo.
- Ensalada: nombre y recorte de cada ingrediente; ordenar, quitar y añadir.
- Salsas: nombre, color, extra del Pedido (desplegable con los extras del plato) y si sale marcada.
- Panes: nombre, plato de la carta, variante de precio (desplegable con las del plato), forma, color, si los recortes están registrados, si se muestra y sus dos fotos. «Ver en el asador ↗» lleva al pan elegido.
- Las fichas abiertas siguen abiertas cuando el panel se repinta. Es el mismo arreglo que en el Horno, donde lo destapó la CI.

## Diferencias con el plan aprobado (sección 15.2 de ESTADO)

- **Etapas:** son seis, no siete. El «final con Añadir al pedido» va dentro de «Listo», como en el Horno, para no alargar el recorrido con una pantalla vacía.
- **Carne (pollo, ternera o mixto):** no tiene selector propio. Hoy la variante del Pedido la elige el pan. Para elegir pan y carne a la vez hace falta un segundo selector o una variante por combinación (por ejemplo «pita · pollo»). Queda **pendiente** y es decisión del usuario cuál prefiere.
- **Relleno:** la ensalada «por capas» son montones recortados que caen sobre el pan, no capas de corte como Anatomía (Class 26). Con la pita, el relleno queda encima del borde del pan, no dentro del bolsillo, hasta que el fundido al pan cerrado lo resuelve.

## Medios

Las 13 imágenes son de **demostración** y se generaron con Nano Banana 3 por 9,75 créditos. El detalle está en `assets/kebab/PROVENANCE.json`: job, prompt, referencia, hash, ancla y registro. Peso total: unos 990 KB en WebP. Los panes no están en la carta de LÚMINA, así que su `dishId` va vacío.

## Prueba

`tests/class53-doner-journey-e2e.mjs` tiene 34 comprobaciones y pasó 34/34 con red y 34/34 con recursos locales. Workflow: `.github/workflows/class53-doner-journey.yml`, con regresión de Obrador (Class 42), Pedido (Class 32) y grupos del Studio (Class 51).

En la prueba de grupos del Studio (Class 51) se cambió una espera fija de 700 ms por esperar a que la pestaña elegida quede a la vista. Con la espera fija falló 1 de 3 veces en local, porque la barra se desplaza con suavidad.
