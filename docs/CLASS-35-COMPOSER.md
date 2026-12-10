# Class 35 · Arma tu plato (y Caja mixta)

**Rama:** `feature/arma-tu-plato`, creada desde `main@388e48a`. **PR en borrador**: fuera de Producción y sin fusionar.
**Clave de datos:** `modules.composer`. **Apagado por defecto.**

El cliente compone sobre la carta del restaurante, de dos maneras (`mode`):

- **Menú** (`menu`, como el probador de la referencia):
  - los grupos (entrante, principal, postre…) con sus platos a los lados;
  - en el centro, una bandeja con el plato elegido de cada grupo;
  - al pulsar otro plato, su foto **vuela** desde la miniatura a su sitio y la anterior se va;
  - el pie dice «Entrante · … · Principal · … · Postre · …»;
  - un grupo opcional se puede dejar en «Sin»;
  - pulsar un plato de la bandeja abre su ficha al lado («Principal · 02 / 02», precio, descripción, flechas para cambiarlo y «Ver la ficha» de Class 21);
  - abajo, el total y «Añadir al pedido», que mete el menú entero en el Pedido (Class 32), plato a plato.
- **Caja mixta** (`box`, como la nevera de sprig):
  - una caja de N huecos;
  - cada pulsación en un plato lo hace volar al siguiente hueco libre, y pulsar un hueco lo vacía;
  - «Rellenar al azar», «Vaciar», recuento «4 / 6», resumen «2 × …» y total;
  - con la caja completa, «Añadir al pedido» mete cada plato con las raciones que hay dentro.

## 1. Referencias: observado frente a inferido

| Fuente | Observado | Inferido para restauración |
|---|---|---|
| Vídeo 100137, Fitting Room | Un modelo en el centro; chaquetas arriba y pantalones abajo, a izquierda y derecha. Al elegir una prenda, el modelo la lleva puesta y el pie cambia («Jacket · Midnight Hooded Puffer — Pant · Olive Panel Cargo»). Al pulsar la prenda puesta, una ficha lateral cubre el lado derecho: «Jacket · 02 / 06», foto, nombre, talla, detalles y «Add to cart». Contador del carrito arriba. | La bandeja es el «modelo»: cada grupo del menú tiene su sitio, y el plato elegido se sienta en él. Los grupos van a los lados como las prendas. La ficha lateral es la del plato, con flechas para cambiarlo, y «Añadir» manda el menú al Pedido. |
| Vídeo 234831, sprig, «Your fridge» (0:15–0:23) | «Mix a 12-pack»: una caja de 12 huecos que se llena lata a lata al pulsar cada sabor; recuento «7 / 12»; «Fill the rest at random», «Empty»; «Add mixed pack» sólo se activa con la caja llena; totales al final. | La caja mixta: raciones para compartir, caja de pasteles o bandeja de la lonja. Se pide con la caja llena (configurable). |

No se ha copiado ni código ni imágenes: la técnica está reescrita, y las fotos son las de la carta.

**Por qué no capas de ingredientes:** la idea inicial era componer un plato por capas, como Class 26. LÚMINA es un restaurante mediterráneo de autor y no tiene platos por capas en su carta. La única hamburguesa por capas del repositorio es material de revisión de Class 26 y no está en ninguna carta, así que usarla sería inventar contenido. Por eso el motor compone **platos enteros de la carta**. Con fotos por capas del propio restaurante, el mismo modo menú sirve tal cual: cada grupo es una capa y su sitio en la bandeja, su posición.

## 2. Comparación con el código existente

- **Class 26 (Anatomía):** despieza un plato. Aquí se compone con varios platos. Se reutiliza la idea de las fotos recortadas.
- **Class 32 (Pedido):** «Añadir» llama a `RestaurantOrder.add(id,{qty})` por cada plato. Si un plato se puede pedir lo decide el catálogo del Pedido (`RestaurantOrderModel.catalog`). Sin Pedido, el botón no aparece y el total sigue a la vista.
- **Precios:** salen siempre de la carta (`dish.price`), la misma fuente que usa el Pedido, con las mismas reglas de lectura («€28», «28,50 €», «1.250,00 €»). Un precio que no se entiende no cuenta como cero: el total queda «a consultar». En el Studio no se escribe ningún precio.
- **Class 21:** «Ver la ficha» abre la ficha compartida con `RestaurantProductDetail.open(id)`.
- **Fotos:** la recortada del plato si la carta la tiene (`cutout` o el recorte del carrusel de profundidad). Si no, la foto normal, que se puede recortar en círculo (`stage.crop: "round"`, lo que usa MAREA).

## 3. Arquitectura

| Archivo | Papel |
|---|---|
| `class35-composer-model.js` | Modelo puro: grupos y platos desde la carta, la elección por grupo, los sitios en la bandeja (`layout`), la caja (`boxAdd`, `boxRemove`, `boxRandom`, `boxCounts`), los precios y el total. |
| `class35-composer-engine.js` | La sección, antes de «Visita». Los dos modos, el vuelo de la miniatura a su sitio, la ficha, el total y el Pedido. |
| `class35-composer-studio.js` | Pestaña «Arma tu plato» del Studio. |
| `styles-v35.css` | Estilos. Heredan `--accent`, `--ink`, `--paper` y la serif del sitio. |
| `class4-runtime-guard.js` | Carga progresiva: con el módulo apagado no se descarga nada. |
| `class4-config.js` | Valores de LÚMINA. |
| `presets/MAREA-COMPOSER.json` | Configuración de MAREA. |

**Reglas:**
- El motor no conoce grupos, platos, fotos ni textos.
- Doce cambios seguidos dejan una sola sección.
- Si la pestaña está en segundo plano y la animación no termina, el vuelo se da por llegado a los 800 ms: nunca queda un hueco invisible.

**Accesibilidad:**
- Todo son botones con su nombre; lo elegido lleva `aria-pressed`.
- La ficha recibe el foco al abrirse; Escape la cierra y devuelve el foco a ese plato de la bandeja.
- Un aviso `aria-live` dice lo elegido y el recuento de la caja.

**Movimiento reducido:** no hay vuelos; el plato aparece en su sitio al momento.

## 4. Studio (pestaña «Arma tu plato»)

**General:**
- publicar la sección y elegir el modo (menú o caja mixta);
- textos: antetítulo, titular, entradilla, botón del pedido, nombre del total y botón de la ficha;
- la bandeja: color, borde, y si las fotos van recortadas o en círculo.

**Modo menú, cada grupo:**
- nombre (sale arriba de sus platos y en el pie);
- opcional o no;
- sus platos: plato de la carta, nombre propio, foto propia (subir, Media Library o volver a la foto del plato) y quitar;
- añadir plato, subir y bajar el grupo, quitarlo, y «Ver en la página ↗», que abre la ficha de ese grupo;
- «Añadir grupo» (hasta 4; hasta 6 platos por grupo).

**Modo caja:**
- huecos (2–12), columnas (2–6) y si hay que llenarla para pedir;
- textos: recuento («{n} / {max}»), aviso mientras falta («Faltan {n}…»), botones de azar y vaciar;
- qué platos de la carta se pueden meter (hasta 8), o «Volver a los platos de la carta».

## 5. Dos restaurantes

| | LÚMINA (por defecto) | MAREA (`presets/MAREA-COMPOSER.json`) |
|---|---|---|
| Modo | Menú: «Arma tu menú» | Caja: «La bandeja de la lonja», para compartir |
| Platos | Entrante (gamba, atún, alcachofa) · Principal (lubina, presa) · Postre opcional (cítricos), de su carta y con foto recortada | Sus 3 platos, con foto del plato recortada en círculo |
| Bandeja | Crema con borde dorado | Azul noche con borde cobre, 6 raciones en 3 columnas |
| Textos | «Añadir el menú al pedido», «Tu menú» | «Pedir la bandeja», «{n} de {max} raciones», «Que elija la cocina» |

## 6. Guardado local, backend simulado y servicios reales

| Nivel | Qué hace |
|---|---|
| **Local** | La configuración se guarda en el Project State del navegador y las fotos en la Media Library compartida. Lo elegido en la bandeja o en la caja vive sólo mientras la página está abierta. El pedido lo guarda Class 32, en su propio almacenamiento local. |
| **Simulado** | Este motor no envía nada. |
| **Real** | No hay servicios externos. |

## 7. Verificación

```
node tests/class35-composer-e2e.mjs       → 55/55 CLASS35_COMPOSER_PASS
node tests/record-composer-video.mjs      → tests/video/composer-desktop.mp4 · composer-mobile.mp4 · composer-marea-desktop.mp4
```

Lo que prueba:
- el modelo;
- que apagado no carga nada;
- que grupos, platos, fotos y precios salen de la configuración y de la carta (la prueba no conoce ningún id);
- **menú:** un clic real en otro plato lo hace volar a su sitio (los píxeles cambian), y cambian el pie y el total; «Sin» en el grupo opcional; la ficha de ESE plato con su grupo, «0k / 0n», precio y foto; la flecha de la ficha; «Ver la ficha»; Escape y el foco; Intro sobre un plato;
- **caja:** cada clic vuela al siguiente hueco; quitar; al azar; vaciar; recuento y total;
- el **Pedido**, que se prueba de dos maneras:
  - en esta rama (sin Class 32), con el contrato público de `RestaurantOrder`;
  - en la rama de revisión, con el Pedido real: el menú entra plato a plato y la caja, con sus raciones;
- el móvil, con toques reales: bandeja arriba, los grupos debajo en el orden del menú y la ficha bajo la bandeja; la caja cabe en la pantalla;
- el movimiento reducido (sin vuelos);
- la ráfaga de cambios y el apagado;
- el recorrido Studio → página → Preview real → recarga, también el cambio a modo caja;
- MAREA, y LÚMINA reimportada.

**Regresiones en esta rama (10/12/2026):**
- `scripts/class4-static-check.mjs`: pasa.
- `tests/project-model.mjs`: pasa.
- `tests/class21-unified-product-detail-e2e.mjs`: pasa.
- `tests/studio-real-preview-e2e.mjs`: pasa.
- `tests/class19-motion-library-e2e.mjs`: pasa.
- `tests/class26-anatomy-e2e.mjs`: 48/48, pasa.
- `class20` y `class14` fallan también en `main` (los arregla la PR #68).

## 8. Límites

- El precio del menú es la suma de los platos de la carta. Un precio cerrado de menú o de caja («menú del día a 24 €») necesita antes un precio de pack en el Pedido.
- Lo elegido no se guarda al recargar; el pedido sí (Class 32).
- Hasta 4 grupos con 6 platos cada uno, y hasta 8 platos en la caja.
