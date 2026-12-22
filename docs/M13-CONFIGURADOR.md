# M13 · Configurador plantilla que sube el ticket (22/12/2026) — en rama, sin fusionar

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

**Decisión de Juan:**
1. Qué local del piloto y qué plato (pasta, hamburguesa o pizza) serían la primera plantilla real, con precios y alérgenos confirmados por su cocina.
2. Si se sigue con el siguiente paso: editor en Studio y conexión con bolsa, pedido y cocina (otra PR).
3. Auditoría de Muse y OK para fusionar.
