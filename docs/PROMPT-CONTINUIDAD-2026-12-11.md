# Prompt de continuidad · 2026-12-11

Copiar entero en la nueva sesión de Claude Code.

```
Responde siempre en español. Sé profesional, crítico, creativo y honesto: separa lo observado de lo inferido, no des nada por hecho sin comprobarlo en el código o en una prueba, y entiende la idea de negocio antes de tocar nada.

PROYECTO
Repositorio Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA. Es una web premium y dinámica para restaurantes, estática, con un Studio sin código (app-v4.js) que edita un Project State v5 (project-model.js, class4-store.js) y una Media Library, sobre la que se montan «motores» de movimiento y módulos de producto (Class 27–43) que el restaurante activa y configura desde el Studio. Hay dos marcas de demostración: LÚMINA (valores por defecto en class4-config.js) y MAREA (presets/MAREA-*.json). Preview de la rama de revisión: https://restaurant-class20-review-git-922192-juanma-espinosas-projects.vercel.app/

LEE ANTES DE TOCAR NADA, EN ESTE ORDEN
1. docs/ESTADO-MOTORES-Y-PENDIENTES.md en la rama origin/docs/estado-motores-2026-12-10 (PR #70). No está en main.
   - Sección 1: dónde estamos.
   - Sección 1.1: tabla de PR.
   - Sección 2: permisos del material.
   - Sección 4: piezas 4.1–4.12.
   - Sección 5: variantes pendientes.
   - Sección 6: METODOLOGÍA OBLIGATORIA.
   - Sección 6.1: ramas, bases y pasos.
   - Sección 6.2: dirección de arte e imágenes.
   - Secciones 7 y 7.1: pendientes operativos y pruebas con red y con recursos locales.
   - Sección 11: TRASPASO DE LA ÚLTIMA SESIÓN, con lo hecho y el pendiente por orden.
2. README.md, docs/ROADMAP-RESTAURANT-EXPERIENCE-ENGINE.md, docs/ROADMAP-EXECUTION-NEXT.md y docs/PROJECT-MODEL-FINAL-SCHEMA.md.
3. El código base de los motores:
   - class4-runtime-guard.js: cargador progresivo (loadStudioCapabilities y exports);
   - class4-config.js: window.RestaurantDefaults.modules.*, con finales de línea CRLF que hay que respetar;
   - app-v4.js: boot, bindStudio, importConfig y exportConfig;
   - project-model.js y class4-store.js;
   - tests/static-server.mjs y tests/support/local-resources.mjs.
4. Para la tarea inmediata, en la rama feature/relato-proceso:
   - docs/CLASS-30-PROCESS-STORY.md;
   - class30-process-story-{model,engine,studio}.js y styles-v30.css;
   - scripts/process-story/build-assets.py;
   - assets/process-story/anchors.json y assets/process-story/sources/PROVENANCE.json;
   - tests/class30-process-story-e2e.mjs;
   - el bloque modules.processStory de class4-config.js.

REGLAS (NO NEGOCIABLES)
- Todo en borrador y aditivo. No fusionar ninguna PR (en especial la #79). No tocar main ni Producción. La Platform Layer queda fuera de alcance.
- Una rama propia y una PR en borrador por corte. Después se integra en review/motores-27-30 con merge normal, conservando todos los módulos en los conflictos de class4-config.js y class4-runtime-guard.js.
- Push normal, nunca --force. No reescribir historia ni pisar commits del usuario (Juanmaes83). Conservar la autoría de Claude y los SHA existentes. Si un push es imposible, guardar un bundle y un patch aparte.
- Usa la atribución de commits y PR de TU sesión. Los comentarios en GitHub terminan con el pie de Claude Code.
- Las pruebas e2e pesadas se lanzan una detrás de otra, nunca varias a la vez.
- Verifica cada corte:
  - escritorio y móvil;
  - teclado;
  - movimiento reducido;
  - Studio y Preview real del Studio;
  - LÚMINA y MAREA;
  - con red y con recursos locales (node --import ./tests/support/local-resources.mjs tests/<prueba>.mjs);
  - después, el SHA y la ruta en Vercel.
- Imágenes nuevas sólo con Nano Banana, Nano Banana 2 o Nano Banana 2.1 (nano_banana_2_1, nombrando la variante exacta), marcadas DEMO y con PROVENANCE.json (prompt, modelo, referencia, URL, sha256, créditos). Nunca la misma foto para platos distintos. Usa los créditos existentes; compras o recargas, sólo con aprobación.
- Si una duda afecta al alcance o a la dirección visual, pregunta antes y sigue con lo que puedas avanzar.
- Actualiza ESTADO (rama docs/estado-motores-2026-12-10) y el cuerpo de cada PR con cada arreglo, en el momento.

TRUCOS DEL ENTORNO, YA COMPROBADOS
- Playwright y Chromium vienen instalados; no ejecutes «playwright install». Si falta gsap para el modo local: npm install --no-save gsap@3.13.0. Para varias ramas, usa git worktree y un enlace simbólico a node_modules; los scripts de prueba deben vivir dentro de tests/ para resolver playwright.
- WebKit no está en local: solo se prueba en CI. Los artefactos de GitHub están bloqueados; lee los logs con gh api repos/<owner>/<repo>/actions/jobs/<id>/logs.
- Antes de setInputFiles en #import-config, espera typeof document.querySelector('#undo-btn')?.onclick==='function'. Si no, la importación se pierde porque el Studio aún no está conectado.

ESTADO DE LA CI (NO «ARREGLAR» LO QUE NO ES DEL CORTE)
- seo-foundation sale rojo en las ramas basadas en main. Es un error real de main: importConfig no lee la exportación v5 y pierde la marca y el SEO. Lo arregla la PR #68 (fix/pestana-modulos, con la prueba endurecida en cc1fbe3). No lo arregles en otras ramas.
- studio-preview sale rojo en #82: es el intermitente de Half Orbit que corrige #84; la rama de reservas no lo lleva.

TAREA 1 · RELATO DE PROCESO (CLASS 30, PR #67, rama feature/relato-proceso, último commit aed4571)
Petición del usuario: el tomate debe ir en rodajas redondas de hamburguesa (como la cebolla), no en cuña, y la cebolla debe verse también en las fases intermedias (hoy sólo sale en la 01 y en la 05). Las fotos se COMPONEN por capas con scripts/process-story/build-assets.py a partir de assets/anatomy/runtime/burger-clasica, que no se toca porque lo usa la Anatomía.
a) Quita el fondo blanco a assets/process-story/sources/tomato-slices-nb21.png y onion-rings-nb21.png (ya generadas con nano_banana_2_1). Usa Higgsfield remove_background o un recorte local cuidando los bordes. Guárdalas como capas propias de process-story y añade el recorte a PROVENANCE.
b) Recompón las etapas:
   - etapa 01: rodajas en lugar de la cuña, y aros solos en lugar del montón onion-tomato;
   - etapa 04: tabla → salsa → carne → queso → tomate → cebolla → lechuga, sin tapa y coherente con la 05.
   Ejecuta el script, regenera anchors.json y copia los anchors nuevos a modules.processStory en class4-config.js. Revisa las cinco fotos a ojo.
c) UI/UX del motor (captura del usuario):
   - en la etapa 01, el registro amplía la foto ×1,35 (anchor.size 0,175) y saca de cuadro el pan, el tomate y el queso;
   - el raíl 01–05 tapa las fotos;
   - el «01» gigante queda aislado.
   Propuesta: un área segura que excluya la columna de texto y el raíl; el registro cede y encuadra el contenido cuando no cabe, con un movimiento de cámara suave entre etapas; contador 01 / 05 junto al texto.
d) Adapta tests/class30-process-story-e2e.mjs (hoy exige registro < 1 px en reposo; mantenlo donde aplique y comprueba que el contenido cabe en el área segura). Pruébalo en los dos modos, con capturas, y súbelo. Después fusiona feature/relato-proceso y origin/fix/pestana-modulos en review/motores-27-30. Pasa en serie las regresiones de la sección 11 (race, studio-real-preview, motion-pilot, class8, class24, class41, class43, class42, class30 y project-model), sube y comprueba en Vercel el SHA y la ruta.

TAREA 2 · ACTUALIZAR LAS PR
Actualiza los cuerpos de las PR:
- #82 (426d6c4, zona y selección, 85/85 en los dos modos);
- #85 (f1a0702, foco);
- #84 (ecec474 y 4973c13, prueba y gsap en el workflow);
- #68 (cc1fbe3, prueba endurecida y causa de seo-foundation);
- #67 (capas, recomposición y UI).
Después, la sección 11 de ESTADO.

TAREA 3 · SIGUIENTES CORTES (pide confirmación del orden al usuario)
- M · Visita inmersiva perceptible (PR #85, docs/CLASS-43-IMMERSIVE-VISIT.md y la sección 9 de ESTADO): capas en todas las escenas, dolly guiado por el scroll, portal más marcado y profundidad de campo.
- N · Corte de medios de MAREA aparte: los presets MAREA-ORDER, CONVEYOR, CLASS06 y OBRADOR-PRUEBA reutilizan fotos de LÚMINA. Genera las nuevas necesarias y corrige el desajuste de ids de MAREA-SYNCED-CATALOG (sección 7).
- O · Profundidad (capas) en Chef, Atmósfera y Origen, más cocina, día/noche y un vídeo corto por zona. Antes de generar vídeo, estima el coste y pregunta presupuesto y modelo.
- Variantes de la sección 5 (5.1–5.6), cuando el usuario las priorice.

Empieza confirmando en 10 líneas qué has entendido (producto, metodología, dónde estamos, qué falta) y arranca la Tarea 1.
```
