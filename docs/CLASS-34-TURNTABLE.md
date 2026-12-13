# Class 34 · Mesa giratoria

**Rama:** `feature/mesa-giratoria`, creada desde `main@388e48a`. **PR en borrador**: fuera de Producción y sin fusionar.
**Clave de datos:** `modules.turntable`. **Apagado por defecto.**

Una bandeja giratoria (lazy Susan) vista en tres cuartos, con los platos alrededor.
- **Girar:** se arrastra con el ratón o con el dedo. La mesa gira con inercia y encaja en un plato.
- **El plato de delante:** da su número, nombre y precio, y arriba a la derecha su etiqueta.
- **La ficha:** con un clic, la mesa se desenfoca y se aparta, y el plato pasa al frente con una ficha. La ficha lleva:
  - «03 / 06» y flechas;
  - los datos del plato;
  - las raciones;
  - «Añadir al pedido» si el Pedido de Class 32 está encendido, o «Ver la ficha» (Class 21) si no;
  - «Volver a la mesa».

## 1. Referencia: observado frente a inferido

| Fuente | Observado | Inferido para restauración |
|---|---|---|
| Vídeo 095803, RUFi «The Round Rack — 12 pieces» | Percha circular dorada en perspectiva con 12 prendas. Las de detrás se ven pequeñas y veladas. Al arrastrar, gira, y la prenda de delante da su número y nombre (abajo a la izquierda) y su material y color (arriba a la derecha). Con un clic, el aro se desenfoca y se aparta, y la prenda pasa al frente con una ficha: «11 / 12», flechas, material, color, talla, «Add to cart» y «Back to rack». | Una mesa giratoria con los platos. Delante, el número, el nombre y el precio. Arriba a la derecha, la etiqueta del plato. En la ficha:<br>• origen, técnica y maridaje en lugar de material y color;<br>• raciones en lugar de talla;<br>• «Añadir al pedido» conectado de verdad con Class 32. |

No se ha copiado ni código ni imágenes: la técnica está reescrita, y las fotos son las de la carta.

## 2. Comparación con el código existente

- **Class 24 (arco) y Class 8 (carrusel de profundidad):** no cierran el círculo y no tienen modo ficha.
- **Class 21:** «Ver la ficha» abre la ficha compartida con `RestaurantProductDetail.open(id)`.
- **Class 32 (Pedido):** «Añadir al pedido» llama a `RestaurantOrder.add(id,{qty})`. Si un plato se puede pedir lo decide el propio catálogo del Pedido (`RestaurantOrderModel.catalog`). Sin Pedido, el botón y las raciones no aparecen.
- **Fotos:** se usa la foto recortada del plato si la carta la tiene (`cutout`, o el recorte del carrusel de profundidad). Si no, la foto normal, que se puede recortar en círculo como un plato (`table.crop: "round"`, lo que usa MAREA).

## 3. Arquitectura

| Archivo | Papel |
|---|---|
| `class34-turntable-model.js` | Modelo puro: los platos, los datos de la ficha y las raciones, más la geometría de la mesa (`place`, `front`, `rotFor`, `snap` con inercia y `follow`). |
| `class34-turntable-engine.js` | La sección, antes de «Visita». Gestiona el arrastre (ratón o dedo, con el scroll vertical respetado), las flechas, el teclado, la ficha y el giro solo. |
| `class34-turntable-studio.js` | Pestaña «Mesa giratoria» del Studio. |
| `styles-v34.css` | Estilos. Heredan `--accent`, `--ink`, `--paper` y la serif del sitio. |
| `class4-runtime-guard.js` | Carga progresiva: con el módulo apagado no se descarga nada. |
| `class4-config.js` | Valores de LÚMINA. |
| `presets/MAREA-TURNTABLE.json` | Configuración de MAREA. |

**Reglas:**
- El motor no conoce platos, fotos ni textos.
- Cada plato aparece cuando su foto está decodificada.
- Doce cambios seguidos dejan una sola sección.

**Accesibilidad:**
- La mesa se puede enfocar: las flechas giran, Intro abre la ficha y Escape vuelve.
- Hay flechas visibles en la mesa y en la ficha.
- El foco pasa a la ficha al abrirla y vuelve a la mesa al cerrarla.

**Movimiento reducido:** no hay inercia ni giro solo, y cada paso es inmediato.

## 4. Studio (pestaña «Mesa giratoria»)

**Ajustes generales:**
- publicar la sección;
- textos: antetítulo, titular, entradilla, recuento («{n} platos»), aviso y botones;
- cuántos platos de la carta se usan si no hay platos propios;
- **datos de la ficha:** hasta 4, cada uno con su nombre y su campo del plato (origen, técnica, maridaje, ingredientes, alérgenos…);
- **raciones:** su nombre y las opciones;
- **la mesa:** inclinación, profundidad, desenfoque del fondo, giro solo, colores, y si las fotos van recortadas o en círculo.

**Cada plato:**
- plato de la carta, nombre en la mesa y etiqueta;
- foto propia: subir, elegir de la Media Library o volver a la foto del plato;
- orden: subir y bajar;
- quitar o añadir;
- «Ver en la página ↗», que lo trae delante y abre su ficha;
- «Volver a los platos de la carta».

## 5. Dos restaurantes

| | LÚMINA (por defecto) | MAREA (`presets/MAREA-TURNTABLE.json`) |
|---|---|---|
| Platos | Los 6 de la carta, con foto recortada | Los 3 de la carta, en círculo |
| Mesa | Borde dorado, quieta | Azul noche con borde cobre, más inclinada; gira sola despacio (6°/s) y se para al pasar el ratón |
| Ficha | Origen · Técnica · Maridaje; raciones 1/2/3 | Origen · Nota; raciones 1/2; botones «Pedir» y «Ver el plato» |

## 6. Guardado local, backend simulado y servicios reales

| Nivel | Qué hace |
|---|---|
| **Local** | La configuración se guarda en el Project State del navegador y las fotos en la Media Library compartida. El pedido lo guarda Class 32, en su propio almacenamiento local. |
| **Simulado** | La mesa no envía nada. |
| **Real** | No hay servicios externos. |

## 7. Verificación

```
node tests/class34-turntable-e2e.mjs       → 49/49 CLASS34_TURNTABLE_PASS
node tests/record-turntable-video.mjs      → tests/video/turntable-desktop.mp4 · turntable-mobile.mp4 · turntable-marea-desktop.mp4
```

Lo que prueba:
- el modelo;
- que apagado no carga nada;
- que los platos salen de la carta (leídos de la configuración);
- que el plato de delante es el más grande y nítido;
- el **arrastre con el ratón real**: los píxeles cambian y al soltar la mesa encaja en un plato;
- las flechas, y que un clic en un plato de un lado lo trae delante;
- la ficha: SUS datos, mesa desenfocada y foco en la ficha;
- la flecha de la ficha, «Ver la ficha» de ESE plato, «Volver a la mesa» y el teclado;
- el **Pedido**, que se prueba de dos maneras:
  - en esta rama (sin Class 32), con el contrato público de `RestaurantOrder`;
  - en la rama de revisión, con el Pedido real: las raciones elegidas llegan a la bolsa;
- el móvil: **deslizar con eventos táctiles reales**, y tocar abre la ficha debajo de la mesa;
- el movimiento reducido;
- el giro solo, y que se para al pasar el ratón;
- la ráfaga de cambios y el apagado;
- el recorrido Studio → página → Preview real → recarga;
- MAREA, y LÚMINA reimportada.

**Regresiones en esta rama (10/12/2026):**
- `scripts/class4-static-check.mjs`: pasa.
- `tests/project-model.mjs`: pasa.
- `tests/class21-unified-product-detail-e2e.mjs`: pasa.
- `tests/studio-real-preview-e2e.mjs`: pasa.
- `tests/class19-motion-library-e2e.mjs`: pasa.
- `tests/class26-anatomy-e2e.mjs`: pasa.
- `class20` y `class14` fallan también en `main` (los arregla la PR #68).

## 8. Límites

- Las raciones son cantidad (1, 2, 3…), no tamaños con precio distinto, porque Class 32 no tiene variantes de precio. Si se quieren «media / entera» con precio propio, hay que ampliar antes el Pedido.
- Con más de 8 platos, los del fondo quedan pequeños. El máximo es 12.

## Variantes de precio del Pedido (13/12/2026)

Si el plato tiene variantes en el Pedido (`modules.order.variants`), la ficha de la mesa muestra una fila con cada variante y su precio, encima de las raciones. La primera viene elegida y «Añadir al pedido» lleva la elegida. El estado público (`RestaurantTurntable.state().panel`) incluye `variants` y `varSel`.

