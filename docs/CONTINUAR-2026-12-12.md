# Continuar el trabajo (estado al 12/12/2026, noche)

Nota de continuidad para retomar en otra sesión o cuenta de Claude Code. Repo: `Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA`. Producción (`main`): https://restaurant-class20-review.vercel.app

## Hecho y fusionado en `main`
#97 Class 44 profundidad · #98 clip nocturno de la terraza · #99 variantes 5.5 y 5.9 (titulares) · #100 Class 45 Ruta dorada · #101 Class 46 Pantalla partida (fusionado el 12/12 tras relanzar class30/38/40, que fallaron por inestabilidad del CI y pasan en local y en el segundo intento) · #102 Class 47 Carta apilada · #105 variantes 5.3 y 5.11 Chromatic (fusionado el 12/12 con `main` traído y CI en verde) · #103 Fase G (CLS del hero 0,112 → 0,010) · #104 docs Fases C–H · #106 variante 5.10 Caja de regalo (fusionado el 12/12 con 15/15 en verde y CLEAN).

## Abierto, pendiente de fusionar (con CI completa en verde y CLEAN)
- **Variante 5.7 Verter, cuajar y romper** (`feature/chromatic-verter`): cuarto estilo de Chromatic (`pour`). Prueba nueva 28/28 en los dos modos; 5.3/5.11 y Class 25 en verde. La CI encontró que en un equipo lento el motor se saltaba «cuajar» (dura ~180 ms): arreglado en el motor (si el fotograma anterior aún vertía, el siguiente cuaja) y vigilado con un caso de hilo principal bloqueado que falla sin el arreglo.
- **Observación (no es de 5.10):** en modo «box» la sección conserva el titular y la entradilla del modo menú («Arma tu menú · Elige un entrante…»). Conviene un titular propio para la caja (decisión de contenido: preguntar al usuario).

## Variantes que faltan por implementar
- **5.1 Modo colgado:** platos o piezas que cuelgan y se balancean, con etiqueta al pasar. Sobre Class 31 Cinta.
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
