# Class 33 · Rayos X

**Rama:** `feature/rayos-x` (desde `main@388e48a`). **PR en borrador**, fuera de Producción y sin fusionar.
**Clave de datos:** `modules.xray`. **Apagado por defecto.**

Es una sección con una foto grande. Una lente circular sigue al cursor (en el móvil, se coloca donde tocas) y deja ver lo que hay **dentro**, alineado con lo de fuera: el corte del plato o la cocina detrás de la sala. El titular entra palabra a palabra.

## 1. Referencia: observado frente a inferido

| Fuente | Observado | Inferido para restauración |
|---|---|---|
| Prompt OBLT (documento de prompts) | Foco circular que sigue al cursor sobre la foto exterior de una bici y deja ver su radiografía, alineada debajo. Titular que sube palabra a palabra. | Ver dentro del plato (corte de hamburguesa, croissant o tarta) o la cocina detrás de la sala. |

Las imágenes de OBLT son de una bicicleta: **no se usan**. No hay código copiado; la técnica (dos capas alineadas y una máscara radial que sigue al cursor) está reescrita para este proyecto.

## 2. Material disponible y decisión

En el repositorio **no hay ningún par de fotos alineado** de plato entero y plato cortado. Los vídeos «sala · noche» y «servicio · cocina» de `assets/memories-review/` son marcadores de demostración: círculos con un rótulo, sin imagen real.

Por eso, cada escena puede verse de dos maneras:
- **Con foto de dentro** (lo que debe aportar el restaurante): la lente enseña esa foto. Tiene que tener **el mismo encuadre** que la de fuera, con la cámara quieta en el mismo sitio: plato entero y plato cortado, o sala y cocina.
- **Sin foto de dentro:** la lente revela la **misma** foto con otra mirada, «radiografía» o «calor». Son filtros SVG que pasan la foto a luminancia y la recolorean. Está alineada siempre, porque es la misma imagen, y funciona con cualquier carta desde el primer día.

**Pendiente del restaurante:** hacer las fotos de corte alineadas y subirlas en Studio → Rayos X → «Foto de dentro».

## 3. Comparación con el código existente

- **Class 26 (Anatomía):** despieza el plato en capas que se separan. Rayos X no despieza: mira a través, con una lente que el visitante mueve.
- **Class 21 (ficha):** «Ver la ficha» abre la ficha compartida del plato con `RestaurantProductDetail.open(id)`.
- **Class 06 (idioma):** los nombres de los platos llegan traducidos con `i18n[idioma].dishes`.
- **Lo nuevo:**
  - la lente con muelle y con el reposo detectado;
  - las dos miradas sin foto;
  - el titular palabra a palabra;
  - el conmutador accesible;
  - el panel de Studio.

## 4. Arquitectura

| Archivo | Papel |
|---|---|
| `class33-xray-model.js` | Modelo puro: escenas desde la carta (`fromMenu`) o elegidas (`items`), foto de dentro → mirada «foto», rangos de la lente, muelle `follow` y titular en palabras. |
| `class33-xray-engine.js` | Sección antes de «Visita», lente con el ratón, el toque o el teclado, «Ver dentro / Ver fuera», pestañas de escena y «Ver la ficha». |
| `class33-xray-studio.js` | Pestaña «Rayos X» del Studio. |
| `styles-v33.css` | Estilos. Heredan `--accent`, `--ink`, `--paper` y la serif del sitio. |
| `class4-runtime-guard.js` | Carga progresiva: con el módulo apagado no se descarga nada. |
| `class4-config.js` | Valores de LÚMINA. |
| `presets/MAREA-XRAY.json` | Configuración de MAREA. |

Reglas:
- El motor no conoce platos, fotos ni textos: todo llega de `modules.xray` y de `dishes`.
- La foto nueva se decodifica antes de cambiarla, así que nunca hay un fotograma vacío.
- Cada cambio de objetivo invalida el reposo de la lente.
- Doce cambios seguidos dejan UNA sección.

**Accesibilidad:**
- la foto se puede enfocar con el teclado: la lente aparece en el centro, las flechas la mueven, Intro destapa y Escape cierra;
- «Ver dentro» destapa la foto entera;
- con movimiento reducido no hay lente que persiga, solo el conmutador, y el titular aparece ya colocado.

## 5. Studio (pestaña «Rayos X»)

- **Generales:**
  - publicar la sección;
  - antetítulo, titular y entradilla;
  - los avisos para ratón y para móvil;
  - los dos botones;
  - la mirada por defecto;
  - cuántos platos de la carta se usan si no hay escenas propias;
  - la lente: tamaño, borde difuminado, rapidez y color del aro.
- **Escenas:**
  - nombre, pie y plato de la carta (que da la foto de fuera y «Ver la ficha»);
  - mirada;
  - foto de fuera y foto de dentro (subir, Media Library o quitar);
  - orden, quitar y añadir;
  - «Ver en la página ↗»;
  - «Volver a los platos de la carta».
- Al editar la primera escena, las de la carta se guardan como escenas propias, sin perder ninguna.

## 6. Dos restaurantes

| | LÚMINA (valores por defecto) | MAREA (`presets/MAREA-XRAY.json`) |
|---|---|---|
| Escenas | Los 3 primeros platos de la carta | 3 escenas propias: arroz, gamba y postre |
| Mirada | Radiografía | Calor (la gamba, radiografía) |
| Lente | 34 % del lado corto, aro claro | 42 %, borde más difuminado, aro anaranjado y más lenta |
| Textos | «Lo que no se ve también se cocina» | «El calor que no se ve en la foto» |

## 7. Guardado local, backend simulado y servicios reales

| Nivel | Qué hace |
|---|---|
| **Local** | La configuración se guarda en el Project State del navegador, como el resto del Studio, y las fotos en la Media Library compartida. |
| **Simulado** | No aplica: el motor no envía nada. |
| **Real** | No hay servicios externos. Las fotos son las de la carta o las que sube el restaurante. |

## 8. Verificación

```
node tests/class33-xray-e2e.mjs        → 40/40 CLASS33_XRAY_PASS
node tests/record-xray-video.mjs       → tests/video/xray-desktop.mp4 · xray-mobile.mp4 · xray-marea-desktop.mp4
```

La prueba cubre:
- el modelo;
- OFF es OFF;
- las escenas son los platos de la carta, leídos de la configuración;
- una sección, antes de «Visita»;
- el titular por palabras;
- la lente sigue al **ratón real**, y lo que enseña dentro es distinto de lo de fuera (se comparan los **píxeles**);
- la lente se cierra al salir el ratón;
- «Ver dentro» y «Ver fuera»;
- las pestañas y «Ver la ficha» de ESE plato;
- el teclado;
- con foto de dentro, la lente enseña esa foto sin filtro;
- el móvil (tocar deja la lente; foto 4:5);
- el movimiento reducido;
- la ráfaga y el apagado;
- Studio → página → Preview real → recarga;
- MAREA, y LÚMINA reimportada.

Regresiones en esta rama (10/12/2026):
- `scripts/class4-static-check.mjs`: PASS.
- `tests/project-model.mjs`: PROJECT_MODEL_PASS.
- `tests/class21-unified-product-detail-e2e.mjs`: PRODUCT_DETAIL_PASS.
- `tests/studio-real-preview-e2e.mjs`: sin fallos.
- `tests/class19-motion-library-e2e.mjs`: MOTION_LIBRARY_PASS.
- `tests/class26-anatomy-e2e.mjs`: 48/48.
- `class20` y `class14` fallan también en `main`; no se ejecutan aquí.

Las capturas están en `tests/screenshots/class33-xray/`.

## 9. Límites

- Sin la foto de corte del restaurante, lo que se ve dentro es una mirada sobre la misma foto, no el interior real. Lo dice la entradilla de LÚMINA.
- Una sola sección por página.
