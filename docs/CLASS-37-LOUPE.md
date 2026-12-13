# Class 37 · Lupa

**Rama:** `feature/lupa`, creada desde `main@388e48a`. **PR en borrador**: fuera de Producción y sin fusionar.
**Clave de datos:** `modules.loupe`. **Apagado por defecto.**

Una sección a dos columnas para enseñar un plato de cerca:

- a un lado, la foto del plato con **una lupa apoyada encima**: un aro metálico con el nombre del restaurante grabado y un cristal que **amplía la foto real**;
- encima de la lente, una etiqueta dice qué hay debajo («Almendra ahumada»);
- al otro lado, **la lista de lo que lleva el plato**: el elemento que está bajo la lente se marca y despliega su descripción y sus rasgos;
- con el ratón, la lupa sigue al cursor (con un muelle corto) y se queda donde la dejas; también se puede pulsar un elemento de la lista y la lupa va a buscarlo;
- con varios platos, unas pestañas cambian de foto y de lista; «Ver la ficha» abre la ficha del plato (Class 21).

## 1. Referencia: observado frente a inferido

| Fuente | Observado | Inferido para restauración |
|---|---|---|
| Vídeo 090142 (Strayfoot, sección «Look closer») | A la izquierda, la foto del producto; encima, una lupa física (aro de latón grabado, con su cordón) que enseña ampliada la textura real del material. Sobre la lente, una etiqueta con el nombre del material («Acid mesh») y una marca en el producto. A la derecha, la lista de materiales: filas inactivas en contorno, la activa en negrita y subrayada, con su descripción, dos rasgos con viñeta y un enlace «Shop … · $174 ›». | El producto es **el plato** y los materiales son **lo que lleva** (la gamba, la almendra ahumada, el socarrat…). La etiqueta sobre la lente y la lista sincronizada se mantienen tal cual. El enlace de compra pasa a ser **«Ver la ficha»** del plato en la carta. El grabado del aro es **el nombre del restaurante** (o el texto que se elija en el Studio). |

**Inferido, no observado:**
- La lista también funciona al revés (pulsar un elemento lleva la lupa hasta él). En el vídeo solo se ve la lupa moviéndose.
- El comportamiento táctil (tocar para llevar la lupa, arrastrarla) no sale en el vídeo, que es de escritorio. Está diseñado aquí.
- El cordón de la lupa no se ha reproducido: con la lupa siguiendo al cursor, un cordón fijo a un punto de la página estorba más de lo que aporta.

No se ha copiado ni código ni imágenes. La lupa se dibuja con CSS y SVG, y la lente amplía la foto del propio plato.

## 2. Comparación con el código existente

- **Class 33 (Rayos X):** también es una lente que sigue al cursor, pero enseña **otra imagen** alineada debajo (el corte del plato, o la misma foto con otra mirada). La Lupa enseña **la misma foto, ampliada**, y añade lo que Rayos X no tiene: zonas con nombre, la etiqueta sobre la lente y la lista sincronizada. No comparten código: cada una es independiente y se puede encender sola.
- **Class 26 (Anatomía):** explica el plato **separándolo en capas** (cada ingrediente se despega). La Lupa lo explica **sin desmontarlo**: el plato se ve entero y se señala cada parte en su sitio. Las capas de Anatomía viven en `dishes[i].anatomy`; las zonas de la Lupa, en `modules.loupe.items` (una zona es un punto de una foto concreta, no un ingrediente del plato en general).
- **Class 21 (ficha compartida):** «Ver la ficha» llama a `RestaurantProductDetail.open(id)`.
- **Carta:** cada plato de la Lupa puede enlazar a un plato de la carta. De ahí toma su nombre (traducido), su texto y, si no se sube otra, su foto. Un id que no existe o un plato apagado no enlaza.
- **Media Library:** las fotos subidas se guardan en `project/loupe/<marca>`, como en las otras clases.

## 3. Arquitectura

| Archivo | Papel |
|---|---|
| `class37-loupe-model.js` | Modelo puro: platos y zonas desde la configuración (ids únicos, rasgos, sin foto o sin zonas no se publica), el radio de la lente, el margen de borde, qué zona hay bajo la lente, **el aumento honesto** (`zoomFor`), el fondo del cristal, el muelle y el grabado. |
| `class37-loupe-engine.js` | La sección, antes de «Visita»: foto, marcas, lupa, lista, pestañas, ratón, táctil, teclado y `state()` para las pruebas. |
| `class37-loupe-studio.js` | Pestaña «Lupa» del Studio. |
| `styles-v37.css` | Estilos. Heredan `--paper`, `--ink`, `--accent` y la serif del sitio; el aro toma su color de `lens.rim`. |
| `class4-runtime-guard.js` | Carga progresiva: con el módulo apagado no se descarga nada. |
| `class4-config.js` | Valores de LÚMINA. |
| `presets/MAREA-LOUPE.json` · `assets/loupe/` | Configuración y fotos de MAREA. |

**La lente:**
- Amplía la **foto real**: su fondo es la propia foto, `aumento` veces más grande y desplazada para que el punto mirado quede en el centro. La prueba lo comprueba en píxeles.
- **Nunca amplía más de lo que tiene la foto.** El aumento efectivo es el pedido, pero como mucho `ancho real de la foto / ancho en pantalla`, y nunca menos de ×1,5 (`zoomFor`). Más allá se verían píxeles, no detalle.
- Para llegar más lejos, el restaurante sube **la misma foto en alta** (`hires`). Solo se descarga cuando la sección está a menos de 600 px de la pantalla, se decodifica antes de cambiarla y pasa a usarla la lente.
- El Studio dice, para cada foto, el aumento que da de verdad y, si se queda corto, de qué ancho tiene que ser la foto en alta.
- Las zonas se guardan en **fracciones de la foto** (centro x, y y radio sobre el lado corto), así que caen en su sitio a cualquier tamaño de pantalla. La caja de la foto tiene su misma proporción.
- La zona «bajo la lente» es la que contiene el centro de la lente; si hay varias, la más cercana en proporción a su radio.
- **Margen de borde:** el centro de la lente no se acerca al borde de la foto más de 0,45 radios. Así, cuando el ratón sale de la foto camino de la lista, la lupa no invade la columna de texto. La prueba lo mide con el ratón real.

**La lista:**
- Si la lente cae en un hueco, la etiqueta de la lente se esconde, pero **la lista conserva el último elemento**: no salta ni se vacía.
- La fila activa se marca (serif en tinta plena y subrayado) y despliega su descripción y sus rasgos; la marca de esa zona en la foto se apaga.

**Ratón, dedo y teclado:**
- **Ratón:** la lupa sigue al cursor con un muelle corto.
- **Táctil:** tocar el plato lleva la lupa a ese punto; arrastrar la propia lupa la mueve. Deslizar el dedo por la foto **fuera de la lupa desplaza la página** (`touch-action: pan-y`) y la lupa se queda donde estaba: solo un toque (menos de 12 px de recorrido, sin que el navegador cancele el puntero) la mueve.
- **Teclado:** la foto es enfocable y las flechas mueven la lupa. Cada fila de la lista es un botón (`aria-pressed`) que lleva la lupa hasta su elemento. Un aviso `aria-live` dice el elemento.

**Movimiento reducido:** la lupa salta sin muelle; sin entradas ni transiciones.

**El grabado del aro:** el texto (por defecto, el nombre del restaurante) en mayúsculas, repetido hasta dar la vuelta. Con una lente pequeña (radio menor de 60 px, como en un móvil) no se graba, porque las letras quedarían por debajo de 4 px.

**Reglas heredadas:**
- El motor no conoce platos, fotos, zonas ni textos: todo llega de `modules.loupe` y de la carta.
- Una pasada de `refresh` a la vez: doce cambios seguidos dejan una sola sección. Apagar el módulo lo retira todo.

## 4. Studio (pestaña «Lupa»)

**General:**
- publicar la sección;
- textos: antetítulo, titular, entradilla, aviso con ratón y aviso en móvil, título de la lista, enlace a la ficha y texto para cuando la lupa aún no ha tocado nada;
- la lupa: aumento (×1,5 a ×4), tamaño (% del lado corto de la foto), color del aro y grabado.

**Cada plato (una pestaña en la página):**
- nombre (vacío = el de la carta) y plato de la carta al que enlaza;
- foto (subir, Media Library o «Usar la de la carta») y la misma foto en alta (subir, Media Library o «Quitar»);
- una nota con el aumento real que da esa foto y, si se queda corta, de qué ancho tiene que ser la foto en alta;
- «Ver en la página ↗», subir y bajar, «Quitar plato»; «Añadir plato» (hasta 6).

**Cada elemento (hasta 8 por plato):**
- nombre, descripción y rasgos (separados por comas, hasta 4);
- su sitio en la foto: horizontal, vertical y radio, en %;
- **«Usar la posición de la lupa»:** se cierra el Studio, se lleva la lupa en la página hasta el elemento y, al volver, este botón lo coloca justo ahí;
- «Ver en la página ↗» (la lupa va hasta él), subir y bajar, «Quitar»;
- «Añadir elemento» lo pone donde está la lupa.

## 5. Dos restaurantes

| | LÚMINA (por defecto) | MAREA (`presets/MAREA-LOUPE.json`) |
|---|---|---|
| Sección | «Míralo de cerca» · «Lo que sólo se ve de cerca» | «Mira el arroz» · «El grano, de cerca» |
| Platos | Gamba roja salvaje, Alcachofa a la brasa y Presa ibérica (enlazados a la carta, con su foto) | Arroz seco de sepia (enlazado a la carta) y Arroz de vieiras (sin plato en la carta: se enseña igual, sin enlace) |
| Elementos | 4 por plato, sacados de los ingredientes de la carta | 4 por arroz: sepia, calamar, grano suelto, socarrat; vieira, gamba, grano, socarrat |
| Fotos | Las de la carta (850 px de ancho) | Fotos propias en `assets/loupe/`: 900 px y la misma en alta (unos 1450 px) |
| Aro | Dorado, grabado «LÚMINA» | Acero, grabado «MAREA · DÉNIA» |

**Las fotos de MAREA** salen de las dos fotos de paella recortadas que ya había en el repositorio (`assets/half-orbit/dishes-transparent/`, «ARROZ A BANDA» y «PAELLA CON VIERAS»), puestas sobre un fondo oscuro y exportadas a dos tamaños. Se descartó otra («arroz con pulpo y gamba») porque lleva la marca de agua de un tercero.

**Las zonas son una propuesta.** Están colocadas mirando cada foto, pero las tiene que revisar el restaurante en el Studio. En LÚMINA, los nombres y textos salen de los ingredientes de su carta; en MAREA, que es un restaurante de demostración, los textos son **de ejemplo**.

## 6. Guardado local, backend simulado y servicios reales

| Nivel | Qué hace |
|---|---|
| **Local** | La configuración (platos, zonas, textos, lupa) se guarda en el Project State del navegador; las fotos subidas, en la Media Library compartida. La posición de la lupa vive solo mientras la página está abierta. |
| **Simulado** | Este motor no envía nada. |
| **Real** | No hay servicios externos. |

## 7. Verificación

```
node tests/class37-loupe-e2e.mjs        → 58/58 CLASS37_LOUPE_PASS
node tests/record-loupe-video.mjs       → tests/video/loupe-desktop.mp4 · loupe-mobile.mp4 · loupe-marea-desktop.mp4
```

Lo que prueba:
- **el modelo:** platos y zonas desde la configuración, el aumento honesto, el fondo del cristal, qué zona hay bajo la lente, el margen de borde, el muelle y el grabado;
- que apagado no carga nada (ni sección, ni motor, ni estilos, ni fotos);
- **escritorio, con el ratón real:** sobre cada elemento, la lente lo nombra, la lista lo marca y despliega SU texto, y la marca de la foto se apaga; en un hueco, la lista no salta;
- **el cristal enseña la foto aumentada (píxeles):** el centro de la lente se compara con la foto de debajo recortada a 1/aumento y con la misma foto sin aumentar; se parece mucho a la primera y poco a la segunda (diferencia media de 1,4 frente a 40,5 en LÚMINA, y 4,7 frente a 52,1 con la foto en alta de MAREA);
- que al salir de la foto hacia la lista, la lupa no invade la columna de texto (sin el margen de borde, el aro llegaba 43 px dentro del texto: la prueba falla);
- las filas de la lista, el teclado (Intro y flechas), las pestañas y «Ver la ficha», que abre la ficha de ESE plato;
- **la foto en alta:** lejos de la pantalla no se descarga; al acercarse, se descarga una vez y la lente la usa, con más aumento que con la foto normal;
- **el móvil, con el dedo:** tocar el plato lleva la lupa; arrastrar la lupa la mueve sin desplazar la página; deslizar fuera de la lupa desplaza la página y no mueve la lupa; nada se sale de la pantalla;
- el movimiento reducido, la ráfaga de cambios y el apagado;
- el recorrido Studio → página → Preview real → recarga: titular, renombrar un elemento, «Añadir elemento», «Usar la posición de la lupa», subir una foto en alta (generada en la prueba al doble de tamaño), «Ver en la página» y pedir ×4 (la página da lo que permite la foto y el panel avisa);
- MAREA (sus arroces, textos, aro y grabado; el arroz que no está en la carta, sin enlace) y LÚMINA reimportada intacta.

**Repeticiones:** antes de añadir la comprobación del margen de borde, 57/57 tres veces seguidas con el sustituto de red de abajo y una sin él; con ella, 58/58 cuatro veces seguidas.

**Regresiones en esta rama (10/12/2026):**

| Prueba | Resultado |
|---|---|
| `scripts/class4-static-check.mjs` | pasa |
| `tests/project-model.mjs` | pasa |
| `tests/class21-unified-product-detail-e2e.mjs` | pasa |
| `tests/studio-real-preview-e2e.mjs` | pasa |
| `tests/class19-motion-library-e2e.mjs` | pasa |
| `tests/class26-anatomy-e2e.mjs` | 48/48, pasa |
| `tests/class20-modules-studio-integration-e2e.mjs` | falla, igual que en `main` (ver abajo) |

`class20` no pasa en `main@388e48a`: allí se para en la primera comprobación, porque el estado no tiene `modules`. En esta rama esa comprobación pasa (la Lupa añade `modules.loupe`, apagado) y la prueba se para después, en la pestaña «Módulos», que no llega a aparecer. Es lo mismo que le pasa a Bodega, y lo arregla la PR #68: en la rama de revisión conjunta, que ya lleva ese arreglo, se comprueba aparte.

**Nota sobre el entorno de esta verificación.** El contenedor no tiene acceso a `cdn.jsdelivr.net` (GSAP) ni a `cloudfront` (las fotos de los platos). Sin ellos, class19, class21 y studio-real-preview fallan **igual en `main@388e48a` que en esta rama**. Para compararlas, se han ejecutado sirviendo en local GSAP 3.13.0 (descargado de npm) y una foto del repositorio en lugar de las de cloudfront. Ese sustituto vive fuera del repositorio. La Lupa no depende de ninguno de los dos: también da 58/58 sin el sustituto. La CI de GitHub tiene red y no necesita nada de esto.

**CI:** `.github/workflows/class37-loupe.yml`. `class20` se ejecuta pero no bloquea: falla también en `main`, y la arregla la PR #68.

## 8. Límites

- **Aumento en escritorio con las fotos de LÚMINA:** son de 850 px y se ven a unos 630 px, así que la lupa da ×1,5, no el ×2,4 pedido (en el móvil sí llega a ×2,4). Es el límite honesto de esas fotos. Para más aumento hay que subir la misma foto en alta (unos 1500 px de ancho), y el Studio lo indica.
- **Zonas propuestas:** colocadas a ojo sobre cada foto; hay que revisarlas en el Studio.
- **Textos de MAREA de ejemplo** (restaurante de demostración).
- **Idiomas:** los nombres de los platos enlazados cambian a inglés; los textos de la Lupa y los nombres de los elementos no (solo hay un juego de textos por restaurante).
- **En el móvil**, la lista queda debajo de la foto: al pulsar un elemento de la lista, la lupa se mueve fuera de la vista. Se ve al volver a la foto, y la etiqueta sobre la lente dice dónde está.
- Hasta 6 platos y 8 elementos por plato.
