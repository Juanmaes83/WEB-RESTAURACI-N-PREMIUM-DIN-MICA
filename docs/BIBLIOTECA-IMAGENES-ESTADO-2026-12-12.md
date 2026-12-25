# Biblioteca de imágenes DEMO · estado al cortar la sesión (12/12/2026)

> **25/12/2026 (noche), orden de Juan:** cualquier imagen nueva de cualquier lote o motor va a la biblioteca. El catálogo (`catalogo.json`, regenerado con `scripts/build-demo-presets.py`) incluye ya la familia `motor-heroes-wow`: las 28 imágenes de Higgsfield del lote 6 de heroes WOW, con nombre, job, modelo y enlace a su `PROVENANCE.md`. También entra `motor-hero` (dos imágenes de LÚMINA que existían y no estaban catalogadas). Total: 509 imágenes. Si la carpeta de un motor trae `PROVENANCE.json` con `piezas`, el script toma de ahí el job y el nombre.

Todas las imágenes: Nano Banana 2 (Higgsfield), DEMO, prompts exactos y job ids en
`assets/biblioteca/_procedencia/` (`trabajos.json` = prompt del manifiesto salvo los de
`prompts-corregidos-y-descartes.json`, que manda; ahí están también las versiones descartadas y por qué).
Recorte local (rembg BiRefNet / isnet + OpenCV); scripts en `_procedencia/`. Créditos restantes ≈ 620.

## Hecho y validado en su motor (capturas 1440 y 390, sondas en `tests/probes-biblioteca/`)
| Bloque | Motor | Veredicto |
|---|---|---|
| sushi (6, con su plato de color) | Cinta 31 | ✔ mejor que plato CSS; también excelente en Pantalla partida 46 |
| picante 0–5 (6) | Medidor 39 | ✔ |
| rayos-x (4 pares, 2k 4:3, alineados ≤1 px) | Rayos X 33 (`outer`/`inner`) | ✔ gran mejora frente al interior simulado |
| pastelería piezas (8, cenitales) | Caja de Arma tu plato 35 | ✔ |
| chocolatería (6 enteras + 6 partidas, misma caja) | Caja 35 | ⚠ válido pero celdas cuadradas: proponer celdas con proporción. NO valen para Pantalla partida (recorte circular) |
| asiático compartir (8, 35°, isnet) | Mesa giratoria 34 (`crop:none`) | ✔ los platos se pintan de pie: 35° es lo correcto; cenitales NO |
| bodega (pared 2k + 7 botellas) | Bodega 36 (`scene.photo`, `wines[].image`) | ✔ con `wall:{x:.16,y:.06,w:.68,h:.36}`, `ledges` y≈.585/.742, `bottle.height:130` |
| club sándwich (8 capas + héroe) | Anatomía 26 | ✔ registro OK; receta `club` añadida al kit |
| heladería (6 cubetas + 2 cucuruchos) | — | generadas; Surface swap 29 NO encaja (necesita etiquetas planas). Probar en caja/Muro |

## Pendiente
1. ~~Capa `layer-huevo.png` del club~~ HECHO (12/12): regenerada con Nano Banana 2 (job `d7b328d5…`, 2 créditos), las seis rodajas enteras; REGISTRO OK y validada en Anatomía a 1440 y 390 sin errores. Descarte anotado en `prompts-corregidos-y-descartes.json`.
2. Generar el resto del manifiesto (2 cucuruchos, tartas, brunch, mexicano, hamburguesería, tapas, ensaladas,
   pescados, carnes, internacional, árabe-turca, postres, bebidas, asiático): ~120 imágenes.
   Regla aprendida: en recortes sobre fondo gris claro pedir vajilla oscura o de color (la blanca se pierde a 35°).
3. Presets DEMO por bloque y `catalogo.json`; PROVENANCE por familia a partir de `trabajos.json`.
4. Abrir PR de `feature/biblioteca-imagenes` (CI, fusionar en verde).

## Lote 2 (12/12, tarde) · rama `feature/biblioteca-lote2`
18 imágenes Nano Banana 2 (27 créditos; saldo 608,75). Validadas con sondas guardadas en `tests/probes-biblioteca/` (1440 y 390, 0 errores):

| Bloque | Motor | Veredicto |
|---|---|---|
| mexicano (5, talavera cenital) | Pantalla partida 46 | ✔ el plato de color luce mucho |
| brunch (6, cenital) | Pantalla partida 46 | ✔ (vajilla clara: bien en cenital con Hough+GrabCut) |
| hamburguesería (5, perfil; tabla eliminada en el recorte) | Mesa giratoria 34 `crop:none` | ✔ |
| heladería · 2 cucuruchos que faltaban | Mesa giratoria 34 | ✔ (heladería completa 10/10) |

Scripts y sondas ya no llevan rutas de la sesión en la nube: `process.py` usa `BIB_WORK`/`BIB_OUT`; las sondas importan `playwright` y `../static-server.mjs` (ejecutar desde `tests/probes-biblioteca/`). Hamburguesería añadida a `NOPLATE`.
Tras el lote 2 quedaban 96.

## Lote 3 (12/12) · rama `feature/biblioteca-lote3`
34 imágenes Nano Banana 2 (51 créditos; saldo 557,75): tapas 16, ensaladas 6, pescados 6, carnes 6. Sondas `split3-*` (Pantalla partida, platos redondos) y `box3-tapas` (Caja, soportes no redondos): 1440 y 390, 0 errores.
Recortes rehechos a mano (la detección Hough del plato falla con soportes no redondos y con bordes oscuros): montaditos, rabo de toro, boquerones y pulpo con isnet conservando el soporte; carrillera y jamón sólo con la comida (su plato no se separa limpio). Anotado en `post` de cada uno.
Regla nueva: con pizarra, tabla, fuente ovalada o plato rectangular, no usar Hough; isnet de objeto completo.
Quedan 62: asiático 4, pastelería 4, internacional 10, árabe-turca 12, postres 8, bebidas 24.

## Lote 4 (12/12) · rama `feature/biblioteca-lote4` · MANIFIESTO COMPLETO
63 trabajos Nano Banana 2 (62 imágenes + 1 regeneración; 94,5 créditos; saldo 463,25): asiático 4, pastelería 4, internacional 10, árabe-turca 12, postres 8, bebidas 24.
Prompts corregidos antes de generar (en `prompts-corregidos-y-descartes.json`): postres a 35° con plato gris carbón y tartas con soporte de pizarra (la vajilla blanca a 35° se pierde); bebidas sobre fondo carbón con luz de contorno (el cristal arrastraba el gris claro y dejaba halo). Tarta Sacher regenerada: la primera traía el rótulo «Sacher».
Recorte: isnet para 35° y bebidas; mochi rehecho sin Hough (inventaba un círculo bajo la pizarra).
Validación (1440 y 390, 0 errores): `split4-*` en Pantalla partida, `tt4-*` en Mesa giratoria (postres, tartas, vinos y champagne, cócteles, copas, cervezas), `box4-varios` en la Caja (soportes no redondos).
Pendiente siguiente: presets DEMO por bloque, `catalogo.json` y PROVENANCE por familia.
