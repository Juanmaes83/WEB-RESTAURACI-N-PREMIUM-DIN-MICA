# Avisos rojos de la CI · 14/12/2026 (para corregir en la otra cuenta)

## Validación de main 7c7f7c9

La nueva batería local corresponde a main con Horno, Kebab y Platform Layer. Sus resultados y pendientes están en la [matriz de main](VERIFICACION-LOCAL-MAIN-2026-12-14.md). El registro histórico del presupuesto se conserva.

## Cierre local del 14/12/2026

[Registro final](REANUDAR-CIERRE-CI.md). Las dos revisiones históricas suman 478 PASS y 17 FAIL. Los casos corregidos o repetidos tienen evidencia separada. 29/29 verificaciones dirigidas sobre ff346bc.

[Resultados por workflow](MATRIZ-CI-LOCAL-2026-12-14.md) para main 3a4e4ce y Kebab 58e9786. El check 151634150425 confirma el bloqueo de presupuesto antes de arrancar. Los 157 avisos siguen pendientes de CI. Los resultados locales no cambian ese estado.

| Hallazgo | Evidencia y corrección |
|---|---|
| Project 06 | Dos rutas obsoletas tras mover el motor a la raíz. El control de colisiones también exigía cambios en el LAB en ramas ajenas. #165 valida sintaxis, contrato y rechazo de un cambio mixto. |
| Project 11 | La comprobación de aislamiento rechazaba los archivos de Kebab aunque Rail no cambiase. #166 conserva la detección de colisiones en cambios de Rail. |
| Kebab | 41/41 local. Red 40/41 por el 404 de /favicon.ico, identificado por la URL de consola. En 58e9786 más el archivo de #167, 41/41 con red. |
| Pedido | Chromium 140 ignoró fill y teclado en un HTML mínimo. Chromium 156 escribió los importes, los conservó tras recargar y pasó los extras. En Kebab dio 66/66 local. En main dio 65/66 con red por un 404. En Kebab con red dio 64/66 (404 y 503). En #167 el 404 desapareció y se registró un error HTTP/2 en móvil. En la repetición con Chromium Headless Shell 156 e HTTP/1.1 en #167 dio 66/66, al igual que con recursos locales. El cambio de navegador y protocolo impide atribuir todo el resultado al icono. Sin cambios en el modelo ni en Studio. |
| Navegación de Studio | En main local, 29/30. Anatomía estaba activa pero la medición tras 700 ms daba la pestaña fuera de la barra. #168 espera a la geometría y al estado del panel. 30/30 local y 30/30 con red. |
| Lata de MAREA | En main con red, 52/53. La comparación de sardinas no posicionaba el scroll antes de leer el píxel. #169 fija la posición de reposo y espera a la lata. 53/53 por modo, sardinas con residuo 0,152 en ambos. |
| Visita inmersiva | En main con red, 124/125. La lectura de -9.31856e-05px daba NaN. #170 admite exponentes y añade un caso de regresión. 125/125 en ambos modos con la tolerancia original. |
| Giro fuera de pantalla | Integración de Kebab con red, 40/41 al comprobar a los 700 ms. En #162 se sitúa la ventana en el inicio y se espera a la salida física de la sección y la parada del bucle. 41/41 local y con red. |
| Rendimiento de Superficie | #169, 961c565 integrado en #162. De 17,4 a 9,2 ms de mediana en escritorio con red. 53/53 por modo. 35.481.600 píxeles comparados sin diferencias. |
| Presets DEMO | Timeout de navegación durante una desconexión. Pasó en serie en main con red sin cambios de código. |
| Class 24 | Kebab local original, 13/15. En los seis frames en movimiento no se observó el cruce de imágenes. Repetición sobre integración 15/15 por modo, con tres transiciones para NEXT en local. Riesgo intermitente con pocos fotogramas, sin rebajar umbrales. |
| Catálogo | En Kebab local el filtro seguía activo tras 700 ms. Decae por fotograma. La prueba espera hasta 20 fotogramas y exige que desaparezca a mitad del cruce. 74/74 en ambos modos en la integración. |
| Reservas | En Kebab local la solicitud no quedó pendiente. El formulario programa el foco al abrir. La prueba ahora espera al campo de nombre activo antes de escribir. 113/113 en ambos modos. No se modificó el proveedor. |
| Controles de los módulos 16, 17 y 18 | Sus condiciones de GitHub restringen cada control de aislamiento a una rama específica. No aplican a main ni a Kebab. Se mantienen los contratos. |

El navegador oficial debe verificarse escribiendo en un campo y leyendo su valor antes de atribuir un fallo al producto. Las pruebas de esta reanudación usan Playwright 1.55 y WebKit 26 cuando corresponde. Chromium de Debian 156 se usó en Kebab y Pedido, y a partir del humo de Kebab se usó Chromium Headless Shell 156 de Debian (misma versión, sin petición automática del icono). El humo de Kebab dio 5/5 en cada modo. La red de Cloud requiere proxy con exclusión de localhost. Tras observar ERR_HTTP2_PROTOCOL_ERROR se prueba HTTP/1.1 en Chromium. No se suprimen errores de consola.

Petición del usuario (14/12): anotar **todos** los avisos rojos encontrados para corregirlos y que la
plataforma no herede errores.

### Reanudar en Codex Cloud

- Fijar `playwright@1.55.0` y `gsap@3.13.0`; añadir `postcss` para el generador de Class 20. Usar `PLAYWRIGHT_BROWSERS_PATH` en una ruta escribible del área de trabajo e instalar `chromium webkit` con el CLI del propio Playwright.
- En Debian 13, si faltan bibliotecas, los paquetes probados son `libgtk-4-1`, `libgraphene-1.0-0`, `libwoff1`, `libharfbuzz-icu0`, `libhyphen0`, `libmanette-0.2-0`, `libgles2`, `libcairo-script-interpreter2`, `libhidapi-hidraw0`, `liblzo2-2` y `libglvnd0`. Se pueden extraer de paquetes Debian verificados al área de trabajo y enlazar las bibliotecas desde la carpeta `lib` de cada MiniBrowser del entorno. Verificar que WebKit abre una página antes de correr su suite. En esa instalación local, la comprobación de `ldconfig` de Playwright no ve `libGLESv2`. Se usó `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1` tras comprobar la carga de la biblioteca y el arranque real. Las aserciones e2e se conservaron.
- Chromium necesita la CA del proxy de Codex en un almacén NSS temporal. En esta máquina funcionó montarlo con `bwrap` sobre el almacén visible al proceso, sin cambiar el perfil persistente; usar `process.env.HTTPS_PROXY` en Playwright y excluir `127.0.0.1,localhost`. Con Playwright 1.55.0 hay que fijar `PLAYWRIGHT_DISABLE_FORCED_CHROMIUM_PROXIED_LOOPBACK=1` para que su servidor de pruebas local no pase por el proxy. La comprobación de arranque recibió la portada local y HTTP 200 para GSAP y sus tres extensiones con validación TLS activa.
- En esta máquina los registros y el ejecutor están en `/workspace/scratch/cierre-ci`. El archivo `resultados.jsonl` de cada rama conserva la orden, el modo, el código de salida y el archivo de log. La matriz publicada permite recuperar los resultados aunque se pierda la máquina.

## Resumen honrado

- **157 comprobaciones en rojo** en 5 commits. Revisadas **una a una** por la API de GitHub
  (`check-runs/{id}/annotations`): las 157 dicen lo mismo:
  > «The job was not started because an Actions budget is preventing further use.»
- Es decir: **ningún trabajo llegó a ejecutarse**. 0 pasos, ~2 s. No hay un solo fallo de código
  demostrado por la CI… pero **tampoco hay prueba de que estén en verde**. Que no fallen no
  significa que pasen: hay que relanzarlas cuando haya presupuesto.
- **Causa:** presupuesto de GitHub Actions del plan agotado (repo privado, ~2.000 min/mes). No lo
  arregla el código ni Claude: se renueva con el ciclo de facturación o subiendo el límite de gasto
  (GitHub → Settings → Billing and plans → Spending limits / Budgets).
- **Lo que sí se ha hecho para que no vuelva a pasar:** #163 (fusionado en `main` el 14/12 sin CI,
  con permiso expreso del usuario) recorta cada push de ~43 trabajos (~190 min) a ~5–6.

## Lista completa por commit

[Detalle de los 157 trabajos con identificador, workflow, enlace y estado](DETALLE-AVISOS-CI-2026-12-14.md).

| Commit | PR | Rojos | Comprobaciones |
|---|---|---|---|
| `218dd27` | #162 Kebab (merge de main) | 43 | anatomy, chromatic, class5, class6, class8-menu-orbit, class27–class53 (todas), class50-studio-gallery, class51-studio-nav, contract, hornada, intelligence, motion-race, native-product-engines, performance-contract, public-product, release-d, seo-foundation, smoke, studio-preview |
| `dd65437` | #162 Kebab (selector de carne) | 43 | las mismas 43 |
| `778e2a3` | #162 Kebab (CI ya recortada) | 6 | humo, smoke, class51-studio-nav, class52, class53, performance-contract |
| `58e9786` | #162 Kebab (este documento) | 6 | humo, smoke, class51-studio-nav, class52, class53, performance-contract |
| `dc01531` | #163 Recorte de CI (fusionado) | 59 | anatomy, beverage, cabeceras, caja-regalo, chromatic, cinta-colgada, class24, class25, class27–class52, class50-studio-gallery, class51-studio-nav, class8-menu-orbit, contract, gate, hero-cls, hornada, humo, integration, kinetic-clean-port, media-picker, nami, native-product-engines, page-seo-contract, pedido-experiencias, pedido-pizza, performance-contract, presets-demo, project06-phase2, raw-html-http-contract, remote-resources, smoke |

(`Vercel Preview Comments` en verde en los cuatro; las vistas previas de Vercel se despliegan bien.)

## Qué está verificado en LOCAL y qué NO

Verificado en local (Playwright, en los dos modos salvo donde se indica), 14/12:

| Prueba | Resultado |
|---|---|
| `tests/pr-smoke.mjs` (26 módulos a la vez, portada escritorio/móvil, Studio) | 5/5 |
| `tests/class53-doner-journey-e2e.mjs` (Kebab) | 41/41 |
| `tests/class52-oven-journey-e2e.mjs` (Horno) | 28/28 (red) |
| `tests/class51-studio-nav-groups-e2e.mjs` | 30/30 (recursos locales) |
| `tests/class32-order-e2e.mjs` (Pedido) | 66/66 (red) |
| `scripts/class4-static-check.mjs` | PASS |

**NO verificado en local en esta sesión** (≈50 workflows restantes): todo lo demás de la tabla. Su
último verde conocido es el de #161 (43/43 en verde el 13–14/12, antes de agotarse el presupuesto).
Desde entonces sólo han cambiado: el Kebab (archivos nuevos `class53-*`, `styles-v53.css`,
`assets/kebab/`), `class4-config.js` y `class4-runtime-guard.js` (añadidos), y los workflows.

## Plan anterior a la validación (histórico)

1. Con presupuesto disponible: **Actions → «Batería completa (a mano)» → rama `feature/kebab-class53`**.
   Lanza todos los workflows; cuesta ~150–190 min una vez.
2. Cada rojo que salga **con pasos ejecutados** (no «budget») es un fallo real: causa raíz, arreglo,
   prueba en los dos modos. Nunca saltar ni desactivar pruebas; relanzar un trabajo como mucho una vez.
3. Mismo paso sobre `main` (para cubrir #163, fusionado sin CI).
4. Si no hay presupuesto: correr en local, en serie y en los dos modos, los `tests/*.mjs` de cada
   workflow (cada `.github/workflows/*.yml` dice cuáles).
5. Fusionar #162 sólo con todo en verde y CLEAN.
