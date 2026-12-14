# Class 32 · Pedido

**Rama:** `feature/pedido` (desde `main@388e48a`) · **PR en borrador**, fuera de Producción y sin fusionar.  
**Clave de datos:** `modules.order` · **Apagado por defecto.**

La web enseñaba muy bien los platos pero no permitía pedirlos. En el código no había ningún carrito y la ficha compartida (Class 21) solo informaba. Este módulo es la base de venta que usarán los motores siguientes: Mesa giratoria, Arma tu plato, Muro de la carta y Bodega.

## 1. Referencias: observado frente a inferido

| Fuente | Observado | Inferido para restauración |
|---|---|---|
| Vídeo 095915 (saris) | Ficha con extras de pago marcables y total; bolsa lateral con cantidades y subtotal. | Extras con precio en la ficha del plato y bolsa lateral. |
| Vídeos 095803 RUFi, 100137 Fitting Room, 090142 Strayfoot y 093104 MOLTEN | «Add to cart» y contador de la bolsa en la cabecera. | Botón «Pedido» con contador. |
| Vídeo 092812 PALA | Caja de pedido y «Hot, at your door». | La salida del pedido es del restaurante: WhatsApp o su página de pedidos. |
| Prompt Aero Drift | Una copia del producto vuela a la bolsa; barra de «envío gratis» que se llena. | Vuelo de la foto a la bolsa y objetivo opcional («te faltan 6 € para…»). |
| Prompt street-drop | Contador de bolsa en la barra que sube al añadir. | Igual. |

No se copia código de esas páginas. Las técnicas, la curva del vuelo y la barra de progreso se reescriben en la arquitectura del proyecto.

## 2. Comparación con el código existente

- **Class 21 (ficha unificada):** no se toca. El bloque de pedido se inserta en la ficha compartida `#dish-detail` al recibir su evento público `restaurant:dish-detail-open`, bajo la descripción del plato.
- **Class 6 (ficha y traducción):**
  - el nombre del plato en la bolsa y en el mensaje sale de `i18n[idioma].dishes`, igual que en la ficha;
  - el cambio de idioma (`restaurant:locale-change`) se refleja en la bolsa.
- **Class 18/20 (WhatsApp):** se reutiliza el número del módulo WhatsApp si el pedido no tiene uno propio. El enlace usa la misma forma, `wa.me/<dígitos>?text=…`.
- **Lo nuevo:**
  - modelo de precios y líneas;
  - bolsa y guardado local;
  - tres niveles de salida;
  - vuelo;
  - objetivo;
  - panel de Studio.

## 3. Arquitectura

| Archivo | Papel |
|---|---|
| `class32-order-model.js` | Modelo puro, sin DOM: precios escritos como los escribe un restaurante («€28», «28,50 €», «1.250,00 €»), extras, líneas que se agrupan, limpieza de lo que ya no está en la carta, totales, objetivo, texto del pedido, enlaces de WhatsApp y https. |
| `class32-order-engine.js` | Bloque en la ficha, botón «Pedido» (en la barra y dentro de la ficha, que tapa la barra), bolsa lateral, vuelo y salida. |
| `class32-order-studio.js` | Pestaña «Pedido» del Studio. |
| `styles-v32.css` | Estilos. Heredan `--accent`, `--ink` y `--paper` de la marca. |
| `class4-runtime-guard.js` | Carga progresiva: con el módulo apagado no se descarga nada. |
| `class4-config.js` | Valores de LÚMINA. |
| `presets/MAREA-ORDER.json` | MAREA. |

Reglas:

- Un precio que no se entiende **no es cero**: el plato queda «Precio a consultar» y no se puede añadir.
- La bolsa guarda referencias (plato, extras, cantidad), nunca precios. Siempre se recalcula con la carta vigente, y lo que ya no existe o ya no se puede pedir sale de la bolsa.
- Los extras de cada plato se guardan como **lista** `[{dishId, extras}]`. Al importar otro restaurante, una lista se sustituye entera; un objeto con claves se mezclaba con el del restaurante anterior, como detectó la prueba con MAREA.
- El motor no conoce ningún plato, extra ni texto: todo llega de `modules.order` y `dishes`.

## 4. Studio (pestaña «Pedido»)

- **Generales:**
  - publicar el pedido;
  - salida (prueba, WhatsApp o enlace), con su teléfono, la primera línea del mensaje y el enlace https con su texto;
  - moneda;
  - vuelo a la bolsa.
- **Objetivo:** mostrar u ocultar, importe, premio y los dos textos.
- **Textos:** «Pedido», el título de la bolsa y el botón de añadir.
- **Extras para toda la carta.**
- **Plato a plato:**
  - «Se puede pedir desde la web»;
  - sus extras (nombre y precio, que admite «4,5»);
  - «Ver la ficha ↗», que cierra el Studio y abre la ficha de ese plato.
- **Precio:** se lee de «Platos» y no se edita aquí.

## 5. Dos restaurantes

| | LÚMINA (valores por defecto) | MAREA (`presets/MAREA-ORDER.json`) |
|---|---|---|
| Salida | Prueba | WhatsApp (sin teléfono: bloqueado y lo explica) |
| Objetivo | 60 € → «el postre de la casa» | 45 € → «una copa de vermut» |
| Extras comunes | Pan de masa madre y aceite (3,50 €) | — |
| Extras por plato | Uno por cada plato (gamba extra, trufa, foie…) | Pan de cristal, alioli, ración extra de sepia, helado de leche merengada |
| Bolsa | `restaurant-order:lumina` | `restaurant-order:marea` |

## 6. Guardado local, backend simulado y servicios reales

| Nivel | Qué hace | Qué no hace |
|---|---|---|
| **Local** | La bolsa se guarda en `localStorage`, una por restaurante, y sobrevive a la recarga. | No sale del navegador. |
| **Simulado** | «Confirmar pedido (prueba)» crea una referencia `P-XXXX` y guarda el pedido en el navegador (`last`). Lo dice en pantalla. | No llega a cocina ni se cobra. |
| **Real** | WhatsApp abre `wa.me` con el pedido escrito (líneas, extras, total, nombre y nota), solo si el teléfono es válido. El enlace lleva a la página de pedidos del restaurante, solo si es https. | Sin pagos. La web no hace ninguna petición a WhatsApp por su cuenta: el pedido sale cuando el cliente lo envía. |

## 7. Verificación

```
node tests/class32-order-e2e.mjs        → 50/50 CLASS32_ORDER_PASS
node tests/record-order-video.mjs       → tests/video/order-desktop.mp4 · order-mobile.mp4 · order-marea-desktop.mp4
```

Regresiones en esta rama (10/12/2026):

| Comando | Resultado |
|---|---|
| `node scripts/class4-static-check.mjs` | PASS |
| `node tests/project-model.mjs` | PROJECT_MODEL_PASS |
| `node tests/class21-unified-product-detail-e2e.mjs` | PRODUCT_DETAIL_PASS |
| `node tests/studio-real-preview-e2e.mjs` | sin fallos (overflow 0) |
| `node tests/class19-motion-library-e2e.mjs` | MOTION_LIBRARY_PASS |
| `node tests/class26-anatomy-e2e.mjs` | 48/48 PASS |
| `node tests/class20-modules-studio-integration-e2e.mjs` | **FALLA, también en `main` 388e48a** (pestaña «Módulos»; el arreglo está en la PR #68) |

La prueba cubre:

- el modelo;
- OFF es OFF;
- la ficha con los extras de ESE plato;
- el total con extra y cantidad;
- el vuelo y el anuncio para lectores de pantalla;
- líneas agrupadas;
- la bolsa: total, objetivo, «+», «Quitar» y Escape;
- la recarga;
- las salidas de prueba, WhatsApp (sin y con teléfono) y enlace (http o https);
- plato no disponible y sin precio;
- móvil;
- movimiento reducido (sin vuelo);
- ráfaga de doce cambios;
- apagar con la ficha abierta;
- Studio → página → Preview real → recarga;
- MAREA, y LÚMINA reimportada.

Las capturas están en `tests/screenshots/class32-order/`.

## 8. Límites conocidos

- El bloque vive en la ficha **compartida** (`#dish-detail`), que usan los motores del GROUP A. Pizza (diálogo propio de Class 21), Dish Stage y Product Rail tienen su propia ficha. En ellos se puede pedir por la API (`RestaurantOrder.add(id)`), pero todavía no muestran el bloque.
- No hay pagos ni recepción de pedidos en servidor: eso llegará con la Platform Layer.
- La bolsa es por navegador: no se comparte entre dispositivos.

## Bebidas de la Bodega (13/12/2026)

Los vinos de la Bodega (Class 36) se pueden pedir por copa y por botella.

- **Cuándo.** Con el Pedido y la Bodega publicados. En el Studio del Pedido, «Vinos de la Bodega por copa y botella» viene encendido; apagado, las bebidas salen del catálogo y de la bolsa.
- **Dónde.** En la ficha del vino que se saca de la estantería: un botón «Añadir» junto a cada precio. Sin Pedido publicado no aparece.
- **Ids.** `bodega:<vino>:copa` y `bodega:<vino>:botella`. Un vino sin id se numera como en la Bodega (`vino-N`).
- **Precio.** El que escribe el restaurante en la Bodega, leído con las mismas reglas que el de los platos: si no se entiende, la bebida queda «a consultar» y no se puede añadir. Las bebidas no llevan extras y se pueden marcar como no disponibles con su id.
- **Bolsa.** La bolsa sigue guardando referencias, no precios: si la Bodega se apaga o el vino desaparece, la línea sale al recalcular.
- **API.** `RestaurantOrder.orderable(id)` dice si algo se puede pedir ahora; `RestaurantOrder.add(id,{from})` acepta el botón de origen; el evento `restaurant:order-ready` avisa a otros motores cuando el Pedido cambia.
- **Pruebas.** `tests/class32-order-e2e.mjs` (modelo: copa y botella, «a consultar», no disponibles, total con plato y botella, apagado) y `tests/class36-cellar-e2e.mjs` 6b (botones solo con Pedido, la bebida entra en la bolsa, la bolsa la muestra con su precio, apagar los vinos la saca). La contraprueba con el motor anterior de la Bodega falla.

## Variantes de precio (13/12/2026)

Un plato puede tener variantes con precio propio: media y entera, ración y media ración, 6 o 12 unidades…

- **Configuración.** `modules.order.variants` es una LISTA `[{dishId, options:[{id,label,price}]}]`, como `dishExtras`: al importar otro restaurante se sustituye entera. Una opción sin etiqueta o sin precio legible se descarta, y un id repetido también.
- **Precio.** Con variantes, el precio de la línea es el de la variante elegida; el de la carta deja de contar. Por eso un plato con variantes se puede pedir aunque su precio en la carta no se entienda («según tamaño»). Los extras se suman encima.
- **Ficha.** Un grupo «Ración» (texto en `labels.variant`) con una opción por variante y su precio; la primera viene elegida y el total del botón sigue a la elegida.
- **Bolsa.** Una línea por plato y variante (clave `plato@variante|extras`). La bolsa dice la variante y el texto del pedido la pone entre paréntesis: «2 × Pizza (Entera)». Sin variante, la clave es la de siempre, así que las bolsas guardadas antes siguen valiendo. Si la variante guardada ya no existe, la línea pasa a la primera; si el plato ya no tiene variantes, la línea vuelve al precio de la carta.
- **Hornada (5.16).** Cuenta por plato, sume la variante que sea.
- **Studio.** En la tarjeta de cada plato, «Variantes de precio»: «Añadir variante», etiqueta, precio y «Quitar». La lista vacía quita el plato de `variants`.
- **Otros motores.** `RestaurantOrder.add(id,{variant})` y `RestaurantOrder.variants(id)`. La Mesa giratoria (Class 34) enseña las variantes en su ficha, encima de las raciones.
- **Pruebas.** `tests/class32-order-e2e.mjs`: 4 comprobaciones del modelo y el recorrido 3b (Studio → ficha → bolsa → recarga, 7 comprobaciones). `tests/class34-turntable-e2e.mjs`: elegir «Entera» en la mesa y que llegue esa, con su precio.

