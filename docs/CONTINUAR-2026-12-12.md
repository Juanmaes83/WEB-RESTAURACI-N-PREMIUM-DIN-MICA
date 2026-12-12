# Continuar el trabajo (estado al 12/12/2026, noche)

Nota de continuidad para retomar en otra sesión o cuenta de Claude Code. Repo: `Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA`. Producción (`main`): https://restaurant-class20-review.vercel.app

## Hecho y fusionado en `main`
#97 Class 44 profundidad · #98 clip nocturno de la terraza · #99 variantes 5.5 y 5.9 (titulares) · #100 Class 45 Ruta dorada · #101 Class 46 Pantalla partida (fusionado el 12/12 tras relanzar class30/38/40, que fallaron por inestabilidad del CI y pasan en local y en el segundo intento) · #102 Class 47 Carta apilada · #103 Fase G (CLS del hero 0,112 → 0,010) · #104 docs Fases C–H.

## Abierto, pendiente de fusionar (con CI completa en verde y CLEAN)
- **#105 Variantes 5.3 y 5.11 Chromatic** (`feature/chromatic-letras`): `main` fusionado (1612685; conflicto sólo en ESTADO, filas 5.11/5.12). En local, en serie: variante 32/32 con red y local, Class 25 40/40 en los dos modos, class47, class44, titulares y Preview real del Studio en verde. Falta que la CI termine en verde.
- **Variante 5.10 Caja de regalo** (`feature/caja-regalo`, PR nueva): hecha y probada. Arreglo durante la prueba: `state().box.gift` (estaba fuera de `box`). Revisión visual en 1440 y 390: en móvil los pasos se salían por la derecha; ahora son una rejilla de cuatro columnas (comprobado a 360/390/430 y con aserción en la prueba). 35/35 en los dos modos; Class 35 55/55; Pedido 50/50; class5-complete y Preview real del Studio en verde; puerta móvil en verde en Chromium (WebKit no está en local: lo cubre la CI). Workflow `.github/workflows/variante-caja-regalo.yml`.
- **Observación (no es de 5.10):** en modo «box» la sección conserva el titular y la entradilla del modo menú («Arma tu menú · Elige un entrante…»). Conviene un titular propio para la caja (decisión de contenido: preguntar al usuario).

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
- **Estado de CI:** en sesiones de Claude Code en la nube `gh pr` está bloqueado: usar `gh api repos/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pulls/N` (mergeable_state) y `.../commits/<sha>/check-runs`. Un fallo que pasa en local se relanza una vez con `gh api -X POST .../actions/runs/<id>/rerun-failed-jobs`; nunca se fusiona en rojo.
