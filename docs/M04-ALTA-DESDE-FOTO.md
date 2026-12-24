# M04 · Alta de local desde la foto de su carta (22/12/2026) — modelo, pantalla de revisión y lector de la foto, en `main` (dormida)

**Ficha:** M04 del documento madre (fase 2). «Hecho cuando…» un local queda dado de alta en una sola sesión, con alérgenos revisados por una persona y QR funcionando. **Este tramo no lo cumple todavía:** es la base del flujo.

## Qué hay en este tramo

`commerce/menu-draft.mjs`, un modelo puro que convierte el texto de una carta en un borrador revisable:
- **Lectura** (`parseMenuText`): secciones, platos, descripción (en la misma línea tras « - » o en la línea siguiente) y precio en céntimos (`9,50 €`, `18,50€`, `11 €`, `7,50`).
- **Nada se inventa:**
  - un precio que no se lee queda `precio-ilegible`, sin rellenar;
  - «según mercado» o «del día» queda `plato-del-dia`;
  - dos precios en la línea (precio tachado) quedan `varios-precios` con los dos;
  - un plato que sale dos veces queda `repetido`.
- **Foto mala:** si menos de la mitad de los platos tiene precio legible, el flujo dice «Mejor otra foto…» y bloquea la publicación.
- **Alérgenos:** todos nacen «sin confirmar», vacíos. La persona revisora los confirma plato a plato o los deja marcados de forma visible («sin-confirmar-visible»). Nunca se adivinan.
- **Fecha de la carta:** sin ella no se publica, para no publicar precios viejos.
- **Revisión** (`review`): renombrar, corregir precio, confirmar precio, alérgenos, quitar un plato y marcar «del día». Nunca muta el borrador.
- **`blockers`:** lista de lo que falta, plato a plato.
  - Los repetidos se calculan sobre lo que queda: quitar o renombrar el duplicado lo resuelve.
  - Un nombre con restos del precio leído (por ejemplo «Ensalada 2l,00») bloquea hasta que se corrige.
- **`toCatalog`:** paso a FS02 con todos los platos en estado `draft`, **invisibles al público**. Publicar es otro paso, explícito y con `blockers` vacío.

## Pantalla de revisión en el Studio (segundo tramo, 22/12)

**Dónde:**
- `commerce/menu-draft-studio.mjs`, bloque «Alta desde la carta · ensayo» del panel **Pedido**.
- Solo aparece con `?tienda=ensayo`, igual que el catálogo FS02 y el menú combinado FS05. En la web normal no existe.
  - Desde #305 también aparece en el Studio normal, pero solo con `M04_TEST` y nunca en Producción (tercer tramo).
- Se carga al abrir el Studio (`commerce/storefront.mjs`). Los estilos están en `commerce/styles-commerce.css`.

**Flujo:**
1. Se pega el texto de la carta y se pulsa «Leer la carta».
2. Si la lectura es mala, lo dice y pide otra foto.
3. Una tarjeta por plato, con nombre, precio en euros y descripción, sus marcas y estos botones:
   - «Precio correcto»: se oculta en los platos «del día»;
   - «Es del día»;
   - «Quitar» / «Recuperar».
4. **Alérgenos:** los 14 de la UE, como casillas. La persona pulsa «Confirmar alérgenos» (también vale «sin alérgenos declarados», pero hay que confirmarlo) o «Dejar "sin confirmar" a la vista».
5. Lista viva de lo que falta, con «¿De cuándo es esta carta?», precios, alérgenos, repetidos y restos del precio en el nombre.
6. **«Añadir a la carta (oculto, en borrador)»** solo se habilita cuando no queda nada.

**Qué hace al añadir** (`toStudio`, puro):
- Añade los platos a `dishes` del Studio con `enabled:false`: ocultos en la web clásica.
- Cada plato lleva `source:{module:'M04',menuDate}` y los alérgenos como texto («Gluten, Huevos, Lácteos» o «Alérgenos sin confirmar: pregunta al equipo»).
- Los mete en el catálogo FS02 (`modules.storefront.catalog`) en estado `draft`, con sus categorías y la revisión +1, igual que guarda el editor de FS02.
- **No toca los platos que ya había.** Hacerlos visibles es un paso aparte, plato a plato.

**Persistencia:**
- La revisión a medias se guarda en este navegador (`restaurant.m04.draft.<local>`). Recargar no la pierde.
- No se guarda en la base de datos ni sale a la red.

## Lector de la foto y acceso desde el Studio normal (tercer tramo, 22/12 noche)

Lo decidió Juan el 22/12: lector **local con `tesseract.js`**, en ensayo. Un servicio externo, solo si la calidad no basta con cartas reales. M04 sigue **dormida**.

**Lector de la foto** (`commerce/menu-ocr.mjs`):
- **Piedra:** `tesseract.js` **7.0.0**, Apache-2.0 (github.com/naptha/tesseract.js). Versión fijada y cargada como módulo desde jsDelivr **solo al elegir una foto**.
- **La foto no se sube:** se lee en el navegador. Lo que se descarga la primera vez es el lector y el idioma español (unos MB, de jsDelivr). La pantalla lo dice.
- La foto se reduce a 2000 px por el lado largo para leer más rápido en móviles.
- El texto leído pasa **al mismo borrador revisable**. Las reglas no cambian: nada se inventa, los alérgenos los confirma una persona y los platos entran ocultos.
- **Avisos según la confianza del lector:** por debajo de 55, «se ha leído con dificultad»; por debajo de 75, «lectura aceptable: revisa».
- Sin texto legible pide otra foto. Sin red para descargar el lector, lo dice y deja pegar el texto.
- **Mejora del modelo:** «según mercado», «s/m», «precio de mercado» o «consultar» al final del nombre pasan al precio. «Del día» sigue en el nombre: «Pescado del día» es un nombre.

**Acceso desde el Studio sin `?tienda=ensayo`** (`class4-runtime-guard.js`). **Dormido.**
- Al abrir el Studio se pregunta al servidor `m04-status`. Solo con **`M04_TEST=1` y nunca en Producción** (`VERCEL_ENV!=='production'`) se descargan el bloque y sus estilos.
- Apagado, no se descarga nada.
- En `localhost` ni se pregunta: ahí corren las pruebas estáticas, sin `/api`, y un 404 ensuciaba su consola (class32 lo detectó).
- Con `?tienda=ensayo` lo sigue montando la tienda, como antes.

**Medición real del lector, en local** (`tests/m04-ocr-real.mjs`, con red, fuera de CI). Carta ficticia de 12 platos en 3 secciones, dibujada por el navegador:

| Versión | Confianza | Nombres exactos | Precios exactos | «Según mercado» |
|---|---|---|---|---|
| Limpia | 95 | 12/12 | 11/11 | 1/1 |
| «Foto» (girada 1,5°, borrosa y con poco contraste) | 95 | 11/12 | 10/11 | 1/1 |
| Letra pequeña (15 px) | 94 | 11/12 | 10/11 | 1/1 |

- El único fallo en las dos últimas: «Pulpo ala gallega». La persona lo corrige en la revisión.
- **No es una foto real:** falta medir con cartas del piloto (papel, luz, dos columnas, letra manuscrita).

**Pruebas:**
- `m04-lector-foto-e2e` **8/8**, en CI y con un lector falso servido en la misma URL:
  - versión fijada;
  - interruptor nunca en Producción;
  - en localhost ni pregunta;
  - apagada no monta ni descarga nada;
  - encendida aparece sin `?tienda=ensayo`, y el lector no se descarga hasta elegir foto;
  - la foto llega al borrador, en español, y el lector se cierra;
  - «añadir» deja los platos ocultos;
  - una foto sin texto pide otra;
  - sin red, mensaje claro;
  - a 390 px cabe.
- Siguen en verde, en local: `m04-borrador-carta` 6/6 (con casos nuevos), `m04-revision-studio-e2e` 8/8, FS02 12/12, FS01 16/16, FS05 13/13, class32 68/68, M13 4/4, visita 47, C05 5/5, M03 17 y M17 8/8.
- `tests/m04-preview.mjs`: el guion para la Preview (resultado abajo).

**Prueba en una Preview de Vercel (22/12 noche): 5/5.**
- Montaje: `M04_TEST=1` solo para la rama `m04/lector-foto` (Preview); Producción no se tocó.
- Despliegue `5b5f055` y guion `tests/m04-preview.mjs`, con un navegador limpio:
  1. el servidor responde `m04-status` encendido;
  2. el bloque aparece en el Studio normal, **sin `?tienda=ensayo`**;
  3. la foto ficticia «tipo foto» se lee con el **lector real** en unos 2 s: 12/12 platos, y solo «Pulpo ala gallega» sale mal escrito;
  4. revisada y añadida: 12 platos **ocultos y en borrador**, solo en ese navegador; los 6 de antes quedan intactos;
  5. a 390 px cabe, sin errores de JS.
- El lector se baja de jsDelivr (`tesseract.esm.min.js`, `worker.min.js`, núcleo wasm y `spa.traineddata.gz`). El sitio no tiene CSP que lo bloquee.
- **Antes, apagada:** en el despliegue `8158de7`, anterior a crear la variable, no aparecía el bloque ni se descargaba nada de M04.
- **Fallo encontrado y corregido:** la pregunta `m04-status` no llevaba local, y la ruta respondía 422 antes de mirar la acción. Ahora va con el UUID nulo, como las páginas de ensayo M13 y M17. La prueba de CI simula ese 422 para que no vuelva a pasar.
- **Al terminar:** `M04_TEST` vale `0`, con la nota «borrar». El MCP de Vercel no puede borrar variables, así que la borra Juan desde el panel. En la base de ensayo no hay nada que retirar: M04 no escribe en ella.
- Capturas en local, sin subir: `output/m04-preview/` (foto leída, revisada, añadida y 390 px).
- **Pulido pendiente:** el botón nativo de archivo sale en el idioma del navegador («Choose File» en la prueba). Se puede cambiar por un botón propio en español.

## Cierre del alta (cuarto tramo, #307, fusionada el 22/12)

La ficha pide cuatro cosas que faltaban: «una o varias fotos», que «la ficha nazca con su QR listo para imprimir», la métrica «tiempo desde la foto hasta la ficha publicada y número de correcciones por carta», y el botón en español.

- **Varias fotos de una vez** (hasta 8, una por página):
  - se leen una tras otra, con un solo lector a la vez en el móvil;
  - el texto de cada página va seguido y forma una sola carta;
  - si una foto no tiene texto legible, se dice cuántas.
- **Botón propio «Elegir fotos de la carta»**: el control nativo salía en el idioma del navegador («Choose File»). El control sigue accesible por su nombre.
- **Fallo real corregido (venía de #305):**
  - «Mis fotos» (`restaurant-photo-library.js`) intercepta cualquier clic en un control de imagen del Studio y abre su biblioteca.
  - Por eso, al pulsar el control de M04, el dueño veía la biblioteca de fotos de platos y no la cámara.
  - Las pruebas no lo cazaban, porque ponían los archivos sin hacer clic.
  - Ahora el control lleva `data-mf-own`, la forma prevista de quedar fuera, y la prueba hace clic de verdad y exige que se abra el selector y no un diálogo.
- **Métrica de la ficha** (modelo `metrics()` en `commerce/menu-draft.mjs`):
  - `review` cuenta como **corrección** cambiar lo leído (nombre, descripción o precio), quitar o recuperar un plato y marcarlo «del día»;
  - confirmar el precio o los alérgenos **no** cuenta: es la revisión obligatoria;
  - el tiempo va desde que se empieza a leer (fotos elegidas o «Leer la carta») hasta «añadir»;
  - se guarda en este navegador (`restaurant.m04.metrics.<local>`, las 20 últimas altas) y se muestran las 3 anteriores. Si las correcciones no bajan con el uso, la lectura no está ayudando, como pide la ficha.
  - **No se envía a ningún sitio.**
- **QR al terminar:**
  - en el Studio con la nube (`?cloud=1&restaurant=<id>`), sale el QR de la carta pública `/?restaurantSite=<id>&carta=lectura`, el mismo enlace fijo que el QR de la carta (#258), con «Abrir la carta pública» y «Descargar el QR para imprimir» (SVG);
  - usa `vendor/qrcode-generator.js`, ya en el repo;
  - sin la nube (ensayo) **no se inventa una dirección**: se dice que el QR sale cuando el local tenga su web en la nube.
- **El mismo alta deja el informe de mejoras (M05):**
  - la ficha lo pide: «el mismo alta genera el informe de mejoras»;
  - el resumen muestra el borrador del informe (`menu-audit.js`, el mismo de la hoja de visita) de los platos recién añadidos, como si ya fueran visibles: como mucho tres mejoras, sin cifras;
  - es solo un borrador, y una persona lo revisa y firma en la hoja de visita antes de entregarlo.
- **Fallo del informe corregido:**
  - el informe daba por declarados los alérgenos que M04 deja «Alérgenos sin confirmar: pregunta al equipo», y también los «pendiente de revisión de cocina», porque solo miraba si el texto estaba vacío;
  - ahora un texto así, o `allergensStatus` «sin confirmar», cuenta como mejora («N platos no tienen los alérgenos confirmados»);
  - nueva prueba en `piedras-visita` (48/48), y M05 sigue en 19/19.
- **Pruebas:**
  - `tests/m04-cierre-alta-e2e.mjs` **6/6** (en CI): modelo de correcciones y tiempo, botón que abre el selector y no «Mis fotos», dos fotos en una carta, métrica guardada, sin QR sin nube, QR con nube y descargable, y 390 px.
  - Siguen en verde: M04 7/7, 8/8 y 8/8.
- **Sin probar:**
  - el QR con una web realmente publicada en Preview conectado (necesita un proyecto en la nube del sandbox);
  - la métrica con altas reales;
  - fotos reales de varias páginas.

## Validado / Sin probar / Decisión de Juan

**Validado en Preview (22/12, cierre del alta)**, con detalle en [`ENSAYO-M04-M09-22-12.md`](ENSAYO-M04-M09-22-12.md):
- dos fotos ficticias con el lector real: 16 platos en una sola carta en 3–5 s;
- la métrica «Alta en 12 s: 16 platos · 0 correcciones · 2 fotos.»;
- sin nube no se inventa el QR; con la nube sale el QR, y su destino abre la carta publicada real del sandbox;
- el informe M05 en borrador;
- 390 px sin desbordar;
- `M04_TEST` retirado después.

**Validado en local (22/12):**
- `tests/m04-borrador-carta.mjs` **6/6** sobre una carta ficticia de 10 líneas con todos los casos de la ficha:
  - precio ilegible («2l,00»);
  - plato del día;
  - precio tachado;
  - repetido;
  - descripción en la línea siguiente;
  - foto mala;
  - fecha;
  - alérgenos sin confirmar;
  - restos del precio en el nombre;
  - paso a FS02 en borrador.
- `tests/m04-revision-studio-e2e.mjs` **8/8** en el **Studio real** con Chromium, sin red:
  - sin `?tienda=ensayo` no aparece;
  - lee la carta: el precio ilegible queda vacío y los repetidos y «del día» quedan marcados;
  - «añadir» bloqueado; recargar a mitad no pierde nada;
  - alérgenos solo los confirmados;
  - añade 5 platos ocultos y en borrador, sin tocar el que había, y la tienda no muestra ninguno nuevo;
  - 390 px sin desbordar;
  - una carta casi ilegible pide otra foto.
- Capturas locales en `output/m04/`.
- Siguen en verde, en local: FS02 (12/12) y las pruebas de la tienda que cargan `storefront.mjs`.

**Sin probar / lo que no es:**
- **Lee fotos desde #305**, con el lector local del tercer tramo.
  - Se vende como «alta en una sesión, sin teclear tu carta», nunca como «alta automática»: la revisión de una persona sigue siendo obligatoria.
- Sin QR al terminar.
- Probada en una Preview con una carta ficticia (#305, 5/5). Sin probar en un móvil real ni con una carta real.
- Cartas manuscritas, a dos columnas o con fotos: sin probar.
- Sin medir el tiempo de foto a ficha publicada ni las correcciones por carta (métricas de la ficha).
- **Una sola lista de los 14 alérgenos (22/12, noche):** vive en `commerce/allergens.mjs` y la usan M04 y M13. `EU_ALLERGENS` se mantiene como nombre, así que su comportamiento no cambia. La prueba comprueba que es la misma lista.
- **Si el editor FS02 está abierto a la vez,** no se refresca solo: al guardar verá el conflicto de revisión (recuperable), como con dos pestañas.

## Siguiente paso (decidido por Juan el 22/12)

- **Lector de texto:** **`tesseract.js` en local**, solo en ensayo. **Hecho en #305.**
  - Un servicio externo solo si la calidad no basta, medida con cartas reales.
- **Acceso desde el Studio sin `?tienda=ensayo`:** **hecho en #305**, dormido con `M04_TEST`.
- **Probarla con una carta real del piloto**, y medir el tiempo y las correcciones. Con la carta ficticia ya está probada en una Preview (#305).
- **Al terminar:** el QR del local (M03).

## Decisión de Juan

- **Hecho (22/12, noche):**
  - #302 fusionada (`57e340f`) tras la auditoría de Muse;
  - lector local con `tesseract.js` en ensayo;
  - M04 sigue dormida hasta tener el acceso sin `?tienda=ensayo` y la prueba en Preview.
  - Las dos condiciones se cumplieron en ensayo con **#305**, fusionada el 22/12 (`991444e`) tras volver a lanzar su check «visita».
  - M04 sigue dormida: solo se enciende con `M04_TEST`.
- **Abierto:** la primera carta real del piloto con la que medir la sesión de alta.

## Cartas reales (23/12) · PENDIENTE: no hay material

- **Buscado:** en el repo y en el pack no hay fotos de cartas reales de un local. Las tres de `assets/half-orbit/dishes-transparent/CARTA*.jpg` son maquetas de diseño: portadas en chino, sin platos ni precios. No sirven.
- **Guion listo:** `tests/m04-cartas-reales.mjs` (en local, con red, fuera de CI). Usa el mismo lector real que la Preview.
  - Las fotos van en una carpeta privada: `CARTAS_DIR=<carpeta>`.
  - Los resultados van en `QA_DIR=<carpeta>`.
  - Las dos carpetas tienen que estar **fuera del repositorio**: si no, el guion se niega a correr, porque son datos reales y el repo es público.
  - Si junto a cada foto hay un `<foto>.esperado.json`, mide nombres, precios y platos «según mercado» igual que `m04-ocr-real`. Si no lo hay, guarda el borrador leído para revisarlo a mano.
  - Sin `CARTAS_DIR` sale sin hacer nada y avisa de que falta el material.
- **Comprobado con la maqueta:** 1,9 s, confianza 33, calidad «mala». El aviso de calidad funciona: una foto que no es una carta no pasa como buena.
- **Qué hace falta (Juan o el local del piloto):** de 3 a 5 fotos de cartas reales, tomadas con el móvil, con:
  - papel con luz normal;
  - una carta a dos columnas;
  - una pizarra o letra a mano.

  Con ellas se decide si basta `tesseract.js` o hace falta un servicio externo, que es la decisión de Juan del 22/12.
