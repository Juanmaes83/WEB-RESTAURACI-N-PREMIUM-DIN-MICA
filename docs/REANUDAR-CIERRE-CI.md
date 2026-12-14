# Reanudar la integración de Kebab

## Decisión y límites

El usuario autorizó expresamente fusionar sin Actions tras validar localmente, incluido el despliegue que activa main. Primero #165 y #166, después #162 con #164 y #167–#170 una sola vez. No incluye #60 ni #62. No tocar Supabase, forzar pushes ni despachar workflows manualmente.

## Estado remoto que hay que verificar antes de actuar

- #165 y #166 ya fusionados en main, ed8529a y a16548b. Se probaron sintaxis, contratos y detección de colisiones.
- La rama feature/kebab-class53 de #162 en a2c7756 contiene los commits de #167–#170, los documentos de #164 hasta 1307002 y los dos cambios de main. Se conciliaron la espera de Anatomía y dos documentos. El giro de Kebab ahora espera la salida efectiva y la parada del bucle (71aebbb, 41/41 en ambos modos).
- #164 sigue recibiendo cortes. Integrar su último HEAD en #162 al terminar. No aplicar por duplicado los otros PR. Verificar los ancestros con git merge-base --is-ancestor para cada HEAD remoto. Confirmar que main no ha cambiado fuera del alcance.
- Al validar la integración, hacer push normal a feature/kebab-class53, comprobar el SHA remoto de #162 y fusionar con merge commit para conservar los ancestros. Confirmar en GitHub la inclusión de cada PR y el estado del despliegue. Si ya está fusionado, revisar primero el historial y no repetir operaciones.

## Matriz de los dos puntos de partida

[Comandos por workflow y modo](MATRIZ-CI-LOCAL-2026-12-14.md) · [diagnósticos y pruebas de las correcciones](AVISOS-ROJOS-CI-2026-12-14.md) · [157 avisos históricos](DETALLE-AVISOS-CI-2026-12-14.md). Los FAIL originales se conservan. Se deduplican comandos dentro de cada modo y rama. Los tres controles de ramas ajenas se excluyen por su condición YAML.

| Revisión | Modo | PASS | FAIL | Pendientes |
|---|---|---:|---:|---:|
| main 3a4e4ce | común | 72 | 2 | 0 |
| main 3a4e4ce | local | 85 | 1 | 0 |
| main 3a4e4ce | red | 68 | 4 | 14 |
| kebab 58e9786 | común | 72 | 3 | 0 |
| kebab 58e9786 | local | 3 | 0 | 84 |
| kebab 58e9786 | red | 1 | 2 | 84 |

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
```

- Kebab tras 71aebbb, local 41/41.

- Kebab tras 71aebbb, red 41/41.
