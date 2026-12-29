# Class 36 · Bodega

**Rama:** `feature/bodega`, creada desde `main@388e48a`. **PR en borrador**: fuera de Producción y sin fusionar.
**Clave de datos:** `modules.cellar`. **Apagado por defecto.**

La carta de vinos como una estantería en la pared del local:

- las botellas esperan en sus baldas, con la forma y el color de vidrio de su tipo (tinto, blanco, rosado, espumoso, generoso, dulce, cerveza);
- al pasar el ratón, la botella se levanta y dice su nombre;
- al sacarla, su **etiqueta sale de la propia botella y se despliega en la pared**, y una copa se llena con el color del vino;
- a la izquierda, el título: D.O., nombre, uva y precios;
- a la derecha, una ficha con el precio por copa y por botella, las notas, «Marida con» (los platos de la carta, que abren su ficha de Class 21), anterior / siguiente y «Volver a la estantería»;
- filtros por tipo, en el orden de la carta;
- sonido de sala opcional, generado en el navegador y apagado hasta que el cliente lo pulse.

La técnica de fondo sirve para cualquier pieza futura: **la interfaz se monta sobre una foto del propio restaurante**. Se marca en el Studio dónde están en la foto la pared y las baldas, y las botellas caen exactamente ahí a cualquier tamaño de pantalla.

## 1. Referencia: observado frente a inferido

| Fuente | Observado | Inferido para restauración |
|---|---|---|
| Prompt «Record Wall» (documento de prompts auditado el 10/12/2026) | Una interfaz pegada a una foto real de una sala, sobre un lienzo fijo de 1600×893 escalado a la pantalla. En la pared, 44 lomos de vinilos. Al pulsar uno, la funda sale y se despliega, el disco asoma y suena una música generada en el navegador. | La pared de discos es la bodega: cada lomo es una botella en su balda. La funda que se despliega es la **etiqueta**, y el disco que asoma, la **copa** que se llena con el color del vino. La música es un **murmullo de sala** con un tintineo de cristal al sacar una botella, opcional y apagado por defecto. El lienzo fijo sobre la foto es lo que permite usar una foto del propio local. |

No se ha copiado ni código ni imágenes: la técnica está reescrita. Las botellas se dibujan en SVG (o se usa una foto propia de la botella, si el restaurante la sube) y el sonido se sintetiza, sin archivos de audio.

**Por qué seis vinos en LÚMINA:** son los que la propia carta ya nombra en el maridaje de cada plato («Moscatel seco · Alicante DOP», «Brut nature rosé», «Fondillón-inspired vermouth», «Marina Alta white», «Monastrell · Alicante DOP», «Late-harvest Moscatel»). Cada vino va enlazado a su plato. No se ha inventado ningún vino.

## 2. Comparación con el código existente

- **Class 21 (ficha compartida):** «Marida con» abre la ficha del plato con `RestaurantProductDetail.open(id)`. Escape cierra primero la ficha del plato; la botella sigue fuera.
- **Carta:** los platos que se pueden enlazar son los de la carta, encendidos. Un id que no existe o un plato apagado se descarta, y los nombres salen traducidos con `i18n`.
- **Media Library:** la foto del local y las fotos propias de las botellas se guardan en la Media Library compartida (`project/cellar/<marca>`), igual que en las otras clases.
- **Class 32 (Pedido):** no se conecta. Los vinos no están en el catálogo del Pedido; ver «Límites».
- **Lienzo fijo:** es nuevo en el repositorio. Lo calcula el modelo (`cover`, `visible`, `wallBox`, `shelf`), sin DOM, y se puede probar aparte.

## 3. Arquitectura

| Archivo | Papel |
|---|---|
| `class36-cellar-model.js` | Modelo puro: tipos (forma, vidrio y líquido), vinos desde la configuración (ids únicos, platos que existen, tinta de la etiqueta según su color), escena saneada (pared dentro de la foto, baldas enderezadas, ordenadas y sin las demasiado cortas), y la geometría del lienzo: `cover`, `visible`, `wallBox` y `shelf`. |
| `class36-cellar-engine.js` | La sección, antes de «Visita»: escena, baldas, botellas, sacar y devolver (WAAPI), filtros, teclado, foco, sonido y `state()` para las pruebas. |
| `class36-cellar-studio.js` | Pestaña «Bodega» del Studio. |
| `styles-v36.css` | Estilos. Heredan `--accent`, `--ink`, `--paper` y la serif del sitio. |
| `class4-runtime-guard.js` | Carga progresiva: con el módulo apagado no se descarga nada. |
| `class4-config.js` | Valores de LÚMINA. |
| `presets/MAREA-CELLAR.json` | Configuración de MAREA. |

**El lienzo:**
- 1600 unidades de ancho. El alto sale de la proporción de la foto del local (`1600 × alto / ancho`) o, sin foto, de `scene.aspect`.
- Se escala para **cubrir** la sección, como `object-fit: cover`: en 16:9 se ve entero; en un móvil se recorta por los lados, centrado.
- La pared y las baldas se guardan en **fracciones de la foto**, de modo que con la foto subida caen sobre lo que la foto enseña. La prueba lo mide en píxeles a cuatro tamaños de pantalla.
- Solo se usa la parte de la pared y de las baldas que queda a la vista. Si las botellas no caben en lo visible, se estrechan hasta un mínimo. Con más baldas, se reparten de arriba abajo.

**La composición con una botella fuera:**
- **Pared ancha** (1100 unidades o más): tres columnas que no se cruzan. A la izquierda, el título; en el centro, la etiqueta y la copa; a la derecha, la ficha.
- **Pared estrecha** (menos de 1100, móvil o tablet en vertical): todo apilado. Arriba, la etiqueta con la copa; debajo, el título; abajo, la ficha. Los filtros se ocultan mientras hay una botella fuera.
- La prueba saca **cada** vino a cinco tamaños (de 1920×1080 a 820×1180), y también los de MAREA, y comprueba que etiqueta, copa, título, ficha y filtros quedan dentro de la pared y sin pisarse.

**Reglas:**
- El motor no conoce vinos, platos, textos ni escena: todo llega de `modules.cellar` y de la carta.
- Doce cambios seguidos dejan una sola sección. Apagar el módulo lo retira todo.
- Si la animación no termina (pestaña en segundo plano), la etiqueta se da por llegada a los 1000 ms.

**Accesibilidad:**
- Cada botella es un botón («Sacar Moscatel seco»). Los filtros llevan `aria-pressed`.
- Al sacar una botella, el foco va al nombre del vino. Escape (o un clic en la etiqueta, o «Volver») la devuelve y el foco vuelve a esa botella.
- ← y → recorren la balda, y con un filtro puesto, solo los vinos de ese tipo. Intro sobre una botella la saca.
- Un aviso `aria-live` dice el vino sacado.

**Movimiento reducido:** sin animaciones; la etiqueta aparece desplegada al momento.

**Sonido:** apagado por defecto. Con `sound.enabled`, aparece el botón «Sonido». El audio (`AudioContext`) **no se crea hasta pulsarlo**: un murmullo grave de sala y, con él encendido, un tintineo de cristal al sacar una botella. Otra pulsación lo para.

## 4. Studio (pestaña «Bodega»)

**General:**
- publicar la sección;
- textos: antetítulo, titular, entradilla, recuento («{n} vinos en la carta»), aviso sobre la balda, botón para devolverla, nombre del precio por copa y por botella, y texto de «Marida con»;
- sonido de sala (sí o no).

**La escena:**
- «Subir foto del local» o elegirla en la Media Library; «Quitar la foto (pared dibujada)»;
- la pared en % de la foto (x, y, ancho y alto) y cada balda (desde, hasta y altura);
- «Añadir balda» (hasta 3) y «Quitar balda»;
- «Marcar en la página ↗»: cierra el Studio y dibuja encima la pared y las baldas, para encajarlas sobre la foto;
- sin foto: color de la pared (también decide si el texto va claro u oscuro), de las baldas y de acento, la luz sobre las baldas y el alto de las botellas.

**Cada vino:**
- nombre, tipo, D.O., añada, uva y notas;
- precio por copa y por botella (texto libre: «€7», «7 €»);
- color de la etiqueta (la tinta se elige sola: clara sobre etiqueta oscura y oscura sobre clara);
- foto propia de la botella (subir, Media Library o «Usar la botella dibujada»);
- con qué platos de la carta marida (hasta 4);
- subir y bajar, «Quitar vino», y «Ver en la página ↗», que saca esa botella;
- «Añadir vino» (hasta 24).

## 5. Dos restaurantes

| | LÚMINA (por defecto) | MAREA (`presets/MAREA-CELLAR.json`) |
|---|---|---|
| Sección | «La bodega» · «Cada plato, su copa» | «Para beber» · «La barra» |
| Bebidas | Los 6 vinos del maridaje de su carta: 2 blancos, espumoso, generoso, tinto y dulce, cada uno con su plato | 3 botellas, una por plato: blanco mediterráneo, **cerveza artesana seca** (botella y vaso de cerveza) y moscatel seco |
| Pared | Madera oscura, balda de nogal y acento dorado | Azul noche, balda azul pizarra y acento cobre |
| Sonido | Sin sonido | Con el botón «Sonido» (murmullo de barra) |
| Textos | «Volver a la estantería», «Todos» | «A la barra», «Todo», «{n} botellas» |

**Precios de LÚMINA:** son **de ejemplo** (por copa de 6 a 8 € y por botella de 28 a 38 €). Hay que sustituirlos por los reales desde el Studio.
**Foto del local:** en el repositorio no hay ninguna foto de la sala de LÚMINA ni de MAREA. Por eso la pared y la balda se dibujan con los colores de cada restaurante. La técnica de la foto se prueba con una imagen generada en la propia prueba.

## 6. Guardado local, backend simulado y servicios reales

| Nivel | Qué hace |
|---|---|
| **Local** | La configuración (vinos, precios, escena) se guarda en el Project State del navegador; la foto del local y las de las botellas, en la Media Library compartida. La botella sacada y el filtro viven solo mientras la página está abierta. |
| **Simulado** | Este motor no envía nada. |
| **Real** | No hay servicios externos. El sonido se genera en el navegador, sin descargar nada. |

## 7. Verificación

```
node tests/class36-cellar-e2e.mjs        → 67/67 CLASS36_CELLAR_PASS
node tests/record-cellar-video.mjs       → tests/video/cellar-desktop.mp4 · cellar-mobile.mp4 · cellar-marea-desktop.mp4
```

Lo que prueba:
- **el modelo:** vinos de la configuración, el tipo decide forma y vidrio, la tinta de la etiqueta, la escena saneada (una balda escrita al revés se endereza en vez de perderse) y la geometría del lienzo;
- que apagado no carga nada (ni sección, ni motor, ni estilos);
- **escritorio, con el ratón real:** las botellas son las de la configuración (la prueba no conoce ningún id); pasar por encima la levanta y dice su nombre; un clic la saca: la etiqueta sale de la botella y se despliega (cambian los píxeles), la copa se llena, y el título y la ficha dicen SUS datos; «Marida con» abre la ficha de ESE plato; ← y →; Escape y el foco; filtros (en el orden de la carta); Intro;
- **composición:** con cada vino fuera, a cinco tamaños de pantalla y en MAREA, nada se pisa ni se sale de la pared;
- **la técnica de la foto:** se sube en el Studio una foto generada en la prueba (pared magenta, balda cian) y se marcan pared y balda; a 1440×900, 1280×720, 1920×1080 y 390×844, la pared cae sobre el magenta y los pies de las botellas, sobre el cian. El cian se reconoce por su tono, porque la sombra de contacto de cada botella oscurece la balda justo bajo el pie;
- el móvil, con el dedo: pared estrecha, todo dentro de la pantalla y sin pisarse;
- el movimiento reducido;
- la ráfaga de cambios y el apagado;
- el recorrido Studio → página → Preview real → recarga: renombrar, cambiar tipo y maridaje, añadir vino y balda;
- MAREA (su cerveza, sus textos y colores, y el sonido que no existe hasta pulsarlo), y LÚMINA reimportada intacta.

**Regresiones en esta rama (10/12/2026):**

| Prueba | Resultado |
|---|---|
| `scripts/class4-static-check.mjs` | pasa |
| `tests/project-model.mjs` | pasa |
| `tests/class21-unified-product-detail-e2e.mjs` | pasa |
| `tests/studio-real-preview-e2e.mjs` | pasa |
| `tests/class19-motion-library-e2e.mjs` | pasa |
| `tests/class26-anatomy-e2e.mjs` | 48/48, pasa |

**Nota sobre el entorno de esta verificación.** El contenedor en el que se ha probado no tiene acceso a `cdn.jsdelivr.net` (GSAP) ni a `cloudfront` (las fotos de los platos). Sin ellos, class19, class21 y studio-real-preview fallan **igual en `main@388e48a` que en esta rama**: «gsap is not defined» y esperas que se agotan. Para tener una comparación válida, se han ejecutado las seis en las dos ramas sirviendo en local GSAP 3.13.0 (descargado de npm) y una foto del repositorio en lugar de las de cloudfront. Ese sustituto vive fuera del repositorio. Con él, todas pasan en `main` y en `feature/bodega`, y la Bodega también da 67/67. La CI de GitHub tiene red y no necesita nada de esto.

**CI:** `.github/workflows/class36-cellar.yml`. `class20` se ejecuta pero no bloquea: falla también en `main`, y la arregla la PR #68.

## 8. Límites

- **Precios de ejemplo** en LÚMINA: hay que cambiarlos por los reales en el Studio antes de publicar.
- **Sin foto del local:** en el repositorio no hay ninguna foto de la sala. Con una foto, la escena se encaja en el Studio con «Marcar en la página».
- **Sin Pedido:** los vinos no se pueden añadir a la bolsa de Class 32, porque no están en su catálogo. Hacerlo pide que el Pedido acepte productos que no son platos.
- **Idiomas:** los nombres de los platos de «Marida con» sí cambian a inglés; los textos y los vinos de la Bodega no (solo hay un juego de textos por restaurante).
- Hasta 300 vinos (29/12; antes 24) y 3 baldas. Con más de 24, la estantería va por tramos.
- El sonido es un ambiente de sala, no una música: el de la referencia era una pieza musical por disco, y aquí no tiene sentido una por vino.

## Actualización 13/12/2026 · la cerveza de MAREA con foto

La cerveza de MAREA salía dibujada: no había foto de botella de cerveza en la biblioteca. Con el «sí» del usuario se generó `assets/biblioteca/bodega/botella-cerveza.webp` (DEMO, Nano Banana 2 `nano_banana_flash`, mismo estilo de prompt que las otras siete botellas). Su procedencia está en `_procedencia/manifiesto-plan.json` y `trabajos.json`, y se regeneraron el catálogo y `bodega/PROVENANCE.md`. `class36-cellar-model.js` asigna ahora la foto al tipo `cerveza`. El recorte del fondo se hizo con un método local sin modelo, porque en esta máquina no hay rembg ni OpenCV: está descrito en `trabajos.json`. Prueba nueva en `tests/class36-cellar-e2e.mjs`: falla sin el cambio y pasa con él.

## Pedido (13/12/2026)

Con el Pedido (Class 32) publicado, la ficha del vino lleva «Añadir» junto al precio de la copa y al de la botella. El texto del botón se cambia en `labels.add` y su descripción accesible en `labels.addAria` (`{serving}`, `{name}`). Detalle en `docs/CLASS-32-ORDER.md`, «Bebidas de la Bodega».

