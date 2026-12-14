# Reanudar la integración de Kebab

## Decisión y límites

El usuario autorizó expresamente fusionar sin Actions tras validar localmente, incluido el despliegue que activa main. Primero #165 y #166, después #162 con #164 y #167–#170 una sola vez. No incluye #60 ni #62. No tocar Supabase, forzar pushes ni despachar workflows manualmente.

## Estado remoto que hay que verificar antes de actuar

- #165 y #166 ya fusionados en main, ed8529a y a16548b. Se probaron sintaxis, contratos y detección de colisiones.
- La rama feature/kebab-class53 de #162 en a2c7756 contiene los commits de #167–#170, los documentos de #164 hasta 1307002 y los dos cambios de main. Se conciliaron la espera de Anatomía y dos documentos. El giro de Kebab ahora espera la salida efectiva y la parada del bucle (71aebbb, 41/41 en ambos modos).
- #164 sigue recibiendo cortes. Integrar su último HEAD en #162 al terminar. No aplicar por duplicado los otros PR. Verificar los ancestros con git merge-base --is-ancestor para cada HEAD remoto. Confirmar que main no ha cambiado fuera del alcance.
- Al validar la integración, hacer push normal a feature/kebab-class53, comprobar el SHA remoto de #162 y fusionar con merge commit para conservar los ancestros. Confirmar en GitHub la inclusión de cada PR y el estado del despliegue. Si ya está fusionado, revisar primero el historial y no repetir operaciones.

## Verificación posterior a a2c7756

En a7b2a41 de #162 está incorporado 961c565 de #169. Las pruebas de Superficie fallaron inicialmente por tiempo de pintado. En serie con red se midieron 17,4 ms frente al presupuesto de 16. Se precalculan filas por altura y se mezcla la base sólo en bordes. Resultado definitivo, 53/53 por modo. Medianas escritorio/móvil con red 9,2/9,1 ms y locales 12,0/9,6 ms. Comparación de RGBA contra 3a4e4ce, 21 posiciones de cada objeto, cero diferencias en 35.481.600 píxeles. La prueba de Pedido y los presets agotaron el tiempo de navegación durante la incidencia de conexión. Pasaron en serie. Los códigos 1 iniciales de la tabla de registros de integración quedan explicados por estos resultados y la corrección del giro.

## Matriz de los dos puntos de partida

[Comandos por workflow y modo](MATRIZ-CI-LOCAL-2026-12-14.md) · [diagnósticos y pruebas de las correcciones](AVISOS-ROJOS-CI-2026-12-14.md) · [157 avisos históricos](DETALLE-AVISOS-CI-2026-12-14.md). Los FAIL originales se conservan. Se deduplican comandos dentro de cada modo y rama. Los tres controles de ramas ajenas se excluyen por su condición YAML.

| Revisión | Modo | PASS | FAIL | Pendientes |
|---|---|---:|---:|---:|
| main 3a4e4ce | común | 72 | 2 | 0 |
| main 3a4e4ce | local | 85 | 1 | 0 |
| main 3a4e4ce | red | 82 | 4 | 0 |
| kebab 58e9786 | común | 72 | 3 | 0 |
| kebab 58e9786 | local | 83 | 4 | 0 |
| kebab 58e9786 | red | 51 | 3 | 33 |

## Continuidad en Cloud

1. En /workspace/ci revisar progress, results.jsonl, logs, conjunto/status, conjunto/serie, guardar.log y los procesos run.py, probar.sh, serie.sh y guardar.sh. No duplicar procesos. El ejecutor de la matriz se pausó temporalmente durante las mediciones de rendimiento. serie.sh lo reanuda al salir. Si el proceso queda detenido (estado T) sin serie activa, identificar su PID y enviar CONT sólo al ejecutor de esta tarea.
2. Si el proceso terminó antes de tiempo y se conservan los archivos, desde /workspace/ci cargar `source ./env` y ejecutar `python3 run.py >>progress 2>&1`. Reutiliza base.md y results.jsonl. Guardar con `python3 corte.py && bash checkpoint.sh` en la copia docs. La copia unificar sigue la integración de #162. Actualizarla con git fetch y comprobar el estado antes de continuar.
3. En una máquina nueva, recuperar #164 y leer la matriz más reciente y PROMPT-CODEX-CIERRE-CI.md. Crear dos worktrees separados en los SHA indicados. Ejecutar sólo los comandos Pendiente de cada columna, en serie, con bash -eo pipefail. Para local añadir `--import ./tests/support/local-resources.mjs` después de node en las pruebas. Las flechas ↵ separan líneas. Los pasos de aislamiento se evaluaron antes de cambiar main.
4. Entorno usado: Playwright 1.55, GSAP 3.13, postcss, Chromium Headless Shell de Debian 156 y WebKit 26. Comprobar escritura en un input sencillo antes de diagnosticar Studio. Consultar las notas de proxy en AVISOS. No versionar perfiles, credenciales, node_modules, capturas generadas ni datos de sesión.
5. Contrastar cada fallo con su log. No debilitar aserciones. Repetir una vez para descartar intermitencia, corregir causas confirmadas y verificar ambos modos. No medir coste por fotograma con otras pruebas activas.

## Pruebas conjuntas y repeticiones

La primera serie se ejecutó sobre el contenido combinado de Kebab, con controles de CI independientes. Los registros de salida posteriores usan la prueba de giro corregida. Código 0 significa éxito. Una línea ausente no acredita que se haya ejecutado.


```text
pr-smoke local 0
pr-smoke red 0
class51-studio-nav-groups-e2e local 0
class51-studio-nav-groups-e2e red 0
class53-doner-journey-e2e local 0
class53-doner-journey-e2e red 1
class32-order-e2e local 0
class32-order-e2e red 1
class29-surface-swap-e2e local 1
class29-surface-swap-e2e red 1
class43-immersive-visit-e2e local 0
class43-immersive-visit-e2e red 0
```

```text
unificar:class29-surface-swap-e2e:local 0
unificar:class29-surface-swap-e2e:red 1
unificar:class32-order-e2e:red 0
main:presets-demo-e2e:red 0
```

- Kebab tras 71aebbb, local 41/41.

- Kebab tras 71aebbb, red 41/41.

## Corte de la reanudación

Esta máquina registró 8 comandos con red sobre Kebab histórico `58e9786`: 8 PASS y 0 FAIL. El corte remoto incorporado tenía 36 pendientes y la matriz actual conserva 33. Se preservaron los resultados ya publicados.

Chromium Headless Shell 156 con Playwright 1.55 superó la comprobación de escritura en un campo y la descarga HTTPS de GSAP. Las ejecuciones se registran en serie.

| Revisión | Modo | Comando | Resultado |
|---|---|---|---|
| `58e9786` | red | `node tests/class48-uncover-e2e.mjs` | PASS |
| `58e9786` | red | `node tests/class49-hero-fill-e2e.mjs` | PASS |
| `58e9786` | red | `node tests/hero-cls-e2e.mjs` | PASS |
| `58e9786` | red | `node tests/class5-complete-e2e.mjs` | PASS |
| `58e9786` | red | `node tests/class50-studio-gallery-e2e.mjs` | PASS |
| `58e9786` | red | `node tests/class6-product-e2e.mjs` | PASS |
| `58e9786` | red | `node tests/class7-editorial-flow-static.mjs` | PASS |
| `58e9786` | red | `node tests/class8-menu-orbit-e2e.mjs` | PASS |
| `ff346bc` | común | `for f in *.js; do node --check "$f"; done; node scripts/class4-static-check.mjs` | PASS |
| `ff346bc` | red | `node tests/pr-smoke.mjs` | PASS |
| `ff346bc` | local | `node tests/pr-smoke.mjs` | PASS |
| `ff346bc` | red | `node tests/class53-doner-journey-e2e.mjs` | PASS |
| `ff346bc` | local | `node tests/class53-doner-journey-e2e.mjs` | PASS |
| `ff346bc` | red | `node tests/class32-order-e2e.mjs` | PASS |
| `ff346bc` | local | `node tests/class32-order-e2e.mjs` | PASS |
| `ff346bc` | red | `node tests/class51-studio-nav-groups-e2e.mjs` | PASS |
| `ff346bc` | local | `node tests/class51-studio-nav-groups-e2e.mjs` | PASS |
| `ff346bc` | red | `node tests/class28-synced-catalog-e2e.mjs` | PASS |
| `ff346bc` | local | `node tests/class28-synced-catalog-e2e.mjs` | PASS |
| `ff346bc` | red | `node tests/class41-reservations-e2e.mjs` | PASS |
| `ff346bc` | local | `node tests/class41-reservations-e2e.mjs` | PASS |
| `ff346bc` | red | `node tests/class29-surface-swap-e2e.mjs` | PASS |
| `ff346bc` | local | `node tests/class29-surface-swap-e2e.mjs` | PASS |
| `ff346bc` | red | `node tests/class43-immersive-visit-e2e.mjs` | PASS |
| `ff346bc` | local | `node tests/class43-immersive-visit-e2e.mjs` | PASS |
| `ff346bc` | red | `node tests/class26-anatomy-e2e.mjs` | PASS |
| `ff346bc` | local | `node tests/class26-anatomy-e2e.mjs` | PASS |
| `ff346bc` | red | `node tests/class24-premium-transition-e2e.mjs` | PASS |
| `ff346bc` | local | `node tests/class24-premium-transition-e2e.mjs` | PASS |
| `ff346bc` | red | `node tests/project06-circular-dish-rotator-contract.mjs` | PASS |
| `ff346bc` | local | `node tests/project06-circular-dish-rotator-contract.mjs` | PASS |
| `ff346bc` | red | `node tests/class15-cinematic-product-rail-contract.mjs` | PASS |
| `ff346bc` | local | `node tests/class15-cinematic-product-rail-contract.mjs` | PASS |
| `ff346bc` | red | `node tests/class42-oven-to-box-e2e.mjs` | PASS |
| `ff346bc` | local | `node tests/class42-oven-to-box-e2e.mjs` | PASS |
| `ff346bc` | red | `node tests/presets-demo-e2e.mjs` | PASS |
| `ff346bc` | local | `node tests/presets-demo-e2e.mjs` | PASS |
