# Prompt de continuidad · 11/12/2026 (tarde) · Visita inmersiva conectada (Class 43, cortes M y M2)

Responde en español, con criterio profesional, crítico, creativo y honesto. Separa lo OBSERVADO de lo INFERIDO y verifica en código y pruebas antes de afirmar.

## 0. Lee primero
Todo está en GitHub, en el repo `Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA`:
1. Este archivo: `docs/PROMPT-CONTINUIDAD-2026-12-11b.md` (rama `docs/estado-motores-2026-12-10`).
2. `docs/ESTADO-MOTORES-Y-PENDIENTES.md`, en la misma rama. Es la lista única de lo hecho y lo pendiente. Secciones clave:
   - 4.12: Visita inmersiva;
   - 5: variantes 5.1–5.6;
   - 6.2: reglas de imagen;
   - 7: pendientes operativos;
   - 9: encargo de la visita;
   - 10: Reservas;
   - 11 y 12: traspasos.
3. `docs/CLASS-43-IMMERSIVE-VISIT.md`, en la rama `feature/visita-perceptible` (su sección «Corte M»).
4. El prompt anterior: `docs/PROMPT-CONTINUIDAD-2026-12-11.md`.

## 1. Proyecto
- Web estática premium de restaurante con un Studio no-code que edita el Project State v5. Encima, motores y módulos Class 27–43.
- Cada módulo sigue el mismo patrón:
  - modelo puro UMD;
  - motor;
  - panel del Studio;
  - carga diferida en `class4-runtime-guard.js`;
  - valores por defecto en `class4-config.js`.
- Dos marcas de demostración:
  - **LÚMINA**: valores por defecto en `class4-config.js`;
  - **MAREA**: `presets/MAREA-MENU-WALL.json`, que se importa en Studio → Proyecto → «Importar JSON».
- Preview de revisión: https://restaurant-class20-review-git-922192-juanma-espinosas-projects.vercel.app/
  - rama `review/motores-27-30`;
  - proyecto Vercel `prj_oGQM2I6LpMBdkeIGBYr5jaARJZCd`, equipo `juanma-espinosas-projects`.

## 2. Reglas no negociables
- **Borradores.** Todo en borrador y aditivo, sin eliminar el trabajo previo. No se fusiona ninguna PR (en especial la #79). No se toca `main` ni Producción. La Platform Layer queda fuera.
- **Ramas.** Una rama y una PR en borrador por corte; la PR se apila sobre la anterior. Después se integra en `review/motores-27-30` con un merge normal. En los conflictos de `class4-config.js` y `class4-runtime-guard.js` se conservan TODOS los módulos (hoy son 15: surfaceSwap, processStory, conveyor, order, xray, turntable, composer, cellar, loupe, menuWall, meter, relight, reservations, ovenToBox e immersiveVisit). Compruébalo cargando `class4-config.js` con `global.window={}` en node.
- **Historia.** Push normal, nunca `--force`. No se reescribe la historia ni se pisan commits de Juanmaes83. Si un push es imposible, se guarda un bundle y un patch.
- **Atribución:**
  - commits: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`;
  - PR y comentarios: `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
- **Verificación de cada corte.** Las pruebas e2e pesadas, **una detrás de otra**, nunca a la vez. Se verifica:
  - en escritorio y en móvil;
  - con teclado y con movimiento reducido;
  - en el Studio y en su Preview real;
  - con LÚMINA y con MAREA;
  - **con red y con recursos locales**: `node --import ./tests/support/local-resources.mjs tests/<prueba>.mjs`.

  Después se comprueban el SHA del alias de Vercel y la ruta.
- **Imágenes.** Sólo la familia Nano Banana, nombrando la variante exacta:
  - Nano Banana;
  - Nano Banana 2;
  - Nano Banana 2.1 (`nano_banana_2_1`);
  - **Nano Banana 3 (`nano_banana_3`), autorizado expresamente por el usuario para capas** porque da alfa nativo.

  Todas van marcadas DEMO y con `PROVENANCE.json` (prompt, modelo, job, referencia, URL, sha256 y créditos). Nunca la misma foto para platos distintos. Se usan los créditos existentes; compras o recargas, sólo con aprobación. **Antes de generar vídeo, se estima el coste y se PREGUNTA presupuesto y modelo.**
- **Preguntas.** Si una duda afecta al alcance o a la dirección visual, se pregunta y se sigue con lo que se pueda.
- **Documentación al día.** Se actualizan en el momento, con cada arreglo:
  - ESTADO, en la rama `docs/estado-motores-2026-12-10`, con `git push origin HEAD:docs/estado-motores-2026-12-10`;
  - el cuerpo de cada PR.
- **Finales de línea.** Se respetan CRLF y los finales mixtos. Son CRLF: `class4-config.js`, `class43-*.js`, `styles-v43.css`, tests, presets JSON, `PROVENANCE.json` y docs. Edita sustituyendo bytes exactos y conservando CRLF. Al reescribir JSON: `json.dumps(indent=2, ensure_ascii=False)`, `\n`→`\r\n` y CRLF final; comprueba con `git diff` que sólo cambian lo añadido y las comas.
- **Rojos de CI que NO se arreglan aquí:**
  - `seo-foundation` en ramas basadas en `main` → #68;
  - el intermitente de Half Orbit en studio-preview → #84;
  - class5 y class6 en ubuntu-26.04 → #79;
  - además, class38 (Muro) falla a veces en «arrastre» por 2 px y pasa al repetirla;
  - y `restaurant-motion-pilot` es intermitente (ESTADO §11).
- **Privacidad.** Nunca el correo ni datos personales en peticiones externas.

## 3. Entorno
- **Worktrees.** Un worktree por rama desde `origin/<rama>`, con un junction de `node_modules` al checkout principal. En PowerShell: `New-Item -ItemType Junction -Path <wt>\node_modules -Target <repo>\node_modules`. Antes de borrar un worktree, quita el junction (`cmd /c rmdir node_modules`).
- **Dependencias:** Playwright 1.55.0 y gsap 3.13.0 en `node_modules`. Si faltan: `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install --no-save playwright@1.55.0 gsap@3.13.0`.
- **Soportes de prueba.** `tests/support/` (local-resources.mjs y reservations-mock-server.mjs) y `tests/fixtures/` (remote-media) están en `review/motores-27-30`. Si una rama de corte no los tiene, cópialos de ahí **sin commitearlos**.
- **Higgsfield:** CLI `@higgsfield/cli@1.2.2` (la 0.1.28 da HTTP 410 al iniciar sesión).
  - Workspace: `higgsfield workspace set 0c579ef4-328d-4622-a034-a95cfaa89a2c`.
  - Saldo: unos 1115 créditos. NB3 a 2k cuesta 0,75 por imagen.
  - Llamada base: `higgsfield generate create nano_banana_3 --aspect_ratio 16:9 --resolution 2k --background opaque|transparent --output_format png --image_references <upload_id> --wait --json`.
- **Skills de referencia:** `Juanmaes83/demolab` → `skills/nano-banana-parallax` (layer_pipeline.mjs, clean-rgba) y `Juanmaes83/nano-banana-3-layers-starter`.
- **git diff:** el hook de rtk lo filtra; para verlo completo, `rtk proxy git diff`.

## 4. Cadena de ramas y PR de la visita (todas en borrador)
| PR | Rama | Base | Estado |
|---|---|---|---|
| #85 | `feature/visita-inmersiva` (f1a0702) | `feature/muro-carta` (#78) | Class 43, piloto: 9 fotos DEMO con NB2.1, portal y capas de la terraza. 54/54 |
| #86 | `feature/visita-perceptible` (22d3409) | #85 | **Corte M, HECHO.** 72/72 con red y con recursos locales |
| #87 | `feature/visita-conectada` (1dffc3d) | #86 | **Corte M2, EN CURSO** |

- **Rama de revisión:** `review/motores-27-30` en **d2a5d4f**, que ya incluye el corte M.
- **Vercel (comprobado):** el alias sirve d2a5d4f (`dpl_6M7sN8Wjsagf3XcVbMvAkTTzy5Rr`, READY).

## 5. Lo que hicimos y CÓMO (corte M · visita perceptible)
**Objetivo:** que el 2.5D se note sin buscarlo, también en móvil.

**Modelo** (`class43-immersive-visit-model.js`):
- `layerMotion`: avance de cámara por profundidad (el primer plano crece +0,13 y el fondo +0,03 a fuerza 0,6) y paralaje de 6 px en el fondo frente a 28 px en el primer plano;
- `drift`: deriva de Lissajous sin puntero, que vuelve a mandar 2,2 s después del último movimiento;
- `blurOf`: profundidad de campo en los planos lejanos;
- `toFrame` y `portalFocus`: llevan el hueco de la foto al marco con `object-fit: cover`, y desplazan la cámara si la puerta queda fuera en el 4:5 del móvil;
- `portalPlan`: portal en dos tiempos, acercarse y cruzar.

**Motor** (`class43-immersive-visit-engine.js`):
- bucle rAF sólo con la visita abierta, a la vista (IntersectionObserver) y la pestaña activa;
- suavizado en JS, sin transiciones CSS;
- un velo en el portal;
- con movimiento reducido gana a todo: sin deriva, sin bucle y sin desenfoque.

**Studio:** interruptores «Cámara viva» y «Profundidad de campo». Una foto nueva deja la zona en foto fija (`useLayers:false`), con aviso.

**Capas con NB3, método HÍBRIDO** (`scripts/immersive-visit/hybrid.py`, en la rama #87):
- Por escena hay 3 generaciones con la foto aprobada como referencia:
  - plano lejano opaco, con los objetos quitados y el relleno reconstruido;
  - plano medio con alfa nativo;
  - primer plano con alfa nativo.
- Composición:
  - el fondo es la foto original fuera de los objetos y NB3 dentro (margen de 5 px y fundido de 3 px);
  - los planos medio y primero llevan el alfa de NB3 y el color de la foto;
  - los restos que NB3 quitó sin mate pasan al plano más cercano;
  - limpieza del alfa como `clean-rgba`;
  - exportación a WebP de 1920×1072.
- Resultado: en reposo la escena es la foto (1,8–2,4/255 de diferencia media).
- Revisión con el doble del desplazamiento real: se arreglaron la pareja junto al pilar de la sala y la contrabarra de la barra.
- Scripts auxiliares: `gen.sh`, `prov.py` (PROVENANCE) y `refs.txt` (ids de subida de las fotos).
- Coste: 16,5 créditos (acumulado de la clase, 34,5).
- La **buganvilla** de `fachada-primer` es un elemento AÑADIDO: **decisión visual pendiente del usuario**.

**Verificación en review d2a5d4f, en serie y en verde:**
- class43, 72/72 con red y con recursos locales;
- studio-real-preview;
- class20;
- class28, 72/72;
- class41, 86/86;
- class42, 50/50;
- class38, 54/54 al repetirla.

Vídeos: `tests/video/immersive-visit-{desktop,mobile}.mp4`.

## 6. Lo que estamos haciendo y CÓMO (corte M2 · aberturas vivas)
**Petición del usuario**, que eleva la visita: «inmersión entre salas a través de puertas y ventanas».
- Desde fuera, la puerta entreabierta insinúa la sala.
- Detrás de la barra está la cocina.
- Desde dentro se ve la terraza.
- Personas, platos y comida, como recortes con profundidad.
- Todo se SUMA a lo anterior, sin eliminar nada.

**Diseño implementado** (commit d42421c y siguientes):
- **Contrato por escena:**
  - `openingMask`: máscara registrada a la foto (opaca con huecos transparentes); se aplica sólo a la capa de fondo, o a la foto si la escena es fija;
  - `openings` (hasta 3): `{to, holes[{x,y,w,h | shape:[[x,y]...], label}], cross, at{x,y}, view{x,y}, zoom}`;
  - global `liveOpenings:true`;
  - si no hay máscara de imagen, `holesSvg` genera una máscara SVG a partir de los huecos.
- **Funciones del modelo:**
  - `openingsOf` y `openingTo`;
  - `throughPlan`: coloca la zona de destino tras la pared y garantiza que cubre los huecos con un margen de 0,035;
  - `throughMotion`: la vista va pegada a la pared, pero del paralaje del puntero o la deriva sólo sigue un 45 %, así que se ve más lejos;
  - `crossPlan`: escala hasta 3,6 y la pared se desvanece desde el 55 % del cruce; dura 1,7 s.
- **Motor:**
  - `addOpenings` perfora la pared con `mask-image`, `mask-size: cover` y `mask-position` igual al `object-position`;
  - inserta detrás un `.ivs-through` con las capas de destino (`.ivs-tlayer`) en su reposo exacto (`layerMotion` sin puntero, con el mismo avance y la misma profundidad de campo), anidado un nivel (fachada → sala → terraza);
  - `placeOpenings` coloca cada vista en cada fotograma;
  - `paintHoles` crea los botones `.ivs-hole` sobre los huecos («Entrar por la puerta a la sala»…), que se pueden pulsar o usar con el teclado;
  - `crossOpening` es el plano continuo:
    1. si el hueco queda fuera del marco en móvil, la cámara se desliza hasta él (`tweenFocus`);
    2. la escena crece hacia el hueco mientras la vista a través se anima hasta la transformación inversa, de modo que, compuesta, ocupa el marco;
    3. la escena siguiente toma el relevo y se pinta en el mismo fotograma, sin salto.
  - `state()` expone `liveOpenings`, `holed`, `openings` y `holes`.
- **Datos:**
  - LÚMINA (`class4-config.js`): fachada → sala por la puerta y 2 ventanas (zoom 0,68); sala → terraza por el arco y las 2 rejas (zoom 0,62).
  - MAREA (preset): barra → cocina por la puerta del fondo y barra → terraza por la ventana azul; cocina → terraza por la ventana del puerto.
- **Máscaras:** `assets/immersive-visit/{fachada,sala,marea-barra,marea-cocina}-huecos.webp`, generadas con `scripts/immersive-visit/huecos.py`. El script detecta barras rectas (marcos, parteluces, rejas), que se quedan delante, y rellena lo demás. Coste: 0 créditos.
- **Sólo se perfora el fondo.** Lo que hay en los planos medio y primero dentro de un hueco (comensales, el olivo, el brazo del cocinero) está delante y debe quedarse.

**Observado en la prueba rápida** (Chromium, scripts borrados):
- el cruce anima de verdad (escala de 1 a 3,6 en 1,7 s) y el relevo funciona en LÚMINA y en MAREA, en escritorio y en móvil, sin errores de JS;
- **BLOQUEANTE:** en reposo, los huecos se ven OSCUROS porque la vista a través no se pinta. Aparece tras cualquier invalidación (por ejemplo, al cambiar su `z-index` y esperar 100 ms).
- Hipótesis, sin confirmar: `will-change: transform` junto con imágenes `decoding=async` nunca decodificadas. Prueba:
  1. `await img.decode()` de cada `.ivs-tlayer` antes de insertar `.ivs-through`;
  2. quitar `will-change` de `.ivs-through` y `.ivs-tlayer` en `styles-v43.css`;
  3. verificarlo con una captura de la fachada: las ventanas y la puerta deben mostrar la sala.
- `locator.screenshot` es lento y no sirve para revisar el movimiento: graba vídeo, como en `tests/record-immersive-visit-video.mjs`.

## 7. Lo que FALTA, por orden
**1. Terminar el M2 (#87):**
- Arreglar el pintado en reposo (§6).
- Revisión visual en escritorio y móvil, con LÚMINA y MAREA: encaje de las máscaras, que por un hueco nunca se vea el vacío, el paralaje y el relevo sin salto.
- Ocultar el botón de un hueco si su parte visible mide menos de 24 px; ahora en móvil asoma el de la ventana de la barra.
- Precargar también las zonas que se ven por las aberturas: ahora la barra carga además la terraza. Medir el peso y documentarlo.
- Studio, en «Avanzado» de cada zona:
  - el editor de aberturas: destino, huecos con x/y/w/h o polígono, máscara de la Media Library, `at`, `view` y `zoom`;
  - el interruptor global «Aberturas vivas»;
  - al subir una foto nueva, desactivar su máscara (va registrada a la foto anterior).
- Pruebas en `tests/class43-immersive-visit-e2e.mjs`:
  - la pared lleva máscara (`holed`);
  - la vista a través cubre los huecos;
  - el paralaje se queda atrás frente a la pared;
  - el cruce termina en la escena exacta (comparar píxeles justo antes y después del relevo);
  - los botones de hueco funcionan con ratón y con teclado;
  - con movimiento reducido el cambio es instantáneo y la vista estática;
  - con `liveOpenings:false` vuelve el portal clásico;
  - MAREA, en escritorio y en móvil;
  - la carga de medios.

  Ajustar las expectativas antiguas: el `via` ahora es `'opening'` y la lista de cargas cambia. Pasarla con red y con recursos locales.
- `docs/CLASS-43-IMMERSIVE-VISIT.md`: sección «Corte M2».
- Procedencia de las máscaras en `assets/immersive-visit/PROVENANCE.json` (derivadas, 0 créditos).
- Vídeos regenerados; cuerpo de #87 (y una nota en #85 y #86).
- Merge en review, regresiones en serie (class43 ×2, studio-real-preview, class20, class38, class28, class41, class42), Vercel y ESTADO.

**2. Recortes de personas y platos** como plano propio (`role:'sujeto'`; el contrato admite 4 planos):
- candidatos: el camarero y los comensales de la sala, el bartender de la barra de MAREA, los cocineros y el plato de pulpo de la cocina, el plato y las copas de la terraza;
- herramientas: NB3 y `hybrid.py`;
- estimar los créditos (0,75 por imagen) y preguntar si pasa de unos 10.
- Idea a proponer: que el plato del primer plano de la terraza sea un plato real de la carta, enlazado a su id.

**3. Decisión del usuario sobre la buganvilla de la fachada.** Si se quita, la fachada queda en 2 planos más los huecos.

**4. Corte N:** medios propios de MAREA con la familia Nano Banana y el desajuste de ids de `MAREA-SYNCED-CATALOG` (ver ESTADO §7).

**5. Corte O:**
- profundidad en Chef, Atmósfera y Origen;
- la cocina de LÚMINA, hoy sin foto;
- día y noche, con continuidad entre las zonas que se ven unas desde otras;
- un clip corto por zona, el enlace a Bodega y audio opcional.

**PREGUNTAR presupuesto y modelo antes de cualquier vídeo.**

**6. Variantes 5.1–5.6** (ESTADO §5).

**7. Pendientes operativos de ESTADO §7 y §11:**
- el intermitente de motion-pilot;
- #68, #79 y #84, que el usuario decide.
