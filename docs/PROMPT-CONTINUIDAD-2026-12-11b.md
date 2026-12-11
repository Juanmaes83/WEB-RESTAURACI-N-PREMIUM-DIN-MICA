# Prompt de continuidad · 11/12/2026 (tarde) · Visita inmersiva conectada

Pega esto en la nueva sesión de Claude Code. Responde en español, con criterio profesional, crítico, creativo y honesto. Separa siempre lo observado de lo inferido y verifica en código y pruebas.

## Proyecto
- Repositorio `Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA`: web estática premium de restaurante con un Studio no-code que edita el Project State v5.
- Encima van los motores y módulos de las Class 27 a 43.
- Dos marcas de demostración:
  - LÚMINA, con sus valores por defecto en `class4-config.js`;
  - MAREA, en `presets/MAREA-MENU-WALL.json`.
- Estado completo en `docs/ESTADO-MOTORES-Y-PENDIENTES.md` (rama `docs/estado-motores-2026-12-10`). Léelo primero, sobre todo las secciones 4.12, 9 y 11.

## Reglas no negociables
- **Borradores.** Todo va en borrador y es aditivo. No se fusiona ninguna PR (en especial la #79). No se toca `main` ni Producción. La Platform Layer queda fuera.
- **Ramas.** Una rama y una PR en borrador por corte. Después se integra en `review/motores-27-30` con un merge normal; en los conflictos de `class4-config.js` y `class4-runtime-guard.js` se conservan **todos** los módulos (hoy son 15).
- **Historia.** Push normal, nunca `--force`. No se reescribe la historia ni se pisan commits de Juanmaes83. Si un push es imposible, se guarda un bundle y un patch.
- **Atribución:**
  - commits: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`;
  - PR: pie `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
- **Pruebas e2e pesadas, una detrás de otra.** Cada corte se verifica:
  - en escritorio y en móvil;
  - con teclado y con movimiento reducido;
  - en el Studio y en su Preview real;
  - con LÚMINA y con MAREA;
  - con red y con recursos locales (`node --import ./tests/support/local-resources.mjs tests/<prueba>.mjs`).

  Después se comprueban el SHA y la ruta en Vercel. Alias de revisión: `restaurant-class20-review-git-922192-juanma-espinosas-projects.vercel.app` (proyecto `prj_oGQM2I6LpMBdkeIGBYr5jaARJZCd`, equipo `juanma-espinosas-projects`).
- **Imágenes.** Sólo Nano Banana, Nano Banana 2 o Nano Banana 2.1 (`nano_banana_2_1`), y **Nano Banana 3 (`nano_banana_3`), autorizado por el usuario para capas**, siempre nombrando la variante exacta. Van marcadas DEMO, con `PROVENANCE.json` (prompt, modelo, referencia, URL, sha256 y créditos). Nunca la misma foto para platos distintos. Se usan los créditos existentes; compras o recargas, sólo con aprobación.
  - Higgsfield CLI 1.2.2, workspace `0c579ef4-328d-4622-a034-a95cfaa89a2c`. Saldo: unos 1115 créditos.
  - NB3: 0,75 créditos por imagen a 2k; admite `background: transparent | opaque`.
  - Skill de referencia: `Juanmaes83/demolab` → `skills/nano-banana-parallax`.
- **Preguntas.** Si una duda afecta al alcance o a la dirección visual, se pregunta y se sigue con lo que se pueda.
- **Documentación al día.** Se actualizan ESTADO y el cuerpo de cada PR con cada arreglo.
- **Finales de línea.** Se respetan CRLF: `class4-config.js`, `class43-*.js`, `styles-v43.css`, los tests, los JSON de presets, `PROVENANCE.json` y los docs. Al reescribir JSON: `json.dumps(indent=2)` con `\r\n` y CRLF final.
- **Rojos de CI que no se arreglan aquí:**
  - seo-foundation en ramas basadas en `main` → lo arregla #68;
  - el intermitente de Half Orbit en studio-preview → #84;
  - class5 y class6 en ubuntu-26.04 → #79;
  - además, el Muro (class38) da a veces «arrastre» por 2 px (pasa al repetirla).
- **Privacidad.** Nunca el correo ni datos personales en peticiones externas.

## Dónde estamos (11/12)
- **Corte M · Visita perceptible: HECHO.** PR **#86** (`feature/visita-perceptible` 22d3409, base `feature/visita-inmersiva` #85).
  - Avance de cámara por profundidad, deriva sin puntero, profundidad de campo, portal en dos tiempos y desplazamiento hasta la puerta en móvil.
  - Capas Nano Banana 3 en las 6 escenas, con el método híbrido: NB3 da el mate y el relleno; los píxeles visibles son los de la foto. Coste: 16,5 créditos.
  - class43 **72/72 con red y con recursos locales**.
  - Integrado en `review/motores-27-30` → **d2a5d4f** (subido). Regresiones en serie, en verde: class43 ×2, studio-real-preview, class20, class38 (54/54 al repetirla), class28 72/72, class41 86/86 y class42 50/50.
  - **Vercel:** al cerrar la sesión, el alias aún servía `dpl_9gC2Xydj9QM7hM73NG2T7HogXyC9` (277aa24). Hay que comprobar que pasa a d2a5d4f.
  - **Decisión visual pendiente del usuario:** la buganvilla del primer plano de la fachada es un elemento añadido (¿se queda?).
- **Corte M2 · Aberturas vivas: EN CURSO.** PR **#87** (`feature/visita-conectada` d42421c, base #86).
  - **Petición del usuario**, que eleva el corte: «inmersión entre salas a través de puertas y ventanas». Desde fuera, la puerta entreabierta insinúa la sala; detrás de la barra, la cocina; desde dentro se ve la terraza. Además, personas, platos y comida como recortes con profundidad. Todo se SUMA al trabajo anterior, sin quitar nada.
  - **Hecho:**
    - el contrato del modelo: `openings`, `openingMask`, `liveOpenings`, `throughPlan`, `throughMotion`, `crossPlan` y `holesSvg`;
    - el motor: pared perforada con máscara, vista a través anidada un nivel, botones de hueco, cruce en un solo plano con relevo sin salto y paneo en móvil;
    - los datos: LÚMINA fachada → sala (puerta y 2 ventanas) y sala → terraza (3 arcos); MAREA barra → cocina (puerta) y → terraza (ventana), cocina → terraza (ventana);
    - las máscaras `*-huecos.webp`, generadas con `scripts/immersive-visit/huecos.py`.
  - **BLOQUEANTE:** en reposo la vista a través NO se pinta (los huecos se ven oscuros); aparece tras cualquier invalidación. La hipótesis es `will-change` + `decoding=async` sin `decode()`. Pasos:
    1. `await img.decode()` de las `.ivs-tlayer` antes de insertar la vista;
    2. quitar `will-change` de `.ivs-through` y `.ivs-tlayer`;
    3. verificarlo con una captura de la fachada (las ventanas deben mostrar la sala).

    El cruce sí anima (escala de 1 a 3,6 en 1,7 s). Ojo: `locator.screenshot` es lento; para ver el movimiento, graba vídeo.

## Qué falta, por orden
1. **M2:**
   - arreglar el pintado (arriba);
   - revisión visual en escritorio y móvil, con LÚMINA y MAREA;
   - ocultar el botón de un hueco si su parte visible mide menos de 24 px;
   - Studio, en «Avanzado» de cada zona: un editor de aberturas (destino, huecos x/y/w/h o polígono, máscara de la Media Library, `at`, `view`, `zoom`) y el interruptor global «Aberturas vivas»;
   - pruebas en `tests/class43-immersive-visit-e2e.mjs`: huecos y máscara, la vista a través cubre los huecos, el paralaje se queda atrás frente a la pared, el cruce termina en la escena exacta sin salto (comparar píxeles antes y después del relevo), los botones con teclado, movimiento reducido (cambio instantáneo y vista estática), MAREA y la carga de medios (ahora la barra también carga la terraza);
   - documentación (`docs/CLASS-43-IMMERSIVE-VISIT.md`, sección «Corte M2»), vídeos (`tests/record-immersive-visit-video.mjs`) y PROVENANCE de las máscaras (derivadas, 0 créditos);
   - el cuerpo de #87, el merge en review, las regresiones en serie y Vercel.
2. **Recortes de personas y platos** como cuarto plano (`sujeto`; el contrato ya admite 4) con NB3 y el método híbrido (`scratchpad nb3/hybrid.py`; si no está, hay que recrearlo: NB3 da el alfa y el color sale de la foto). Por ejemplo:
   - el camarero de la sala;
   - el cocinero de la cocina;
   - el plato de la mesa de la terraza.

   Antes, estimar créditos y confirmarlo con el usuario si pasa de unos 10.
3. **Corte N:** medios propios de MAREA con Nano Banana 2.x y el desajuste de ids de `MAREA-SYNCED-CATALOG`.
4. **Corte O:** profundidad en Chef, Atmósfera y Origen, cocina de LÚMINA, día y noche, y un vídeo corto por zona. **Estimar el coste y PREGUNTAR presupuesto y modelo de vídeo antes de generar.**
5. Variantes 5.1–5.6 de la sección 5 del ESTADO.

## Entorno
- Worktrees desde `origin/<rama>`, con un junction de `node_modules` al checkout principal y `tests/support` y `tests/fixtures` copiados sin commitear.
- Playwright 1.55.0 y gsap 3.13.0: `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install --no-save playwright@1.55.0 gsap@3.13.0`.
- El hook de rtk filtra `git diff`; para verlo sin filtrar, `rtk proxy git diff`.
