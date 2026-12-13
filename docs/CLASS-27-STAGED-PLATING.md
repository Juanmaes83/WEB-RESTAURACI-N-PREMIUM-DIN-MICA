# CLASS 27 — EMPLATADO POR ETAPAS

> Un plato propio en tres estados —suspendido, descompuesto y servido— recorrido con el
> scroll nativo. Las mismas piezas viajan de una composición a la siguiente y terminan en
> el plato. Section Experience del Studio de siempre, apagada por defecto.

Referencia: BAAN · `Grabación 2026-12-09 212045.mp4` (rama
`archive/referencias-video-2026-12-09`, commit `8f920f7`). 16,53 s, 1928×996, 30 fps.

---

## 1. Desglose de la referencia

Fotogramas extraídos con FFmpeg a 10 fps del tramo 0:10–0:14 y a 5–6 fps del resto. La
columna «Observado» recoge lo que se ve en la grabación; «Inferido» es hipótesis sobre su
implementación. El código de BAAN no se ha inspeccionado.

### Objeto

| | |
|---|---|
| Observado | Un único objeto: fideos levantados con palillos, con gamba, lima y brotes. Recorte sin fondo, sin marco. Ocupa ~30 % del ancho, a la derecha del titular. |
| Observado | 0:10,1–0:10,6: el objeto mantiene su posición en la ventana (la lima no se desplaza más de ~5 px entre fotogramas) mientras el resto de la página sube. Su mitad inferior cuelga ya sobre el capítulo claro; los palillos siguen sobre el naranja. No hay recorte en la frontera. |
| Observado | 0:10,6–0:10,8: los palillos desaparecen, la masa de fideos se retuerce en una columna helicoidal y la gamba se separa por arriba. |
| Inferido | La deformación de la columna y las salpicaduras (0:12,1–0:13,0) son material prerenderizado —vídeo o secuencia— y no capas animadas: hay fluidos, hebras que cambian de forma y desenfoque de movimiento propio. |

### Disparador

| | |
|---|---|
| Observado | El cursor permanece inmóvil (≈1118,868) durante todo el tramo, así que el avance viene de la rueda o del trackpad, no de un clic. |
| Observado | La frontera naranja/claro sube a velocidad casi constante: 295 → 255 → 212 → 167 → 120 → 72 px (escala del contact sheet) en pasos de 0,1 s, ≈1350 px/s a resolución real. |
| Observado | 0:10,8–0:13,6: la cabecera «THE INGREDIENT BALLET» no se mueve; el capítulo claro está anclado mientras la secuencia avanza. |
| Inferido | Velocidad constante + capítulo anclado es compatible con dos implementaciones: scroll suave con un capítulo *pinned* y la secuencia ligada al progreso, o un *snap* por sección que dispara una línea de tiempo. La grabación no permite distinguirlas. |

### Trayectoria

| Tiempo | Observado |
|---|---|
| 0:10,15–0:10,55 | El objeto cruza el límite entre el capítulo naranja y el claro sin moverse: es la página la que pasa por detrás. Da continuidad a las dos composiciones. |
| 0:11,02–0:11,90 | La preparación se abre: gamba, lima, cacahuete, guindilla, huevo, brotes y fideos se separan en un despiece radial alrededor de la columna. |
| 0:12,10–0:12,30 | Las piezas giran alrededor de la columna (la gamba pasa de la derecha a la izquierda). |
| 0:12,25–0:12,70 | La columna se estira en vertical, las piezas convergen hacia ella. |
| 0:12,90–0:13,10 | El plato entra por debajo y la columna cae sobre él. |
| 0:13,20–0:13,40 | Aparece el emplatado final. |

### Capas

1. Fondo de capítulo (naranja → claro), por detrás de todo.
2. Titular de capítulo («LOVE AT FIRST BITE» → «A LITTLE BIT OF EVERYTHING» → «YOUR TABLE IS WAITING»). En 0:12,7 el titular de la reserva se superpone a la columna: el objeto queda por debajo del texto en ese tramo.
3. Objeto / piezas.
4. Etiquetas con línea guía, sobre el fondo claro.
5. Cabecera fija y CTA «RESERVE A TABLE».

### Texto

- Las etiquetas (Fresh lime, Roasted peanuts, Bird-eye chilli, Tiger shrimp, Bean sprouts, Wok egg, Rice noodles) aparecen escalonadas entre 0:11,1 y 0:11,8 y se apagan entre 0:12,3 y 0:12,5.
- **Observado:** en 0:12,1–0:12,3 las etiquetas siguen en su sitio mientras las piezas orbitan; la gamba se aleja de «Tiger shrimp». Las etiquetas están fijas en pantalla, no atadas a la pieza.
- El encabezado de etapa cambia a «THE INGREDIENT BALLET · 02 · THE MASTERPIECE».
- La reserva llega al final: «RESERVE A TABLE» entra con un fundido en 0:13,4–0:13,6.

### Incertidumbres

1. **Plato final:** en 0:13,2 el emplatado es una fotografía terminada que sustituye a la columna con un fundido. Las piezas del despiece no llegan una a una al plato. Este encargo exige lo contrario.
2. **Vuelta atrás:** en 0:14,8–0:15,3 la página salta al primer capítulo con el fondo vacío y el titular se revela de nuevo. Es un salto (o un scroll muy rápido), así que la grabación no muestra si la secuencia se desanda fotograma a fotograma.
3. **Scrub o reproducción:** ver *Disparador*.
4. **Móvil:** la grabación es de escritorio. No establece nada sobre el original en un teléfono; nuestra adaptación se define en §5.

---

## 2. Qué se traslada y qué no

| BAAN | Emplatado por etapas |
|---|---|
| Objeto fijo que cruza la frontera entre dos capítulos | Se conserva. El escenario es *sticky*; los fondos de capítulo son capas que barren por detrás del plato. |
| Etiquetas fijas que pierden a su pieza cuando ésta se mueve | Se corrige. Cada etiqueta sigue a su pieza: se calcula en cada fotograma desde la pose de la pieza. |
| Foto terminada para el plato servido | Se sustituye. Las piezas del despiece son las que llegan al plato; no hay foto final. |
| Columna deformable prerenderizada | El elemento principal es un corte de atún: su «deformación» es el corte en lonchas, que son piezas rígidas. No hace falta vídeo. |
| Avance ambiguo (scrub o reproducción) | Scrub puro: el estado es función pura del progreso de scroll. Desandar devuelve el mismo estado. |
| Sin adaptación móvil visible | Composición propia para 390 px y alternativa con movimiento reducido (§5). |

---

## 3. Arquitectura

### Qué se mueve en el navegador y qué está prerenderizado

| Capa | Origen | Qué hace |
|---|---|---|
| 7 piezas (3 de atún, 2 de cítrico, 2 hojas) | **Prerenderizado**: Blender 5.2 headless, geometría y texturas procedurales (`scripts/staged-plating/render-pieces.py`), recorte y WebP (`build-runtime.py`). Medios propios, sin servicios de pago. | Cada pieza es un recorte **rígido** con transparencia. No hay deformación: la pieza no necesita vídeo ni secuencia de fotogramas. |
| Plato de servicio | Prerenderizado igual que las piezas, con su sombra de contacto | Entra desde abajo durante el montaje |
| Posición, giro, escala, profundidad, sombra, etiquetas, fondos, textos | **Navegador**, en cada frame, desde `stateAt(progress)` | Todo el movimiento |

No existe ninguna foto del plato acabado: el estado «servido» es la composición de las
mismas siete piezas sobre el plato. Por eso no puede haber un fundido entre fotos.

Peso: 128 KB de recortes LÚMINA, 148 KB MAREA, 41 KB de JS+CSS (sin comprimir). El
motor no se descarga si la sección está apagada.

### Archivos

| Archivo | Papel |
|---|---|
| `class27-staged-plating-model.js` | Modelo puro (UMD). `normalize`, `resolveDish`, `template(dish)` y `stateAt(p, plating)`: progreso → etapa, frontera de fondo, plato, y por pieza `{x,y,r,s,z,phase,landed,label}`. Sin DOM: mismo progreso ⇒ mismo estado, así que la reversibilidad es exacta. |
| `class27-staged-plating-engine.js` | Monta `#staged-plating` antes de `#visit` (sticky dentro de una sección alta), lee `scroll` pasivo + rAF, pinta piezas/etiquetas/fondos. Etiquetas que eligen lado según el sitio libre (en móvil, bajo su pieza). Reduced-motion: el progreso se ajusta al centro de cada etapa. API: `refresh`, `goTo`, `state`, `stateAt`, `scrollYFor`, `mediaNamespace`. |
| `class27-staged-plating-studio.js` | Pestaña «Emplatado» en el Studio actual: publicar, etiquetas, plato; por etapa antetítulo/titular/texto/CTA/fondo; por pieza etiqueta, nota e imagen (subida, Media Library, restaurar). |
| `styles-v27.css` | Escenario, copias, etiquetas, navegación de etapas; variantes móvil y reduced-motion. |
| `class4-runtime-guard.js` | Carga progresiva: sólo si `modules.stagedPlating.enabled === true`, o al abrir el Studio. |
| `class4-config.js` · `presets/MAREA-STAGED-PLATING.json` | Los datos: `dishes[].plating` (LÚMINA dish-02, MAREA dish-04) y `modules.stagedPlating`. |

### Dónde viven los datos

- **La sección**: `modules.stagedPlating = {enabled, dishId, showLabels, trackPiece}`.
  `modules` es el namespace del Project State v5 que conserva claves desconocidas.
- **El contenido**: `dishes[i].plating = {stages, palette, plate, pieces[]}`. El plato es
  el dueño de su composición, sus textos y sus medios. El motor no conoce ningún id de
  plato, ruta ni texto: si `dishId` falta, toma el primer plato con composición.
- **Medios subidos**: `RestaurantMedia` (Media Library compartida) con ref
  `project/staged-plating/<marca>/<plato>/<pieza>-<t>`.

### Reutilizado vs nuevo

| Reutilizado | De dónde |
|---|---|
| Project State, `RestaurantStudioConfig.set` → applyAll → guardado | `app-v4.js`, `project-model.js` |
| Media Library y selector | `RestaurantMedia`, `RestaurantMediaPicker` |
| Preview real del Studio (iframe hijo, solo lectura) | `studio-real-preview.js` (sin cambios) |
| Patrón sticky + progreso puro + candado de refresh | Anatomy Theater (Class 26), Scroll Traveler (Project 09) |
| Reserva | el CTA canónico `#visit-cta` |

| Nuevo | Por qué no estaba |
|---|---|
| Interpolación de **poses por pieza entre tres composiciones** con identidad estable | Anatomy separa capas en un eje; Scroll Traveler lleva UN objeto entre anclas. Ninguno recompone N piezas en otra composición |
| Aterrizaje sobre un plato que entra, con sombra ligada a `landed` | — |
| Etiquetas ancladas a piezas en movimiento, con lado elegido por sitio libre | — |
| Frontera de fondo que barre entre composiciones mientras las piezas la cruzan | — |

## 4. Verificación

```bash
node tests/class27-staged-plating-e2e.mjs        # 60 comprobaciones, escritorio + móvil + reduced-motion + Studio
node tests/record-staged-plating-video.mjs       # tests/video/staged-plating-{desktop,mobile}.mp4
```

Evidencia en `tests/screenshots/class27-staged-plating/`. Con `?platingTrack=1` la pieza
`track:true` lleva contorno discontinuo (sólo revisión).

### Guardado local, simulado, real

| Qué | Cómo se verificó |
|---|---|
| Edición → página → Preview → recarga | **Local real**: IndexedDB del navegador (`restaurant-class4`) y Media Library local |
| «Otro restaurante» | **Simulado** con el «Importar JSON» del Studio: un único slot local, se cambia de proyecto importando. El aislamiento probado es el del Project State |
| Persistencia remota y publicación por restaurante | **No verificado**: depende de Platform Layer (PR #60/#62), no incorporado aquí |

### Hallazgo previo en `main` (fuera de alcance)

«Exportar JSON» escribe Project State v5 (`{format, project:{…}}`) y «Importar JSON»
(`app-v4.js` `importConfig`) sólo lee `project.config`/`config`: reimportar un export del
propio Studio vuelve a los valores por defecto sin avisar. No se toca en esta PR.

### Regenerar los medios

```bash
blender -b --factory-startup -P scripts/staged-plating/render-pieces.py -- --set lumina --out <raw>
python -I scripts/staged-plating/build-runtime.py --raw <raw> --set lumina
node scripts/staged-plating/compose-plating.mjs lumina   # JSON de dish.plating
```
