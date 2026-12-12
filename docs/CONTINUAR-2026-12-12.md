# Continuar el trabajo (estado al 12/12/2026, noche)

Nota de continuidad para retomar en otra sesión o cuenta de Claude Code. Repo: `Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA`. Producción (`main`): https://restaurant-class20-review.vercel.app

## Hecho y fusionado en `main`
#97 Class 44 profundidad · #98 clip nocturno de la terraza · #99 variantes 5.5 y 5.9 (titulares) · #100 Class 45 Ruta dorada · #102 Class 47 Carta apilada · #103 Fase G (CLS del hero 0,112 → 0,010) · #104 docs Fases C–H (`docs/FASES-C-H-QUE-HACE-FALTA.md`, con anexo de rendimiento).

## Abierto, pendiente de fusionar (cuando CI esté en verde y CLEAN)
- **#101 Class 46 Pantalla partida** (`feature/pantalla-partida`). `main` ya fusionado y conflictos resueltos (commit 7d3b2ee); en local, en verde: 46, 47, 45, 44 y titulares en ambos modos, más class5, studio-real-preview, class6, class38 y hardening-c. La puerta móvil completa también pasó (rc=0). Sólo falta que CI esté en verde y CLEAN para fusionar.
- **#105 Variantes 5.3 y 5.11 Chromatic** (`feature/chromatic-letras`): letra a letra con color interpolado, y pincelada; además, Chromatic en el idioma de la página. Prueba 32/32 en ambos modos y regresiones en verde.

## En curso: variante 5.10, caja de regalo (rama `feature/caja-regalo`, sin PR)
- **Hecho:**
  - `class35-composer-model.js`: `box.sizes`, `box.gift {enabled, noteMax, wraps}`, `giftNote()` y etiquetas nuevas.
  - `class35-composer-engine.js`: pasos Tamaño, Llenar, Envolver y Nota; papel con lazo; tarjeta; API `setSize`, `setStep`, `setWrap` y `setNote`; `state().box.gift`.
  - `class35-composer-studio.js`: campos de regalo.
  - `class32-order-engine.js`: `RestaurantOrder.addNote(text)` y `note()`.
  - Estilos al final de `styles-v35.css`.
- **Falta:**
  1. Ejecutar `node tests/variant-caja-regalo-e2e.mjs`, con red y con `--import ./tests/support/local-resources.mjs`, y corregir lo que falle.
  2. Ejecutar las regresiones `tests/class35-composer-e2e.mjs` y `tests/class32-order-e2e.mjs` (el modelo normalizado gana `sizes` y `gift`, y puede romper una comparación exacta), además de class5-complete, studio-real-preview y la puerta móvil.
  3. Revisión visual en 1440 y en 390.
  4. Crear el workflow `.github/workflows/variante-caja-regalo.yml`; sirven de plantilla `variante-chromatic.yml` y `class47-menu-stack.yml`.
  5. Abrir el PR y fusionarlo con CI en verde.

## Variantes que faltan por implementar
- **5.1 Modo colgado:** platos o piezas que cuelgan y se balancean, con etiqueta al pasar. Sobre Class 31 Cinta.
- **5.7 Verter, cuajar y romper:** transición de Chromatic. Puede añadirse como cuarto `motion.chromaticWipeStyle` sobre el selector de #105.
- **5.6 Titular con imágenes dentro del texto y bordes que gotean.** Está «por evaluar»: proponerlo al usuario antes de construirlo.
- **5.2 y 5.4 necesitan vídeo:** estimar el coste y pedir aprobación antes de generar nada.

## Fases C–F y H: necesitan decisiones del usuario
Ver `docs/FASES-C-H-QUE-HACE-FALTA.md`, apartado «Resumen de lo que necesito del usuario». Hace falta:
- **Supabase:** confirmarlo como proveedor y decidir región y plan;
- el método de inicio de sesión del Studio;
- dónde se guardan los archivos (Supabase Storage o Vercel Blob);
- el dominio de producción;
- verificar ese dominio en Search Console y en Bing;
- los contenidos de MAREA, o la aprobación para usar material DEMO.

## Reglas de trabajo (obligatorias)
- **Ramas y PR:**
  - todo es aditivo; no se borra trabajo anterior;
  - una rama por motor y un PR por rama;
  - push normal, nunca `--force` ni reescribir la historia;
  - fusionar a `main` sólo con CI en verde y CLEAN; el usuario lo aprobó.
- **Pruebas:**
  - se ejecutan en serie, nunca en paralelo, y en dos modos: con red (`node tests/X.mjs`) y con recursos locales (`node --import ./tests/support/local-resources.mjs tests/X.mjs`);
  - antes de cada commit: `git checkout -- tests/screenshots output`.
- **Archivos:** usan CRLF; editar en Python con `newline=''`.
- **Firmas:**
  - los commits terminan con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`;
  - los PR terminan con la línea «Generated with Claude Code».
- **Conflictos con `main`:** coger lo de `main` y añadir lo de la rama:
  - la línea `let ...Promise=null` del runtime-guard: tokens de `main` más los de la rama;
  - hooks y loaders: los de `main` más los de la rama;
  - el `Promise.all` de `loadStudioCapabilities`: añadir el loader de la rama al final.
- **Idiomas:** los textos de platos salen de `i18n[lang].dishes[id]`. Escuchar `restaurant:locale-change` y probar el cambio ES/EN.
- **Imágenes:** sólo de la familia Nano Banana, marcadas DEMO y con PROVENANCE.
- **Coste y privacidad:**
  - ningún vídeo ni compra de créditos sin el «sí» del usuario;
  - no iniciar sesión en Vercel con la cuenta del usuario;
  - nunca poner datos personales en peticiones externas.
- **Estado de CI:** consultarlo con `gh pr view N --json mergeable,mergeStateStatus,statusCheckRollup`.
