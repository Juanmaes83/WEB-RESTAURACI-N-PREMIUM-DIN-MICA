# Class 39 · Medidor

Un dial semicircular que enseña un atributo de cada plato (picante por defecto) y filtra la carta por intensidad. Al cambiar de plato o de filtro, la aguja, la cifra y la ficha corta pasan juntas al plato activo.

Rama `feature/medidor`. Sale de `feature/muro-carta` (PR #78) porque reutiliza la carta de MAREA (`m-01` a `m-06`) y sus fotos propias, que sólo existen en esa rama. Las pruebas con red y con recursos locales de la PR #77 vienen incluidas, porque el Muro ya parte de ellas.

## 1. Referencias

| Referencia | Observado | Inferido para restauración |
|---|---|---|
| Vídeo 093104 **MOLTEN** | Medidor semicircular de picante en Scoville. La aguja sube al cambiar de salsa y la cifra cambia con ella. Filtro por intensidad sobre la tienda. Carrito. | Un atributo numérico por plato, el mismo dial para cualquier atributo y los tramos del dial como filtro de la carta. El carrito ya es el Pedido (Class 32). |
| Vídeo 234831 **sprig** | Medidor de calorías al cambiar de sabor. | El atributo no es sólo el picante: el Studio elige atributo, escala y tramos. |

No se ve en las grabaciones, así que es decisión propia:
- el muelle exacto de la aguja (se pasa un poco y vuelve);
- que la aguja suba desde el mínimo cuando el dial entra en pantalla;
- el aviso «Valor de ejemplo»;
- «Sin dato».

## 2. Qué se reutiliza

- **La carta y sus id.** Los platos del medidor son los de `dishes`. Nombre, descripción, precio y foto salen de la carta, traducidos con `i18n`. El medidor no duplica platos.
- **La ficha compartida** (Class 21): «Ver la ficha» llama a `RestaurantProductDetail.open(id)`.
- **El Studio actual:** se añade una pestaña «Medidor» que escribe por `RestaurantStudioConfig.set` en `modules.meter`.
- **El cargador progresivo:** con el módulo apagado no se descarga nada.
- **El patrón de las clases anteriores:** modelo puro, motor y panel del Studio.

## 3. Arquitectura

| Archivo | Papel |
|---|---|
| `class39-meter-model.js` | Modelo puro (UMD, sin DOM). Normaliza `modules.meter` con la carta; escala, tramos, ángulo, tramo de un valor, filtro, recuentos, formato de la cifra y muelle. |
| `class39-meter-engine.js` | Sección `#meter` antes de «Visita»: dial SVG, aguja, lectura, ficha corta, filtros y tira de platos. `window.RestaurantMeter` (`refresh`, `select`, `filter`, `spot`, `state`). |
| `class39-meter-studio.js` | Pestaña «Medidor» del Studio. |
| `styles-v39.css` | Estilos. Hereda `--paper` e `--ink` de la marca. |
| `class4-config.js` | `RestaurantDefaults.modules.meter` de LÚMINA, apagado. |
| `class4-runtime-guard.js` | `loadMeter` y `loadMeterStudio`. |
| `presets/MAREA-MEDIDOR.json` | MAREA: su carta y el medidor encendido. |

**Datos** (`modules.meter`):
- `attribute {key, label, unit}`;
- `scale {min, max, step, decimals}`;
- `bands [{upTo, label}]`;
- `dial {cool, hot, ground, ink}`;
- `start`;
- `labels`;
- `values[clave del atributo][id del plato] = {v, demo}`.

Los valores van por atributo: al pasar de picante a curación no se reinterpretan los números. Al volver al picante, sus valores siguen ahí. La plantilla, eso sí, repone sus tramos.

**Reglas:**
- **La cifra es la lectura de la aguja.** Mientras gira, la cifra es el valor del ángulo, redondeado al paso. Al pararse, es el valor exacto del plato. Así nunca dicen cosas distintas.
- **Tramos.** Cada uno llega hasta su valor, incluido, y el último llega siempre al máximo.
- **Filtro.** Si deja fuera al plato activo, pasa a serlo el primero que queda. Un tramo sin platos no se puede elegir.
- **Sin valor.** El plato dice «Sin dato» y la aguja descansa en el mínimo, apagada. Si ningún plato tiene valor, la sección no se publica y el Studio lo avisa.
- **Valores de ejemplo.** Un valor con `demo: true` lleva «Valor de ejemplo» en la página.
- **Accesibilidad.** El dial es `role="meter"`, con su valor y su texto. La tira es un `radiogroup`: las flechas, Inicio y Fin cambian de plato y el foco va con él.
- **Móvil.** El orden es dial, filtros con la tira y ficha, de modo que al tocar un plato se ve subir la aguja.
- **Movimiento reducido.** La aguja y la cifra saltan, sin muelle.

## 4. Studio

La pestaña «Medidor» tiene estos controles:
- publicar la sección;
- antetítulo, titular y entradilla;
- **atributo** con plantilla: picante, curación, maduración, graduación o propio;
- nombre del atributo y unidad (vacía equivale a «de máximo»);
- **escala:** mínimo, máximo, paso y decimales;
- plato al abrir la página;
- colores frío, caliente, fondo y texto;
- **tramos:** hasta dónde llega cada uno y su nombre;
- **valor de cada plato:** el número (vacío es «Sin dato») y la casilla «Valor de ejemplo»;
- «Ver en el medidor ↗», que cierra el Studio y activa ese plato;
- los textos del medidor.

## 5. Medios

No hay imágenes nuevas: el medidor usa la foto de cada plato de la carta.
- LÚMINA: las fotos de su carta.
- MAREA: las de `assets/menu-wall/marea` (procedencia en su `PROVENANCE.json`).

No se ha usado generación ni se han gastado créditos.

**Valores de demostración.** Todo el picante de LÚMINA y de MAREA es de ejemplo (`demo: true`) y la página lo dice. En cada carta hay un plato sin valor a propósito, que enseña «Sin dato»: el postre en LÚMINA y el pescado de lonja en MAREA. Los precios y textos de MAREA siguen siendo de demostración, como en el Muro.

## 6. Verificación

`tests/class39-meter-e2e.mjs` compara la página con el modelo en cada cambio de plato y de filtro: aguja (estado y DOM), cifra, unidad, tramo, aviso de ejemplo, meter accesible, ficha corta y tira. La matriz es LÚMINA y MAREA por cuatro pasadas: ratón, teclado, móvil táctil y movimiento reducido.

Además comprueba:
- el modelo;
- que con el módulo apagado no se descarga nada;
- el encuadre;
- que, durante el giro, la cifra es la lectura de la aguja fotograma a fotograma;
- dos cambios seguidos (gana el último);
- «Sin dato»;
- un filtro y la ficha con el filtro puesto;
- el recorrido Studio → página → Preview real → recarga tras «Guardado»;
- el cambio de plantilla;
- que al apagarlo se retira.

```bash
node tests/class39-meter-e2e.mjs
```

```bash
node --import ./tests/support/local-resources.mjs tests/class39-meter-e2e.mjs
```

```bash
node tests/record-meter-video.mjs
```

Resultados: ver la PR y el documento de estado (sección 4.8), con el commit exacto.

Vídeos: `tests/video/meter-desktop.mp4`, `meter-mobile.mp4` y `meter-marea-desktop.mp4`. Capturas en `tests/screenshots/class39-meter/`.

## 7. Límites y pendientes

- Los valores de picante son de ejemplo: el restaurante los confirma o corrige en el Studio.
- Los textos del medidor no tienen versión en inglés; los nombres de los platos sí.
- **Escala logarítmica (13/12/2026).** `scale.type` admite `linear` (por defecto: los datos existentes no cambian) y `log`. La curva es log10(1+v), así que el 0 cabe; con un mínimo negativo vuelve a lineal. La plantilla **«Picante (Scoville)»** va de 0 a 3.000.000 SHU, con tramos Sin picante / Suave (≤2.500) / Medio (≤30.000) / Picante (≤300.000) / Extremo. Las cifras de 10.000 en adelante llevan separador de miles. Mientras gira la aguja, la cifra va a dos cifras significativas y, al pararse, da el valor exacto. En una escala logarítmica, el dial marca sólo los límites de los tramos. El Studio tiene un selector «Escala» (lineal o logarítmica). Prueba: 127/127 en red y en local.
- En una escala entera, la aguja de un valor que cierra tramo cae justo en el borde entre dos colores. Es correcto, porque el tramo incluye su límite.
