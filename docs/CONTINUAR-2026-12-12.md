# Continuar el trabajo (estado al 12/12/2026, noche)

Nota de continuidad para retomar en otra sesión o cuenta de Claude Code. Repo: `Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA`. Producción (`main`): https://restaurant-class20-review.vercel.app

## Actualización 12/12/2026 (tarde): biblioteca de imágenes COMPLETA en `main`
- Fusionados con CI en verde y CLEAN: #110 (primera tanda + loncha de huevo del club regenerada), #111 (lote 2: mexicano, brunch, hamburguesería, cucuruchos), #112 (lote 3: tapas, ensaladas, pescados, carnes), #113 (lote 4: asiático, pastelería, internacional, árabe-turca, postres, bebidas). **Manifiesto de 186 imágenes completo.**
- Estado detallado, reglas de recorte aprendidas y veredicto por motor: `docs/BIBLIOTECA-IMAGENES-ESTADO-2026-12-12.md`. Procedencia: `assets/biblioteca/_procedencia/` (`trabajos.json`; `prompts-corregidos-y-descartes.json` manda sobre el manifiesto).
- Saldo Higgsfield ≈ 463 créditos (se gastaron 174,5 en esta tanda).
- Scripts y sondas ya portables: `BIB_WORK=<carpeta de trabajo> BIB_OUT=assets/biblioteca python process.py jobs.txt` (venv con rembg + opencv); sondas: `cd tests/probes-biblioteca && node generic.mjs spec.json prefijo`.
- Detalles observados sin tocar: a 390 px la barra fija tapa la parte alta de la Caja (motor 35); la rama `feature/bodega` (Class 36 WIP antigua) quedó superada por la Bodega de `main` y no debe fusionarse.

### Lo que falta para terminar (en orden)
1. ~~Presets DEMO por bloque~~ **HECHO (#115)**: 16 presets en `presets/demo/` generados por `scripts/build-demo-presets.py` (sólo motores validados), `assets/biblioteca/catalogo.json` (178 imágenes con sha256) y `PROVENANCE.md` por familia; prueba `tests/presets-demo-e2e.mjs` 123/123 en los dos modos y workflow `presets-demo.yml` (falla si los presets no están al día). Si cambia la biblioteca: `python -I scripts/build-demo-presets.py` y commit.
1b. **HECHO (#117)**: textos propios del modo caja de Class 35 («Arma tu caja», entradilla, «Tu caja», «Añadir la caja al pedido») cuando la config trae los del menú por defecto; lo escrito a mano se respeta. Ya no es una decisión pendiente.
2. **Decisiones del usuario antes de implementar:** variante 5.6; coste de vídeo de 5.2 y 5.4 (no generar sin «sí»); titular propio del modo caja; Fases C–H (`docs/FASES-C-H-QUE-HACE-FALTA.md`: Supabase, login del Studio, almacenamiento, dominio, Search Console/Bing, contenidos de MAREA); selector de medios en el Studio.
3. Caja con celdas con proporción (chocolatería) y motor para la heladería en cubetas: propuestas a validar con el usuario.

## Hecho y fusionado en `main`
#97 Class 44 profundidad · #98 clip nocturno de la terraza · #99 variantes 5.5 y 5.9 (titulares) · #100 Class 45 Ruta dorada · #101 Class 46 Pantalla partida (fusionado el 12/12 tras relanzar class30/38/40, que fallaron por inestabilidad del CI y pasan en local y en el segundo intento) · #102 Class 47 Carta apilada · #105 variantes 5.3 y 5.11 Chromatic (fusionado el 12/12 con `main` traído y CI en verde) · #103 Fase G (CLS del hero 0,112 → 0,010) · #104 docs Fases C–H · #106 variante 5.10 Caja de regalo (fusionado el 12/12 con 15/15 en verde y CLEAN) · #107 variante 5.7 Verter, cuajar y romper (fusionado el 12/12; la CI encontró que en un equipo lento se saltaba «cuajar»: arreglado en el motor y vigilado con un caso de hilo bloqueado).

## Abierto, pendiente de fusionar (con CI completa en verde y CLEAN)
- **Variante 5.1 Modo colgado** (`feature/cinta-colgada`): estilo `hang` de la Cinta, con barra, ganchos, balanceo y etiqueta al pasar. Incluye 10 fotos DEMO de charcutería y obrador (Nano Banana 2) y dos presets. Prueba 61/61 en los dos modos; Class 31 46/46, la coherencia de medios de MAREA y la Preview real del Studio en verde. La CI repitió un rc=1 que ya había salido una vez en local: era una carrera de la prueba. La importación del preset se disparaba antes de que `app-v4.js` enganchara el listener de `#import-config`, y se perdía. Arreglado con la misma espera que class41 (`#undo-btn.onclick`). **Regla para pruebas nuevas:** antes de `setInputFiles('#import-config')`, esperar a ese enganche.
- **Plan de imágenes nuevas** (`docs/plan-imagenes`, `docs/PLAN-IMAGENES-NUEVAS-2026-12-12.md`): **propuesta pendiente de aprobación del usuario**. Ordena las imágenes en tres bloques: A, para que cada motor luzca con fotos propias; B, para negocios nuevos; C, una biblioteca por categoría y cocción. Unas 158 imágenes y unos 475 créditos. No generar nada de esa lista sin su «sí».
- **Observación (no es de 5.10):** en modo «box» la sección conserva el titular y la entradilla del modo menú («Arma tu menú · Elige un entrante…»). Conviene un titular propio para la caja (decisión de contenido: preguntar al usuario).

## Variantes que faltan por implementar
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
- **Imágenes:** sólo de la familia Nano Banana (el usuario pide Nano Banana 2), marcadas DEMO y con PROVENANCE (prompt exacto, jobs, URL y sha256). El usuario autorizó generar las piezas colgadas; el resto de imágenes nuevas, según el plan de `docs/PLAN-IMAGENES-NUEVAS-2026-12-12.md` y sólo con su aprobación por bloques.
- **Coste y privacidad:**
  - ningún vídeo ni compra de créditos sin el «sí» del usuario;
  - no iniciar sesión en Vercel con la cuenta del usuario;
  - nunca poner datos personales en peticiones externas.
- **Estado de CI:** en sesiones de Claude Code en la nube `gh pr` está bloqueado: usar `gh api repos/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pulls/N` (mergeable_state) y `.../commits/<sha>/check-runs`. Un fallo que pasa en local se relanza una vez con `gh api -X POST .../actions/runs/<id>/rerun-failed-jobs`; nunca se fusiona en rojo.
