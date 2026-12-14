# Reanudar la integración de Kebab

## Decisión y límites

El usuario autorizó expresamente fusionar sin Actions tras validar localmente, incluido el despliegue que activa main. Primero #165 y #166, después #162 con #164 y #167–#170 una sola vez. No incluye #60 ni #62. No tocar Supabase, forzar pushes ni despachar workflows manualmente.

## Cierre de la validación local · 14/12/2026

**495/495 combinaciones aplicables ejecutadas**, 478 PASS y 17 FAIL en las dos revisiones de partida. No hay comandos pendientes. La tabla siguiente conserva los fallos originales. Cinco corresponden al ámbito o las rutas de los workflows de Circular y Rail y doce a pruebas de navegador. Los diagnósticos y repeticiones están en [Avisos](AVISOS-ROJOS-CI-2026-12-14.md). Los 157 avisos de presupuesto pertenecen a GitHub Actions y siguen sin ejecución remota.

- #165 y #166 ya están en main, ed8529a y a16548b. Se verificaron los contratos y los casos de colisión, tanto positivos como negativos.
- La integración de #162 en ff346bc incluye #167–#170 y los ajustes de giro, catálogo y reservas. El registro independiente de 564aada confirma 29/29 verificaciones dirigidas sobre ese código. No se repitieron 495 comandos sobre ff346bc. Class 24 fue intermitente con muy pocos fotogramas, aunque pasó en ambos modos en integración.
- Verificar el estado remoto de #162 y su SHA de fusión antes de actuar. Si sigue abierto, incorporar el último HEAD de #164 preservando el historial. Confirmar con git merge-base --is-ancestor los seis HEAD de #164 y #167–#170, revisar el diff contra main y fusionar #162 con merge commit si no hay cambios ajenos ni fallos pendientes. Verificar el despliegue de ese SHA, sin transacciones reales. No volver a aplicar un PR ya contenido.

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
| kebab 58e9786 | red | 84 | 3 | 0 |

## Evidencia sobre la integración ff346bc

Registro aportado por la sesión de relevo (564aada). Sus ocho PASS adicionales sobre la revisión histórica de Kebab también están incluidos en la matriz y no se contabilizan dos veces.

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
