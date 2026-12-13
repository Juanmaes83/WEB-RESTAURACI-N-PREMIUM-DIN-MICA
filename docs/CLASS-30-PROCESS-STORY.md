# CLASS 30 — Relato de proceso

Estado: **experimento en rama** (`feature/relato-proceso`, PR en borrador). No está en
`main` ni en Producción. Apagado por defecto (`modules.processStory.enabled:false`).

## 1. La referencia, desmontada

`Grabación 2026-12-09 204927.mp4` (rama `archive/referencias-video-2026-12-09`).
Dura 17,4 s y muestra el proceso de un croissant en 6 etapas numeradas.

| | Observado | Inferido → cómo se reconstruye |
|---|---|---|
| Etapas | 01 mantequilla y huevo sobre un bol → bol con huevo → masa en el bol → formado → horno → servido; número grande abajo a la izquierda y raíl de puntos a la derecha | Lista de etapas con su foto, su texto y su número; el raíl navega |
| Continuidad | El bol de cristal **no se mueve** entre 01, 02 y 03, aunque su contenido cambie | Cada etapa es **otra foto**. La continuidad la da el **registro**: el sujeto cae en el mismo punto y al mismo tamaño |
| Luz | La etapa de horno (~0:10) pasa a una luz oscura y cálida; después se vuelve al crema | La luz es un dato **por etapa** que se interpola con el scroll |
| Cambio | Fundido corto entre fotos, con el sujeto quieto | Fundido de placa a placa: fondo y foto de cada etapa a la vez |

Lo nuevo frente a lo que ya existe: **las piezas no se separan**. Class 27, el emplatado
por etapas de BAAN (PR #64), mueve recortes que siguen siendo los mismos. Aquí cada etapa
es una foto completa, que es lo que un restaurante suele tener, y la continuidad sale del
registro y de la luz.

## 2. Frente a los motores existentes

| Motor | Qué resuelve | Por qué no basta aquí |
|---|---|---|
| Class 27 · emplatado por etapas (PR #64) | Las mismas piezas recortadas viajan entre estados | Exige recortes; aquí el sujeto **cambia de estado** (masa → horneado) y no hay piezas comunes |
| Class 9 · Anchor Scenes | Una escena maestra por producto, con cambio entre productos | Elige entre productos; no cuenta etapas ni mantiene un sujeto registrado |
| Class 14 · Scroll Traveler | Un objeto que viaja entre secciones | Es un solo medio que se desplaza; no cambia de foto ni de luz |
| Class 26 · Anatomy Theater | Despiece en capas de un plato | Capas del mismo instante, no el proceso en el tiempo |

### Las otras tres referencias de la tanda: cubiertas por motores existentes

| Grabación | Qué se ve | Motor que ya lo cubre | Hueco, si lo hay |
|---|---|---|---|
| 20:48:32 · SCOOP | Bol fijo que recibe plátano, granola, frutos rojos y miel; fondo y titular por capítulo | Class 27 (piezas que llegan a un estado) + Class 26 (capas) | El color de fondo por capítulo ya lo da Class 27 por estado; no justifica un motor nuevo |
| 20:50:15 · Nocturne | Lata y vaso estables; cambian luz, ingredientes flotantes, nombre y texto; vecinos desenfocados a los lados | Class 8 · Depth Carousel | Los ingredientes flotantes por producto: sería una capa decorativa del carrusel, no un motor |
| 21:21:25 · Gelato Lab | Sabores en un arco; el activo gana escala; el fondo cambia por sabor | Class 24 · Half Orbit Selector | Ninguno estructural: arco, escala y fondo por selección ya existen |

## 3. Arquitectura

```
modules.processStory = {enabled, eyebrow, title, cta:{label, href},
  stages:[{id, kicker, title, text, image:{src, ref?, content?:{x0,y0,x1,y1}}, anchor:{x,y,size}, bg, ink, light:{warmth,exposure,vignette}}],
  frame:{desktop:{x,y,size}, mobile:{x,y,size}},
  motion:{register, push, feather}}
            │
            ▼
class30-process-story-model.js   PURO
                                 · progreso → tramo k, avance t, mezcla e
                                 · colocación con registro; vista que cede al área segura
                                 · luz interpolada → capas
class30-process-story-engine.js  sección sticky
                                 · una PLACA por etapa (su fondo + su foto), fundido placa a placa
                                 · luz: brillo/saturación + velo cálido/frío (soft-light) + viñeta
class30-process-story-studio.js  pestaña «Proceso»
```

**Registro.** `anchor` dice dónde está el protagonista en la foto: el centro y la anchura,
en fracciones de la imagen. La foto se escala para que esa anchura mida
`frame.size × lado corto del escenario`, y se desplaza para que el centro caiga en
`frame`. A mitad del cambio, la «respiración» (`push`) escala la escena alrededor de
ese punto, así que el protagonista no se mueve.

**Área segura y cámara (2026-12-11).** El registro a secas ampliaba la foto de la etapa
01 ×1,35 (la carne mide `anchor.size` 0,175 de la foto) y dejaba fuera de cuadro el pan, el
tomate y el queso; el raíl 01–05 tapaba la foto. Ahora:
- el motor mide en el DOM un **área segura**: el escenario sin la columna de texto (y la
  cabecera), sin el raíl y sin las barras fijas del sitio (`.topbar` arriba,
  `.mobile-actions` abajo en móvil); en móvil descuenta la copia más alta de todas las
  etapas, para que el área no cambie al pasar de una a otra;
- cada foto ORIGINAL declara la caja de todo lo que enseña (`image.content`, la escribe
  `scripts/process-story/build-assets.py`). Una foto subida desde el Studio (`ref`) no la
  hereda: entonces cuenta sólo el protagonista;
- cada etapa tiene su **vista** (punto y anchura del protagonista en pantalla): la del
  encuadre si su caja cabe en el área segura; si no, la vista cede: encoge lo justo y
  se desplaza lo mínimo. En LÚMINA sólo cede la 01 (×0,73 en escritorio 1440×900; en
  móvil también la 04, ×0,90);
- entre etapas la **cámara** se interpola de una vista a otra con la misma mezcla del
  fundido, y las dos fotos se colocan con esa misma cámara: siguen registradas entre sí
  mientras la escena se mueve;
- el contador «01 / 05» va con el texto de la etapa (antes, un «01» gigante suelto en la
  esquina), y el raíl tiene su propio fondo; en móvil sube por encima de la barra fija de
  accesos, que antes lo tapaba.

**Fotos de LÚMINA (2026-12-11).** El tomate va en rodajas redondas de hamburguesa y la
cebolla en aros sueltos (capas DEMO de Nano Banana 2.1, recortadas en local con
`scripts/process-story/cutout-sources.py`, procedencia en
`assets/process-story/sources/PROVENANCE.json`). La 04 se monta en el orden de la 05:
pan con salsa → carne → queso → tomate → cebolla → lechuga, sin tapa.
`assets/anatomy` no se toca.

**Placas.** Si una foto pequeña se fundiera sobre la anterior, su borde difuminado se
vería como un óvalo. Por eso cada etapa es una placa a pantalla completa con su color de
fondo y la foto dentro.

**Luz.** Calidez −1…1 (frío ↔ fuego), exposición −1…1 y viñeta 0…1. Se interpolan entre
la etapa de salida y la de llegada con la misma mezcla que el fundido.

**Dónde viven los datos.** En `modules.processStory`, la misma lección que en Class 29:
fuera de `modules`, el Project State descarta las claves que no conoce. LÚMINA trae su
contenido en `RestaurantDefaults.modules.processStory`.

**CTA.** El botón de la última etapa, si no tiene enlace, abre la reserva del propio
sitio: el mismo flujo que «Reservar».

### Controles del Studio (pestaña «Proceso»)

| Decisión de diseño | Control |
|---|---|
| Publicar | casilla |
| Mantener el sujeto quieto, o mostrar las fotos como galería | casilla «registro» |
| Dónde vive el sujeto en pantalla | encuadre H/V/tamaño, escritorio y móvil por separado |
| Cuánto «respira» el cambio | deslizador `push` |
| Cómo se funden los bordes de una foto que no llena | deslizador `feather` |
| Por etapa | antetítulo, titular, texto, fondo, color de texto, **luz** (calidez, exposición, viñeta), foto (subir / Media Library / restaurar), **registro** (clic en la miniatura + anchura), subir/bajar, quitar, añadir |
| Botón final | texto y enlace (vacío = reserva del restaurante) |

### Dos restaurantes

| | LÚMINA (defaults) | MAREA (`presets/MAREA-PROCESS-STORY.json`) |
|---|---|---|
| Plato | la hamburguesa de la casa, 5 etapas | arroz del domingo, 3 etapas |
| Medios | 5 fotos **compuestas** con recortes propios (`assets/anatomy`), cada una con otro encuadre | 2 **fotografías reales** con fondo de pizarra, sin recortar (`assets/half-orbit`); la paellera registrada a mano |
| Luz | crema → fuego (cálido, oscuro) → tabla → mesa | leña (cálida) → reposo (fría) → mesa; leña y reposo son **la misma foto**: sólo cambia la luz |

Medios: `python -I scripts/process-story/build-assets.py` compone las fotos de LÚMINA,
reescala las de MAREA y escribe `assets/process-story/anchors.json`.

## 4. Verificación

```bash
node tests/class30-process-story-e2e.mjs      # 63/63 CLASS30_PROCESS_STORY_PASS
node --import ./tests/support/local-resources.mjs tests/class30-process-story-e2e.mjs   # 63/63 con recursos locales
node tests/record-process-story-video.mjs     # tests/video/process-story-{desktop,mobile,marea-desktop}.mp4
```

El registro se mide en el DOM, sin la matemática del motor. Para cada foto visible, se
toma su rectángulo en pantalla y su ancla declarada, y se calcula dónde cae el
protagonista:

| Momento | Resultado (escritorio y móvil) |
|---|---|
| En reposo, cada etapa | En el punto de su vista y con su anchura: error < 1 px (medido 0,01 px) |
| En reposo, cada etapa | TODO su contenido (`image.content`) dentro del área segura: 0,0 px fuera, en escritorio y en móvil |
| Etapas que caben | El protagonista sigue en el encuadre configurado (< 1 px); sólo cede la 01 (y la 04 en móvil) |
| De 01 a 02 | La cámara se mueve de forma continua y monótona (punto y tamaño), sin saltos |
| A mitad de cada fundido, las dos fotos | Mismo punto y misma anchura, con la «respiración» ×1,05 incluida |
| En las etapas 01 y 05, con luz neutra | El píxel de **captura** en ese punto es el de la foto original en su ancla: por ejemplo, 139,58,23 en pantalla frente a 146,64,28 en la foto; el fondo está a más de 100 niveles |

Lo demás:
- una sola foto en reposo y dos a mitad, la que entra al 50 %;
- la etapa activa cambia a mitad del fundido;
- ida y vuelta da el mismo estado;
- la luz sube de forma continua y monótona hacia el fuego;
- el raíl navega con scroll nativo;
- el botón final sólo aparece al final y abre la reserva;
- reduced-motion: etapa a etapa, sin fundido;
- OFF no descarga nada;
- doce cambios seguidos dejan una sola sección;
- con una sola etapa, la sección no se monta.

En el Studio:
- se cambia el titular;
- se sube una foto con **otro encuadre** a la Media Library;
- se marca su protagonista con **un clic en la miniatura** y la anchura con el deslizador;
- se pone su luz a neutro con sus deslizadores;
- en la página queda registrada, y el píxel coincide con la foto;
- desactivar el registro hace que la foto cubra el escenario;
- el encuadre se mueve desde el Studio y el registro lo sigue;
- un encuadre puesto sobre la columna de texto no la pisa: la etapa se aparta al área segura;
- el iframe de Preview real lo refleja todo;
- la recarga lo conserva.

En MAREA:
- tiene sus etapas, sin rastro de LÚMINA, y su propio espacio de medios;
- con la misma foto en dos etapas, la colocación es idéntica y el píxel es más cálido en
  «fuego» (R/B 15,2 frente a 5,0 en el centro de la paellera);
- entre dos fotos reales, la paellera sigue registrada a mitad del fundido.

LÚMINA, al reimportarla, sigue intacta. El scroll es nativo y no hay errores de JS.

### Local, simulado, real

| | |
|---|---|
| Guardado local | IndexedDB `restaurant-class4` + Media Library; probado con recarga |
| Backend simulado | ninguno en esta rama |
| Servicios reales | sin despliegue (Vercel) ni Supabase |

### Regresiones (en esta rama)

| Suite | Resultado |
|---|---|
| project-model · studio-real-preview | PASS |
| class19 motion library | 41/41 |
| class25 chromatic wipe | 40/40 |
| class26 | 48/48 en dos ejecuciones |
| class14 | El fallo conocido de `main`; en el workflow va como paso no bloqueante |

## 5. Límites conocidos

- El registro alinea **un punto y una anchura**: no corrige la perspectiva ni la
  rotación entre fotos. Si una foto está tomada desde arriba y otra de lado, el sujeto
  quedará en su sitio, pero con otra forma. Es lo que hace la referencia: cambia el
  estado, no el ángulo.
- Si la foto subida tiene un fondo muy distinto del color de su etapa, el fundido de
  bordes deja un halo. Se corrige eligiendo el «Fondo» de la etapa, o con `feather`
  a 0 y la foto llenando el escenario.
- Dentro de algunos aros de cebolla quedan reflejos rosados claros del fondo original:
  por color no se distinguen de la carne de la cebolla. En la 01 (fondo crema) y en la 04
  (aplanada, bajo la lechuga) no se notan; para otro uso, pedir una capa con alfa.
- Una foto subida desde el Studio no trae caja de contenido: el área segura sólo protege
  a su protagonista. Si enseña más cosas alrededor, pueden quedar bajo el texto.
- Las fotos de LÚMINA son composiciones de recortes propios, no fotografía de cocina.
  MAREA usa dos fotografías reales del repositorio.
