# CLASS 28 — Carta sincronizada

Estado: **experimento en rama** (`feature/carta-sincronizada`, PR en borrador). No está en
`main` ni en Producción. Apagada por defecto (`modules.syncedCatalog.enabled:false`).

## 1. La referencia, desmontada

`Grabación 2026-12-09 211941.mp4` (archivo `archive/referencias-video-2026-12-09`), 8,8 s,
2558×1438. Catálogo de moda: una columna de producto a la izquierda y una foto grande de
modelo a la derecha.

| | Observado en el vídeo | Inferido |
|---|---|---|
| Disparador | El cursor no se mueve en toda la grabación y la página avanza | Rueda / scroll, no clic |
| Lista (izq.) | Los recortes suben en columna, un puesto por paso; el activo va centrado y más grande, los vecinos más pequeños y apagados | Posición continua ligada al scroll, con reposo en cada producto |
| Vista (dcha.) | La foto del modelo cambia en **horizontal**, con desenfoque de movimiento fuerte en el cruce | Su curva NO es la de la lista: se queda quieta mientras la lista ya se mueve y después cruza deprisa |
| Selección | Nombre y precio cambian una vez por producto, coincidiendo con la foto, no con la lista | Un único índice activo, derivado de la vista |
| ~0:06 | Aparece una galería a dos columnas | Otra sección; fuera de este corte |

Lo que hace que funcione: **dos trayectorias distintas sobre una sola selección**. Si las dos
pistas se movieran con la misma curva sería un carrusel; el desfase es lo que da la
sensación de que la foto «llega» cuando el producto ya está elegido.

## 2. ¿Lo podía hacer ya el repo?

No. Todos los motores de carta mueven una pista con una curva:

| Motor | Pistas | Curva | Selección |
|---|---|---|---|
| Depth Carousel (class8) | 1 (profundidad) | la del Orbital Engine | `#dish-counter` |
| Dish Stage (class13) | 1 | `position` | derivada de `position` |
| Cinematic Product Rail (class15) | 1 (horizontal) | `railProgress` | derivada de `railProgress` |
| Kinetic Product Selector | 1 (rail) + hero que se **sustituye** | — | clic / flechas / arrastre |
| Scroll Traveler (class14) | 1 objeto entre secciones | por tramos | — |

El hero del Kinetic Selector cambia de imagen, pero no tiene trayectoria propia (no hay
posición intermedia que medir). Hacía falta un motor nuevo; se reutiliza todo lo demás.

## 3. Arquitectura

```
modules.syncedCatalog          dishes[i].catalog (opcional)
  enabled, dishIds[], eyebrow,   caption
  title, palette{bg,ink,accent}, packshot {src|ref, alt}
  motion{lag, blur}              view     {src|ref, kind:image|video, alt}
            │
            ▼
class28-synced-catalog-model.js   PURO: progreso → {list, view, active, speed}
            │                       listPos: continua con reposo (DWELL .30)
            │                       viewOf:  espera `lag` del tramo y cruza con inOut
            ▼
class28-synced-catalog-engine.js  DOM: sticky + 1 listener pasivo de scroll
            │                       lista vertical (móvil: horizontal) · vista horizontal
            │                       desenfoque = velocidad REAL entre frames (se apaga al parar)
            ▼
class28-synced-catalog-studio.js  pestaña «Carta sincronizada» en el Studio actual
```

- **Sin datos fijados en el motor.** Si un plato no tiene `catalog`, se usan campos que ya
  tiene: `depthCarousel.asset` o `image` para el recorte; `anchorScene.image` o `image`
  para la vista. Por eso LÚMINA funciona sin tocar `class4-config.js`.
- **Carga progresiva** (`class4-runtime-guard.js`): OFF no descarga nada; ON carga modelo
  + motor + `styles-v28.css`; el panel sólo con el Studio abierto.
- **Reutilizado:** `RestaurantStudioConfig.set` (mismo guardado), `RestaurantMedia` /
  `RestaurantMediaPicker` (Media Library), el Preview real del Studio, `#import-config`.
- **Nuevo:** las tres piezas de arriba, `styles-v28.css`, el preset MAREA, los recortes de
  MAREA (`assets/synced-catalog/marea/`, generados de `assets/half-orbit/dishes-transparent`
  con `scripts/synced-catalog/build-marea-packshots.py`).

### Decisiones de diseño → controles del Studio

| Decisión | Control | Efecto medido en el gate |
|---|---|---|
| Qué platos y en qué orden | casilla por plato (`dishIds`) | orden `dish-03,dish-01` respetado |
| Cuánto espera la vista | «Retardo de la vista» 0–0,8 | lag .38 → .10: a mitad de tramo la vista pasa de .03 a .35; la lista sigue en .50 |
| Desenfoque | casilla | MAREA lo apaga |
| Foto o vídeo como vista | subir archivo / Media Library | un `.webm` subido se pinta como `<video>` |
| Recorte, texto | subir / campo | — |
| Paleta, antetítulo, titular | color / campos | MAREA `#0c1a1d` |

### Dos restaurantes

| | LÚMINA (defaults) | MAREA (`presets/MAREA-SYNCED-CATALOG.json`) |
|---|---|---|
| Platos | 6, los del Project State | 3 propios (`m-01..03`) |
| Lista | `depth-carousel/dish-0N-food.webp` | `synced-catalog/marea/*.webp` |
| Vista | fotos de escena (`anchor-scenes`) | **vídeos** (`memories-review/*.webm`, marcados DEMO) |
| Curva | lag .38, desenfoque | lag .55, sin desenfoque |
| Paleta | crema / óxido | petróleo / arena |

Los vídeos de MAREA son los del dataset de revisión de Class 23: sirven para probar que
la vista admite vídeo, no para publicar (llevan el rótulo «DEMO · REVIEW» en la imagen).

### Accesibilidad y reduced-motion

- La lista es un `listbox` de botones; el activo lleva `aria-selected` y es el único con
  `tabIndex=0`. Nombre, contador y texto están en una región `aria-live="polite"`.
- `prefers-reduced-motion`: el progreso se redondea al plato más cercano: sin tránsito,
  sin desenfoque, y los vídeos no se reproducen solos.
- Sólo se reproduce el vídeo del plato activo, y sólo con la sección a la vista.

## 4. Verificación

```bash
node tests/class28-synced-catalog-e2e.mjs        # 72/72 CLASS28_SYNCED_CATALOG_PASS
node tests/record-synced-catalog-video.mjs       # tests/video/synced-catalog-{desktop,mobile,marea-desktop}.mp4
```

El gate mide en el DOM, no en el modelo: posiciones reales de cada recorte y cada
encuadre a 1440×900 y 390×844, ida y vuelta, y 40 pasos finos por tramo. Capturas en
`tests/screenshots/class28-synced-catalog/` (`d-`/`m-` 01 reposo · 02 lista adelantada ·
03 vista cruzando · 04 llegada; `05-studio-control*`; `06/07-marea-*`; `r-reduced-motion`).

Regresión encontrada y cubierta: enfocar un recorte fuera de cuadro (clic o Tab)
desplazaba el contenedor `overflow:hidden` y descuadraba el escenario; ahora es
`overflow:clip` y el gate lo comprueba.

### Local, simulado, real

| | Qué es | Probado |
|---|---|---|
| Guardado local | IndexedDB `restaurant-class4` (un proyecto) + Media Library en el mismo almacén | Sí: edición → recarga |
| Backend simulado | Ninguno en esta rama | — |
| Servicios reales | No se ha desplegado (Vercel) ni se usa Supabase | No |

«Otro restaurante» se prueba a nivel de Project State con export/import, que es la
frontera que existe hoy. El hallazgo de Class 27 sigue vigente: «Exportar JSON» escribe
v5 `{format, project}` y «Importar JSON» sólo lee `config`, así que el gate guarda LÚMINA
como `{config}`.

## 5. Pendiente

- Galería de dos columnas que aparece en la referencia hacia 0:06: fuera de este corte.
- Vídeos propios para MAREA (los actuales son de revisión).
- Preview desplegado.
