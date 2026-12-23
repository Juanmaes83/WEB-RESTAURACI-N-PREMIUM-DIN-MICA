# M13 · Configurador plantilla que sube el ticket (22/12/2026) — primer tramo en `main` (#301); segundo tramo en borrador

**Ficha:** M13 del documento madre (fase 5, escaparate). No retrasa producción, piloto, club ni reseñas.

## REA + SCULPT

- **Piedra:** FS05, el menú combinado (`commerce/combo.mjs`, en `main`). Ya resolvía grupos con mínimo y máximo, suplementos en céntimos, una sola función de cálculo y la regla «el precio del navegador no es autoridad».
- **Esculpida:** de «elegir platos enteros de la carta» a «elegir ingredientes», cada uno con precio, alérgenos, «confirmado por el local», «agotado» e incompatibilidades. Se añaden la sugerencia única final y el texto para cocina.
- **Class 35 (Arma tu plato)** se revisó y no sirve de base: compone platos enteros de la carta, no ingredientes.
- **Origen externo:** ninguno. Patrón «monta tu pasta» de los guardados de Instagram (sección 5 del documento madre); sin código, textos ni diseño ajenos.

## Qué hay

- **Modelo** `commerce/configurator.mjs`, puro y sin DOM:
  - `normalizeTemplate`: la incompatibilidad declarada en un sentido vale en los dos;
  - `available`: qué se puede ofrecer ahora;
  - `selectionErrors`, `quote` y `allergens`;
  - `configLine` (línea versionada `type:'config'`, clave estable);
  - `kitchenText`: una línea por paso, más acompañamiento y alérgenos;
  - `validateLine`: el servidor recalcula y rechaza plantillas antiguas.
- **Alérgenos:** los 14 del Reglamento (UE) 1169/2011, calculados siempre desde las opciones elegidas. **Si una opción no está confirmada por el local, el conjunto sale «pendiente», nunca «sin alérgenos».**
  - **Lista única (22/12, noche):** las claves y las etiquetas salen de `commerce/allergens.mjs`, compartido con M04.
    - Siguen los nombres `ALLERGENS` y `ALLERGEN_LABELS`.
    - La lista es inmutable y sus claves no se renombran, porque se guardan en datos del local.
    - `m13-configurador` pasa 10/10, con una prueba nueva que comprueba que M13 y M04 usan la misma lista.
- **Plantilla de demostración** `configurador-demo.mjs` (ficticia): «Monta tu pasta», con 3 pasos (pasta, salsa y hasta 3 extras) y una limonada como sugerencia.
- **Página de ensayo** `configurador.html`, **dormida** con el interruptor de tres llaves de M17:
  - `?configurador=ensayo`;
  - en localhost basta la dirección; fuera, decide el servidor (`configurador-status`: `CONFIGURADOR_TEST=1` y nunca en Producción);
  - oculta hasta que el servidor confirma.
  - **No envía pedidos:** al confirmar enseña la línea tal como la leería cocina.

## Validado / Sin probar / Decisión de Juan

**Validado en local (22/12):**
- `tests/m13-configurador.mjs`: **9/9**. Cubre:
  - normalización;
  - precio y sugerencia;
  - mínimos y máximos;
  - alérgenos que entran por un extra;
  - «pendiente»;
  - agotado;
  - combinación prohibida en los dos sentidos;
  - clave estable y texto de cocina;
  - revalidación en el servidor.
- `tests/m13-configurador-ui.mjs`: **4/4** en Chromium, a 390 y 1280 px. Cubre:
  - apagada sin la dirección, y fuera de localhost si el servidor dice que no;
  - precio en vivo de 9,00 € a 13,00 €;
  - la pasta sin gluten no se puede elegir con carbonara;
  - aviso de alérgeno sin confirmar;
  - la sugerencia sale una sola vez;
  - texto exacto para cocina;
  - el cuarto extra no se puede marcar;
  - sin errores ni desborde.

**Validado en Preview (22/12):** 4/4 con el interruptor real `CONFIGURADOR_TEST`, solo en una rama y retirado después. Las etiquetas de alérgenos son las de la lista única de #306. Detalle en [`ENSAYO-M04-M09-22-12.md`](ENSAYO-M04-M09-22-12.md).

**Sin probar / lo que no es:**
- **No está unido al pedido real** (bolsa de FS07, pedido de FS11 ni cocina de FS12). Las líneas `type:'config'` las desconoce hoy `adaptLine` de FS05, que las conserva marcadas como no soportadas: no se pierden ni se cobran.
- ~~**No hay editor en Studio**~~: hecho el 23/12 en su propia PR, en borrador (ver «Editor de plantillas en Studio»).
- Sin local del piloto, sin datos reales y sin medición del ticket medio.

## Segundo tramo (22/12, noche) — el plato montado entra en el pedido · DORMIDO, en borrador

Rama `m13/tramo-2-pedido`, apilada sobre #310. Sin Producción, sin cobros reales, sin migración.

**Qué cambia:**
- **Plantillas publicadas:** viven en `modules.configurator` = `{enabled, templates:[…]}` de la carta del local. `templatesFrom(config)` las lee; apagado o vacío → ninguna.
- **Bolsa (Class 32):** `commerce/configurator-order.mjs` registra el tipo de línea `'config'` junto a los menús de FS05.
  - El precio sale siempre de la plantilla, con la misma `quote`; el precio que traiga la línea se ignora.
  - En la bolsa se ven los pasos y los alérgenos, como los leerá cocina.
  - Si la plantilla sube de revisión y la elección sigue valiendo, la línea se rehace; si una opción elegida se agota o la plantilla se retira, la línea sale entera.
  - No consume platos de la carta: no toca la hornada.
- **Página de ensayo con local:** `configurador.html?configurador=ensayo&restaurantSite=<id>` usa la plantilla publicada (la primera, o `&plantilla=<id>`). «Añadir al pedido» deja la línea en la bolsa de esa carta y vuelve a `/?restaurantSite=<id>&tienda=ensayo`. Sin plantilla publicada, lo dice y no enseña la de demostración. Sin `restaurantSite`, todo sigue como en el primer tramo.
- **Pago (`online-checkout.mjs`):** la línea viaja como `{kind:'config', id, qty, picks, suggestion}`. Nunca un precio.
- **Servidor (`commerce/quote.mjs`, `server/quotes.mjs`):**
  - recalcula con la plantilla publicada (`revalidate`): base + opciones + sugerencia;
  - **solo con `CONFIGURADOR_TEST=1` y nunca en Producción**; si no, el plato montado es `422 unknown-item` y el resto del pedido sigue igual;
  - elección imposible, agotada o incompleta → `422 not-orderable`;
  - el digest usa la clave de la línea (plantilla, revisión y elecciones): otra elección, otro digest; un cambio de precio del local al confirmar da `409 changed`.
- **Cocina (`server/kitchen.mjs`, `commerce/kitchen-board.mjs`, `studio-kitchen.mjs`):** una línea con su nota, por ejemplo «Pasta: Rigatoni · Salsa: Carbonara · Extras: Parmesano · Acompañamiento: Limonada de la casa · Alérgenos: Gluten, Huevos, Lácteos».
- **Base de datos:** sin migración. Las líneas del presupuesto se guardan en `jsonb` y no hay restricción de tipo de línea; lo prueba `m13-pedido-pg` con todas las migraciones.

**Validado en local (22/12):**
- `tests/m13-pedido.mjs` **8/8** (sin red): plantillas publicadas, adaptador de la bolsa, líneas al pagar, servidor encendido (1550 × 2) y apagado (422), elecciones imposibles, digest, catálogo del servidor y cocina.
- `tests/m13-pedido-pg.mjs` **3/3** (Postgres real, PGlite): apagado → 422 sin guardar nada; encendido → presupuesto, confirmación, pedido, cobro **de prueba** firmado y cocina con pasos y alérgenos; cambio de precio al confirmar → 409.
- `tests/m13-bolsa-e2e.mjs` **6/6** (Chromium, 390 px, carta de ensayo): tipo registrado, precio de la plantilla, suma de cantidad, bolsa sin precio, opción agotada fuera, sin desborde ni errores.
- `tests/m13-configurador-ui.mjs` **6/6** (antes 4/4): con local, plantilla publicada → bolsa → vuelta a la carta; local sin plantilla.
- Sin regresiones: `m13-configurador` 10/10, `fs10-quote` 10/10, `fs12-kitchen-board` 9/9, `quotes-un-local-r5` 6/6, `online-checkout-ui` 3/3, `m09-repetir` 12/12, `studio-kitchen-ui` 16/16.

**Validado en Preview (22/12, noche) · 5/5** con OK de Juan y de Muse (23:42), interruptor real y datos ficticios:
- **Dónde:** rama de ensayo `ensayo/m13-tramo2-22-12`, con `CONFIGURADOR_TEST=1` solo en esa rama (nunca en Producción). Preview `co5akof7n` (antes `899sb5cou`).
- **Carta:** «Ensayo M13 ficticio», copia de LÚMINA en el sandbox (`e5a13000-2212-4000-8000-000000000013`), con el pedido encendido, un local de prueba y la plantilla «Monta tu pasta». LÚMINA no se tocó.
- **Recorrido**, a 390 y 1280 px, con `tests/ensayo-m13-tramo2-preview.mjs`:
  - el interruptor real está encendido en esa rama;
  - el configurador carga la plantilla publicada del local («Ensayo · pedido de prueba»); con rigatoni, carbonara, parmesano y limonada son 15,50 €;
  - «Añadir al pedido» lleva a la carta de ensayo del local; la bolsa real enseña el plato a 15,50 €, con pasos y alérgenos (Gluten, Huevos, Lácteos), y la bolsa guardada no lleva precio;
  - el servidor de la Preview recalcula 1550 × 2 = 3100 con la plantilla publicada e ignora el precio que manda el navegador; guarda los pasos y alérgenos para cocina;
  - la pasta sin gluten con carbonara se rechaza con 422 `not-orderable`;
  - sin desborde ni errores en la consola.
- **Fallo encontrado y arreglado:** la línea del plato montado enseñaba «Cambiar menú», un botón de los menús combinados que en un plato montado no hacía nada. Ahora solo sale en los menús (`class32-order-engine.js`), con prueba en `m13-bolsa-e2e` (7/7). Repetido en Preview: 5/5 y sin el botón.
- **Lo que NO se probó en Preview:** confirmar, pedido, cobro y cocina. Eso exige un cobro, y aquí no se cobra nada. Lo cubre `m13-pedido-pg` (Postgres real, cobro de prueba firmado).
- **Nota del ensayo:** a las 23:47 el primer intento devolvió `409 no-slot / closed-now`: el local ficticio cerraba a las 23:59 y no quedaba franja. No es un fallo de M13. Se puso el local ficticio en la zona horaria `America/Los_Angeles`.
- **Retirado al terminar:** los 2 presupuestos de prueba, la publicación, el proyecto y su registro de revisión, borrados. El sandbox vuelve a tener solo LÚMINA publicada, con 0 presupuestos, 0 pedidos y 0 clientes. `CONFIGURADOR_TEST` de la rama de ensayo (`MmfPxb4YtWP3mlvv`) a «0» con la nota «borrar». La rama de ensayo queda para que Juan decida si se borra. Producción sigue en 503 para `configurador-status`, `m09-status` y `m04-status`.
- **Observación menor (sin arreglar):** en la bolsa, la línea sin foto deja a la izquierda el hueco de la miniatura, igual que los menús sin foto.

**Sin probar:** ~~sin editor en Studio~~: el editor está en **#312**, en borrador y apilada sobre esta (ver la sección siguiente).

**Decisión de Juan:**
1. Qué local del piloto y qué plato (pasta, hamburguesa o pizza) serían la primera plantilla real, con precios y alérgenos confirmados por su cocina.
2. ~~Conexión con bolsa, pedido y cocina~~: hecha en el segundo tramo, en borrador. ~~Queda el editor en Studio~~: hecho el 23/12, en borrador.
3. Auditoría de Muse y OK para fusionar.

## Editor de plantillas en Studio (23/12) · DORMIDO, en borrador (#312)

**REA:** la ficha pide que el local edite su plato para montar **sin ayuda técnica**. Hasta hoy la plantilla era un dato escrito a mano. **Piedra:** el editor de menús combinados (`commerce/combo-studio.mjs`, FS05) y la revisión del alta de M04 (`commerce/menu-draft-studio.mjs`), en el mismo panel Pedido del Studio. **SCULPT:** fuera el JSON. Es un formulario en español, con los errores en palabras del local, y el cálculo sale del mismo contrato que usan el configurador, la bolsa y el servidor.

**Qué hay:**
- `commerce/configurator-edit.mjs`, el modelo sin DOM:
  - euros como los escribe un local («1,50», «+0,5 €», vacío = 0);
  - ids que salen del texto la primera vez y ya no cambian aunque se renombre la opción, porque las bolsas y los pedidos los guardan;
  - errores que dicen dónde y qué falta: sin nombre, mínimo mayor que el máximo, un paso obligatorio sin opciones libres, opciones repetidas, precios ilegibles;
  - avisos que no impiden guardar: alérgenos sin confirmar, que el cliente ve como «pendiente de confirmar por el local»;
  - «desde …» y los alérgenos posibles;
  - guardar normaliza con `normalizeTemplate` y sube la revisión solo si algo cambia, así la bolsa rehace las líneas viejas con el precio nuevo (`revalidate`).
- `commerce/configurator-studio.mjs`, en el panel **Pedido** del Studio, con `?tienda=ensayo`:
  - plantilla nueva, o una copia del ejemplo «Monta tu pasta»;
  - nombre y precio base;
  - pasos con «elige de … a …», subir paso y quitar paso;
  - opciones con suplemento, los 14 alérgenos, «Alérgenos confirmados por el local», «Agotado hoy» y «No combina con»;
  - una sugerencia final opcional;
  - un resumen de «así lo verá el cliente»;
  - quitar una plantilla pide una segunda pulsación.
  - Guarda `modules.configurator` en el **borrador** del Studio. No publica nada.
  - Los nombres accesibles van por posición («Paso 2, opción 1 · suplemento»), así no cambian mientras se escribe.
- **Dormido:** en localhost se monta para las pruebas. Fuera de localhost, solo si el servidor responde `configurador-status` encendido: `CONFIGURADOR_TEST=1` y nunca en Producción. En Producción el servidor contesta 503 y el editor no aparece.
- **Entra en el Studio normal (Muse, 23/12 00:10):** no depende de `?tienda=ensayo`. Como M04, `class4-runtime-guard.js` pregunta `configurador-status` al abrir el Studio y solo entonces descarga el editor. Apagado, no se descarga nada. Título «Platos para montar».
- Sin migración, sin cambios en el servidor y sin funciones nuevas en Vercel.

**Validado en local (23/12):**
- `tests/m13-editor.mjs` **6/6** cubre:
  - los euros;
  - los errores en español;
  - que los ids son estables al renombrar;
  - que una plantilla guardada vale para el configurador, la bolsa y el servidor, con el mismo precio;
  - que un cambio de precio sube la revisión y la bolsa rehace la línea;
  - quitar una plantilla y el aviso de agotado.
- `tests/m13-editor-e2e.mjs` **13/13** (con el Studio normal, sin `?tienda=ensayo`), en Chromium sobre el Studio real, a 390 y 1280 px. Cubre:
  - dormido si el servidor dice que no;
  - «Guardar» explica qué falta, no guarda, y el error arreglado se quita al momento;
  - pasos, opciones, suplementos, alérgenos y sugerencia sin JSON;
  - «no combina con»;
  - renombrar no cambia el id, y guardar sube la revisión;
  - la bolsa de la tienda de ensayo cobra la plantilla guardada: 8 + 3 + 2 = 13 €;
  - quitar pide confirmación;
  - sin desborde ni errores en la consola.
- Capturas en local, en `output/m13-editor/`. No se suben al repo.
- **Fallo visual encontrado y arreglado antes de la PR:** el estilo del Studio para `label` apila en columna, así que los campos salían como cajas de 190 px de alto. Se resolvió con el mismo blindaje que M04 (`#studio .fs-admin …`).

**Validado en Preview (23/12, con la orden de Muse de las 00:15):** rama `ensayo/m13-editor-23-12` con #311 y #312, `CONFIGURADOR_TEST=1` solo en esa rama, Preview `r7fur2yco`.
- `tests/ensayo-m13-editor-preview.mjs` **4/4**:
  - a 390 y 1280 px, el Studio normal, sin `?tienda=ensayo`, enseña «Platos para montar» en Pedido; se edita el ejemplo (suplemento a 2,50 €) y se guarda en el borrador;
  - **sin sesión**, la carta pública del local (`?restaurantSite=…&carta=lectura`) no enseña el botón del Studio, no monta el editor y no lo descarga;
  - en Producción, `configurador-status` da 503 y el Studio no monta ni descarga el editor.
- `tests/ensayo-m13-tramo2-preview.mjs` **5/5** otra vez, sobre la misma Preview: el segundo tramo sigue bien con el editor encima.
- **Matiz honesto:** el Studio de demostración (sin cuenta) se abre en la Preview para quien tenga el enlace protegido de Vercel. Ahí el editor solo guarda en el navegador de quien lo usa. Publicar una plantilla exige el Studio con cuenta (modo nube, dueño del local). En Producción no aparece.
- **Retirado al terminar:** la carta ficticia `e5a13000-…-000000000013`, su publicación, 1 presupuesto de prueba y su registro de revisión, borrados. El sandbox tiene 3 proyectos, 1 publicación (LÚMINA, versión 5), 0 presupuestos, 0 pedidos y 0 clientes. `CONFIGURADOR_TEST` de la rama (`mEPpqcNt8ezwyl3D`) a «0» con la nota «borrar». La rama queda para que Juan decida si se borra.

**Validado en Preview otra vez (23/12, mañana; auditoría de Muse de las 07:19):** sobre lo que entraría al fusionar, `main` + #312 (`e1504e7`).
- Rama `ensayo/m13-editor-23-12-b` con `CONFIGURADOR_TEST=1` solo en esa rama (nunca en Producción). Preview `k3nycxfz2`.
- `tests/ensayo-m13-editor-preview.mjs` **4/4** con Chromium real, a 390 y 1280 px: el Studio normal enseña «Platos para montar», se edita y se guarda; sin sesión, la carta pública de LÚMINA (`4b62fea3-…`, solo lectura) no enseña el botón del Studio ni descarga el editor; Producción da 503 en `configurador-status`.
- El primer intento se cortó al hacer la captura de 1280 px (esperaba las fuentes de la Preview). Se repitió una vez: 4/4.
- No se repitió `ensayo-m13-tramo2-preview.mjs`: crea presupuestos de prueba y Muse pedía el editor. El segundo tramo ya está en `main` con su 5/5.
- Sin datos nuevos en el sandbox. **Retirado:** `CONFIGURADOR_TEST` de la rama (`AowpELFAhidV0DYW`) a «0» con la nota «borrar», y la rama borrada (recuperable con `e1504e7`).

**Decisión de Juan:** auditoría de Muse y OK por lote, junto a #311 o después de ella, porque esta PR va apilada sobre #311.
