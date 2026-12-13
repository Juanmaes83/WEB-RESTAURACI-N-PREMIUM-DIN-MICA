# Corte NAMI · medios y textos propios de NAMI (12/12/2026)

**Estado:** aditivo y DEMO. Rama `feature/nami-medios`. Aprobado por el usuario el 12/12/2026.

## Qué estaba mal (observado)
1. **Fotos de otro restaurante.** Los seis platos de `presets/NAMI-CLASS04.json` enseñaban las seis fotos de la carta de LÚMINA (`hf_20260824_104106_*`) con otros nombres: el atún de NAMI aparecía, por ejemplo, con una foto de LÚMINA. El Corte N lo dejó anotado fuera.
2. **Textos de LÚMINA en español.** NAMI no traía `i18n`, así que en español la página rellenaba portada y carta con los textos de LÚMINA:
   - la portada decía «LÚMINA · después del sol»;
   - bajo el atún de NAMI ponía «Gamba roja salvaje».

   Sus campos base, además, mezclaban español e inglés.

## Qué cambia
- **Fotos.** `assets/nami/platos/*.webp` son seis fotos propias en WebP 720×720, con el estilo de su carta: plato crema, vista cenital, fondo carbón.
  - Modelo: Nano Banana 2 (`nano_banana_flash`, Higgsfield), 1:1 a 1k.
  - Coste: **6 × 1,5 = 9 créditos**, sin descartes. Saldo: 463,25 → 454,25.
  - `PROVENANCE.json` recoge, por foto: job, prompt, URL, sha256 del PNG y del WebP, el plato y la foto a la que sustituye.
  - Postproceso de la presa ibérica: había un reflejo de ventana en la esquina superior izquierda, en el fondo y fuera del plato. Se tapó con la textura de la esquina opuesta, en espejo y con máscara difuminada.
- **Preset.** Solo cambian las seis líneas `image` y se añade una línea `i18n` con los textos de NAMI:
  - en español, traducidos;
  - en inglés, los suyos.

  Cubre portada, filosofía, carta, origen, sala, chef, visita, interfaz y los seis platos, con historia y elaboración.

## Verificación
`node tests/nami-media-coherence.mjs`: **14/14** con red y con recursos locales. Comprueba:
- que no queda ninguna foto de LÚMINA;
- que las seis fotos son propias, están en su PROVENANCE (sha256) y cada una corresponde a su plato;
- que, importado en el Studio real a 1440 y 390 px, carga las seis fotos (720 px) sin errores;
- que en español y en inglés la página enseña los textos de NAMI y ninguno de LÚMINA.

## Observado frente a inferido
- **Observado** (capturas a 1440 y 390 px): las fotos corresponden a su nombre y encajan en la carta orbital.
- **Inferido**: el plato 6 se lee como cítrico amarillo tipo yuzu, que es lo que describe la carta («Yuzu-like local citrus»).
