# Class 38 · Muro de la carta

**Rama:** `feature/muro-carta`, creada desde `main@388e48a` con `test/recursos-locales` (7ba32df) incorporada. **PR en borrador**: fuera de Producción y sin fusionar.
**Clave de datos:** `modules.menuWall`. **Apagado por defecto.**

Toda la carta en un muro que no se acaba:

- los platos, recortados y vistos desde arriba, en una rejilla sobre el papel de la marca;
- se arrastra **una fila** a izquierda o derecha, o **una columna** arriba o abajo, y la línea da la vuelta sin fin;
- al soltar con impulso, la línea sigue y se asienta en el plato más cercano;
- al pasar el ratón por un plato cambia a **su segunda vista** (la comida sola, o el plato a tres cuartos) y sale una **etiqueta blanca** con nombre y precio;
- un clic (sin arrastre) abre **la ficha compartida** del plato (Class 21), y desde ella se añade al Pedido (Class 32) si está publicado.

## 1. Referencia: observado frente a inferido

| Fuente | Observado | Inferido para restauración |
|---|---|---|
| street-drop / OFFFORM (sección 3 de `docs/ESTADO-MOTORES-Y-PENDIENTES.md`) | Muro infinito de looks que se arrastra por filas y columnas. Al pasar, la foto cambia y sale una etiqueta. Al elegir un look, vuela a un escenario con talla y «Añadir». | El look es **el plato**. El escenario con «Añadir» ya existe: es la ficha compartida, con los extras y «Añadir al pedido» de Class 32. No se ha hecho un escenario propio. |

**Inferido, no observado:**
- El impulso al soltar, el muelle de asentamiento y que empezar a arrastrar en el otro eje devuelva antes la línea que se movía.
- El comportamiento táctil: en el móvil solo se captura el arrastre **horizontal**; el vertical desplaza la página y un toque abre la ficha.
- El teclado (flechas) y el movimiento reducido.

No se ha copiado ni código ni imágenes.

## 2. Comparación con el código existente

- **Class 31 (Cinta):** la carta también desfila, pero sola y en una dirección, guiada por el scroll. El Muro es para **buscar** con la mano en dos ejes. No comparten código.
- **Class 28 (Carta sincronizada):** el preset de MAREA parte de su catálogo (almejas, pulpo, calamar) y de sus recortes.
- **Class 21 (ficha compartida):** el clic llama a `RestaurantProductDetail.open(dishId)`. Un plato del muro sin plato de la carta detrás se enseña, pero no abre nada.
- **Class 32 (Pedido):** el Muro no tiene botón propio de añadir. Lo hace la ficha, como en el resto de la web.
- **Media Library:** las fotos subidas se guardan en `project/menu-wall/<marca>`.

## 3. Arquitectura

| Archivo | Papel |
|---|---|
| `class38-menu-wall-model.js` | Modelo puro (UMD): platos desde la configuración (`normalize`), el orden inicial sin vecinos repetidos (`arrange`), rotar filas y columnas, la posición con su copia en el borde (`place`), el muelle, el lanzamiento (`landing`), la velocidad de los últimos 100 ms, el eje del gesto y el lado de la etiqueta. |
| `class38-menu-wall-engine.js` | La sección, antes de «Visita»: rejilla, arrastre, lanzamiento, hover y etiqueta, teclado, táctil y `state()` para las pruebas. |
| `class38-menu-wall-studio.js` | Pestaña «Muro» del Studio. |
| `styles-v38.css` | Estilos. El fondo y la tinta heredan `--paper` e `--ink` de la marca si no se eligen otros. |
| `class4-runtime-guard.js` | Carga progresiva: con el módulo apagado no se descarga nada. |
| `class4-config.js` | Valores de LÚMINA (`enabled:false`). |
| `presets/MAREA-MENU-WALL.json` · `assets/menu-wall/` | Configuración y fotos. |
| `scripts/build-menu-wall-lumina-plates.py` | Recorta los platos de LÚMINA (ver 5). |

**El muro es un toro.** Cada fila y cada columna da la vuelta. Para que no se vean huecos, cada posición tiene la figura y **una copia** que aparece por el borde contrario mientras la línea se mueve. Al asentarse, la línea se **consolida**: se rotan los nodos, no las fotos, así que ninguna imagen se vuelve a descargar ni parpadea.

**El orden inicial** repite la carta en orden de lectura sin que dos vecinos sean el mismo plato, tampoco en las costuras. Con 3 platos o más siempre hay solución (comprobado para 3 a 24 platos, 1 a 6 filas y 2 a 12 columnas).

**El arrastre:**
- empieza a partir de 6 px; el eje dominante decide si es fila o columna;
- mientras se sujeta, la línea sigue al puntero con un muelle rígido;
- al soltar, la velocidad de los últimos 100 ms proyecta dónde acabaría (la velocidad se limita a 14 platos por segundo, así que un lanzamiento avanza como mucho unos 3 platos más) y un muelle blando la lleva al plato más cercano;
- empezar en el otro eje termina antes la línea que se movía;
- mientras algo se mueve no hay hover ni etiqueta, y un clic justo después de arrastrar no abre la ficha.

**Hover y etiqueta:**
- la segunda vista se descarga en diferido: cuando la sección está a menos de 500 px de la pantalla, o al primer hover;
- la etiqueta lleva nombre y precio (el precio se puede ocultar); en la última columna visible se gira hacia la izquierda para no salirse;
- en el móvil y con puntero grueso no hay etiqueta: el toque abre la ficha.

**Encuadre:** en escritorio se ven todas las columnas si cada plato puede medir al menos 128 px (si no, las que quepan, nunca menos de 3); en el móvil, unas 3,15 por fila, para que se vea que la fila sigue.

**Teclado:** cada plato es un botón. Las flechas izquierda y derecha mueven su fila; arriba y abajo, su columna; el foco sigue al plato. Intro abre la ficha.

**Movimiento reducido:** las líneas saltan sin animación y sin transiciones.

**Reglas heredadas:**
- El motor no conoce platos ni fotos: todo llega de `modules.menuWall` y de la carta. Sin lista propia, el muro es la carta entera con sus fotos.
- Los nombres de los platos enlazados cambian de idioma con la web (`i18n.<lang>.dishes`).
- Una pasada de `refresh` a la vez: muchos cambios seguidos dejan una sola sección. Apagar el módulo lo retira todo.

## 4. Studio (pestaña «Muro»)

- publicar la sección;
- textos: antetítulo, titular, entradilla, aviso con ratón y aviso en el móvil, texto accesible de «abrir»;
- la rejilla: filas (1 a 6) y columnas (2 a 12);
- colores: fondo, tinta y etiqueta, cada uno con «Usar el de la marca»; mostrar u ocultar el precio;
- **cada plato:** nombre, precio y plato de la carta al que enlaza; la vista frontal y la segunda vista (subir, Media Library o quitar); «Ver en el muro ↗» (cierra el Studio, lleva la página al plato y lo marca); subir, bajar y quitar; «Añadir plato» (hasta 24);
- sin lista propia, «Personalizar los platos del muro» copia la carta en una lista propia para poder editarla.

## 5. Medios

| Marca | Vista frontal (reposo) | Segunda vista (hover) | Origen |
|---|---|---|---|
| LÚMINA (por defecto) | `assets/menu-wall/lumina/dish-0N-plato.webp` | `assets/depth-carousel/dish-0N-food.webp` | Propio. La frontal es un recorte de la foto completa de la carta (`dishes[].image`) |
| MAREA (preset) | `assets/menu-wall/marea/<plato>.webp` | `assets/menu-wall/marea/<plato>-tres-cuartos.webp` | Frontales propias copiadas; segundas vistas **generadas para la demo** |

- **Cambio sobre el traspaso:** la dirección de arte pedía usar `depth-carousel/dish-0N.webp` tal cual. Esas fotos llevan pegado un halo gris alrededor del plato, que sobre el papel del muro se ve como una mancha. Se han recortado con `scripts/build-menu-wall-lumina-plates.py` (reproducible: da los mismos bytes). La procedencia está en `assets/menu-wall/lumina/PROVENANCE.json`. No se ha generado nada para LÚMINA.
- **Arreglo del 10/12/2026 (recortes v2):** la capa `depth-carousel/dish-0N.webp` es el plato **sin la comida** (el carrusel pinta la comida en `dish-0N-food.webp`), así que los recortes v1 tenían agujeros transparentes en la comida: entre el 28 % y el 44 % del centro del plato dejaba ver el fondo del muro. Se detectó al preparar Luz rasante (Class 40). Los recortes v2 parten de la foto completa de cada plato (la misma de la carta) y tienen el centro 100 % opaco. Procedencia y sha256 actualizados en `PROVENANCE.json`.
- **MAREA:** las seis vistas a tres cuartos se generaron con Higgsfield · Nano Banana 3 (3 créditos en total). Prompt, parámetros, referencia, URL y sha256 de cada una están en `assets/menu-wall/marea/PROVENANCE.json`. Son **de demostración**: no son fotos de un restaurante real.
- **Precios y textos de MAREA:** todos son **de demostración**: los precios, y la historia, elaboración y nota de cada plato (lo dicen el antetítulo del preset y su bloque `demo`).

**Aviso previo, no corregido aquí:** los presets MAREA-ORDER, CONVEYOR y CLASS06 reutilizan fotos de LÚMINA con otros nombres. Por ejemplo, «Arroz seco de sepia» enseña la lubina. El Muro de MAREA no usa esas fotos.

## 6. Guardado local, backend simulado y servicios reales

| Nivel | Qué hace |
|---|---|
| **Local** | La configuración se guarda en el Project State del navegador; las fotos subidas, en la Media Library compartida. La posición del muro vive solo mientras la página está abierta. |
| **Simulado** | Este motor no envía nada. |
| **Real** | No hay servicios externos. |

## 7. Verificación

```
node tests/class38-menu-wall-e2e.mjs
node --import ./tests/support/local-resources.mjs tests/class38-menu-wall-e2e.mjs
node tests/record-menu-wall-video.mjs   → tests/video/menu-wall-desktop.mp4 · menu-wall-mobile.mp4 · menu-wall-marea-desktop.mp4
```

Lo que prueba (53 comprobaciones; 54 en la rama de revisión, donde se suma el Pedido):
- **el modelo:** `normalize`, el orden sin vecinos repetidos, rotar, la copia en el borde, el muelle, el lanzamiento, la velocidad y el lado de la etiqueta;
- que apagado no carga nada (ni sección, ni motor, ni estilos);
- **escritorio, con el ratón real:** hover con la segunda vista y la etiqueta en su lado; durante el arrastre no quedan huecos en el borde; fila arrastrada despacio dos platos, columna uno, lanzamiento de dos o más; arrastrar en el otro eje; el clic abre la ficha de ESE plato y no la abre después de arrastrar; flechas e Intro;
- **el móvil, con el dedo (CDP):** encuadre de unas 3,15 figuras por fila, deslizar en horizontal mueve la fila, en vertical desplaza la página, y el toque abre la ficha;
- el movimiento reducido, la ráfaga de cambios y el apagado;
- **el Studio:** la pestaña aparece una vez; titular, nombre de un plato, filas y precio; subir una segunda vista (queda en `project/menu-wall/`); «Ver en el muro»; la Preview real; la recarga tras «Guardado»;
- **MAREA:** fondo arena, sus seis platos con precio, segunda vista a tres cuartos, ninguna foto de LÚMINA, el clic abre su ficha **con su historia, elaboración y nota** (con el preset anterior, que no las traía, la prueba falla), el Pedido dentro de la ficha si está cargado, y LÚMINA reimportada intacta.

Las capturas quedan en `tests/screenshots/class38-menu-wall/` y el informe, con el modo y el commit, en `report.json`.

**Resultados (10/12/2026, Playwright 1.63.0 con el Chromium del contenedor; la CI usa 1.55.0).** Una prueba detrás de otra.

| Prueba | Commit | Con red | Con recursos locales |
|---|---|---|---|
| `tests/class38-menu-wall-e2e.mjs` | `6bb8636` | 53/53 `CLASS38_MENU_WALL_PASS` | 53/53 (GSAP 32 · fotos 180 · fuentes 8 · sin fixture 0) |
| `tests/project-model.mjs` | `ddd7840` | pasa | pasa |
| `tests/class21-unified-product-detail-e2e.mjs` | `ddd7840` | `PRODUCT_DETAIL_PASS` | pasa (GSAP 25 · fotos 54 · fuentes 8 · sin fixture 0) |
| `tests/studio-real-preview-e2e.mjs` | `ddd7840` | `STUDIO_REAL_PREVIEW_PASS` | pasa (GSAP 8 · fotos 182 · fuentes 2 · sin fixture 0) |
| `tests/class20-modules-studio-integration-e2e.mjs` | `ddd7840` | falla en la pestaña «Módulos», igual que en `main` | igual |

Entre `ddd7840` y `6bb8636` solo cambian la prueba del Muro (Pedido, encuadre de las capturas y textos de la ficha) y los textos de `presets/MAREA-MENU-WALL.json`, que las regresiones no cargan; sus resultados siguen valiendo.

`class20` no pasa en `main@388e48a`; aquí se para después, esperando `.studio-nav [data-panel="modules"]`. Lo arregla la PR #68, que ya está en la rama de revisión conjunta.

**CI:** `.github/workflows/class38-menu-wall.yml`, con red y con recursos locales, una prueba detrás de otra. `class20` se ejecuta pero no bloquea: falla también en `main`, y la arregla la PR #68.

## 8. Límites

- **Fotos de MAREA generadas** y precios de demostración: para un cliente real hacen falta sus fotos (frontal cenital recortada y una segunda vista por plato).
- **Hasta 24 platos.** Con 2 platos y filas o columnas impares, algún vecino se repite (no hay otra forma).
- **Textos del Muro en un solo idioma:** los nombres de los platos enlazados se traducen; el titular y los avisos, no (un juego de textos por restaurante, como en las otras clases).
- **Sin etiqueta en el móvil:** el nombre se ve en la ficha al tocar.
