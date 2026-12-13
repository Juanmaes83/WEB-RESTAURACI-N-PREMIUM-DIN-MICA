# Class 40 · Luz rasante

El visitante mueve una luz sobre la foto cenital de un plato y el plato responde con relieve: lo que mira a la luz se enciende con un brillo suave, lo que le da la espalda se apaga, y la sombra de contacto gira al lado contrario. Sirve para enseñar textura (el rebozado, la piel tostada, la salsa, el borde del plato) donde una foto fija la aplana.

Rama `feature/luz-rasante`. Sale de `feature/muro-carta` (PR #78) porque reutiliza los recortes cenitales del Muro (LÚMINA, ya sin huecos desde 9e30231) y la carta de MAREA (`m-01` a `m-06`) con sus fotos propias. Las pruebas con red y con recursos locales de la PR #77 vienen incluidas.

## 1. Referencias

| Referencia | Observado | Inferido para restauración |
|---|---|---|
| Vídeo 234239 **SHIO** («taller de luz») | Cinta de platos cenitales; cada uno lleva un mapa de normales hecho con Nano Banana. Panel de ajustes: «Normal relight», «Specular sheen», «Light X/Y offset», «Light height Z», «Light warmth», «Plate foot AO». Sombras en capas bajo el plato. La luz recorre el plato y el relieve cambia. | Los ajustes del panel pasan al Studio (relieve, brillo, rugosidad, ambiente, sombra, calidez y la luz de partida). La luz la mueve el visitante: cursor, dedo, teclado o, si nadie la toca, el scroll. |

Decisión propia (no se ve en el vídeo):
- en el centro del plato la luz es casi cenital y en el borde rasante (así el cursor «baja el sol» al acercarse al borde);
- el barrido con el scroll, de rasante por la izquierda a rasante por la derecha;
- la normalización contra una superficie plana: la exposición general de la foto no cambia con la luz, sólo el relieve gana o pierde (sin esto, una luz rasante oscurece el plato entero);
- «Foto original» para comparar;
- el aviso «Relieve de demostración».

## 2. Qué se reutiliza

- **La carta y sus id.** Cada plato de la Luz rasante apunta a un plato de `dishes` (`dishId`): nombre, descripción, precio y ficha salen de la carta, traducidos con `i18n`.
- **Los recortes cenitales del Muro** (`assets/menu-wall/<marca>/`): la misma foto, ahora reiluminada. No hay foto nueva.
- **La ficha compartida** (Class 21): «Ver la ficha» llama a `RestaurantProductDetail.open(dishId)`.
- **Media Library y su selector:** foto y mapa se suben o eligen desde el Studio y viajan como `{ref}` en el proyecto (`project/relight/<marca>/…`).
- **Studio, Project Model v5 y el cargador progresivo:** pestaña «Luz» que escribe en `modules.relight`; con el módulo apagado no se descarga nada (ni un mapa).

## 3. Arquitectura

| Archivo | Papel |
|---|---|
| `class40-relight-model.js` | Modelo puro (UMD): normaliza `modules.relight`, convierte cursor/teclado/scroll en luz, describe la luz con palabras, calcula el sombreado (`shade`), el tinte y la sombra. |
| `class40-relight-engine.js` | Motor: sección `#relight` antes de «Visita», lienzo WebGL con el shader, entrada (puntero con captura, teclado, scroll), sombra y textos. Sin WebGL o con el contexto perdido, luz aproximada con CSS. |
| `class40-relight-studio.js` | Pestaña «Luz» del Studio. |
| `styles-v40.css` | Escenario, sombra, punto de luz, ficha corta, tira, aproximación CSS, móvil y movimiento reducido. |
| `scripts/build-relight-normals.py` | Prepara los mapas: escala, convención OpenGL, renormaliza, aplana fuera del plato. |
| `presets/MAREA-LUZ-RASANTE.json` | MAREA con la Luz rasante encendida («Luz de lonja»). |
| `assets/relight/` | Mapas de normales (demo) y `PROVENANCE.json`. |

**El shader y el modelo hacen el mismo cálculo.** `shade(n, L, s)`:
`factor = min(1,9; (amb + (1−amb)·max(N·L,0)) / (amb + (1−amb)·max(Lz,0,05)))`, más un brillo Blinn `sheen·max(N·H,0)^(8+(1−rugosidad)·120)`, todo con el tinte cálido `[1, 1−0,14w, 1−0,3w]`. El relieve escala la parte XY de la normal. La prueba relee los píxeles del lienzo y los recalcula con `shade`: si el shader se aparta del modelo, falla.

**Entrada.** Cursor: el punto (u,v) del plato da la luz (centro cenital, borde rasante). Dedo: arrastrar sobre el plato (con `touch-action: none`, la página no se desplaza). Teclado: el plato es un grupo enfocable; las flechas mueven el mismo punto 0,2 e Inicio devuelve la luz de partida; la tira es un grupo de opciones (flechas, Inicio, Fin). La luz se anuncia por una región `aria-live` y está en la etiqueta del grupo («Gamba roja salvaje. Luz desde la derecha, rasante»). Si nadie toca la luz durante 1,4 s, vuelve a seguir al scroll.

**Movimiento reducido:** sin barrido con el scroll y la luz salta sin transición.

**Concurrencia:** una pasada de `refresh` a la vez (passToken + firma); la carga de texturas lleva un contador, así que dos cambios de plato seguidos dejan en la GPU el último.

## 4. Studio

Pestaña **Luz**:
- publicar; antetítulo, titular, entradilla, pistas (cursor y dedo), «Foto original» y «Relieve de demostración»;
- seguimiento (cursor y scroll / sólo cursor / sólo scroll) y plato inicial;
- deslizadores con su cifra: relieve, brillo, rugosidad, ambiente, sombra, calidez y la luz de partida (X, Y, altura Z);
- por plato: plato de la carta, foto cenital y mapa de normales (subir, Media Library, quitar), «Relieve de demostración», «Ver en Luz rasante ↗», mover y quitar; añadir plato (máximo 12).

Sin lista propia se usan los platos de la carta con su foto y **sin** mapa (luz aproximada); «Personalizar los platos» crea la lista para subir los mapas. Todo pasa por la Preview real del Studio y se guarda en el proyecto.

## 5. Medios (DEMO)

Doce mapas de normales generados con **Nano Banana 2.1** (`nano_banana_2_1`, Higgsfield), uno por plato (seis de LÚMINA, seis de MAREA), a partir del recorte cenital de cada plato aplanado sobre gris. 1:1, 1k, semilla 4040, 1,5 créditos cada uno; con una prueba descartada, **19,5 créditos** (saldo previo 1197). Prompt, job, URL, sha256 del recorte subido, del PNG en bruto y del WebP final en `assets/relight/PROVENANCE.json`.

- **Convención.** El prompt pedía OpenGL (+Y arriba), pero diez de los doce mapas salieron en DirectX (verde invertido). `build-relight-normals.py` lo detecta por integrabilidad (el rotacional del campo de pendientes) y los pasa a OpenGL; la comprobación con luz por la izquierda enciende el borde izquierdo de cada pieza.
- **Alineación.** Correlación de bordes con el recorte 0,43–0,56; mejor desplazamiento ≤ 2 px a 360 px (casi siempre 0).
- Son **relieve inventado por un modelo a partir de una foto**, no fotogrametría: la web lo avisa con «Relieve de demostración».

Ficha para el restaurante (sustituir los mapas de demo): por plato, **foto cenital** recortada con fondo transparente (PNG/WebP con alfa, 1:1, ≥ 1440 px, luz difusa sin sombras duras, el plato centrado y entero) y su **mapa de normales tangente** de la MISMA toma y encuadre, OpenGL (+Y arriba), mismas dimensiones. El mapa puede venir de fotometría estéreo (4–8 fotos con la luz en distintas posiciones y la cámara fija) o regenerarse con Nano Banana desde la foto real.

## 6. Verificación

`tests/class40-relight-e2e.mjs`: la prueba clave lee los píxeles del lienzo y los compara con la foto y el mapa servidos, reiluminados con `RestaurantRelightModel.shade` y la luz del estado (≥ 90 % de las muestras a ≤ 16 niveles; en la práctica, mediana ≈ 1 nivel). Matriz LÚMINA y MAREA × ratón, teclado, móvil táctil (arrastre real por CDP a 390×844) y movimiento reducido. En cada pasada:
- el plato inicial con su foto y su mapa en la GPU, la ficha y la tira;
- la luz va a donde está el cursor / el dedo / las flechas (y lo dice), la sombra al lado contrario;
- píxeles con la luz a la derecha y a la izquierda;
- «Foto original» (píxeles = foto);
- otro plato (ficha, tira y píxeles de ese plato); dos cambios seguidos: gana el último, también en la GPU;
- «Ver la ficha» abre la ficha de ESE plato;
- con ratón, el barrido con el scroll; con movimiento reducido, el scroll no mueve la luz y la luz salta.

Además: el modelo; apagado no descarga nada; un plato sin mapa (sin relieve inventado y con aviso); sin WebGL (aproximación CSS que sigue al cursor); Studio → página → Preview real → recarga tras «Guardado»; apagar lo retira.

```bash
node tests/class40-relight-e2e.mjs
```

```bash
node --import ./tests/support/local-resources.mjs tests/class40-relight-e2e.mjs
```

```bash
node tests/record-relight-video.mjs
```

Resultados con el commit exacto: en la PR y en el documento de estado (sección 4.9). Vídeos: `tests/video/relight-desktop.mp4`, `relight-mobile.mp4`, `relight-marea-desktop.mp4`. Capturas en `tests/screenshots/class40-relight/`.

## 7. Límites y pendientes

- Los mapas son de demostración (ver 5).
- Sin oclusión ambiental al pie del plato («Plate foot AO» de SHIO) ni sombras por capa: hay una sola sombra de contacto. Queda como mejora (una capa de AO por plato).
- Los textos del módulo no tienen versión en inglés; los nombres de los platos sí.
- Las fotos cenitales de MAREA guardan el alfa del plato en 252–253 (WebP con pérdida): imperceptible, pero conviene reexportarlas con alfa sin pérdida.
- Sin WebGL, la aproximación CSS no tiene relieve (sólo luz, brillo y sombra).
