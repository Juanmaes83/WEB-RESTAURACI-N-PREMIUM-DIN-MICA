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
- **No hay editor en Studio:** la plantilla es un archivo. La ficha pide que el local la edite sin ayuda técnica.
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

**Sin probar:** en Preview con el interruptor real (siguiente paso, en una rama de ensayo y retirado al terminar). Sin editor en Studio: la plantilla sigue siendo un dato que se escribe a mano.

**Decisión de Juan:**
1. Qué local del piloto y qué plato (pasta, hamburguesa o pizza) serían la primera plantilla real, con precios y alérgenos confirmados por su cocina.
2. ~~Conexión con bolsa, pedido y cocina~~: hecha en el segundo tramo, en borrador. Queda el editor en Studio (otra PR).
3. Auditoría de Muse y OK para fusionar.
