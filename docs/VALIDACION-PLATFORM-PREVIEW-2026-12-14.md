# Validación de Platform Layer con Horno y Kebab en Preview (14/12/2026)

## Qué se probó

La candidata `1046662482a39ee663a419dfb740c14ab2b40d20` (rama `codex/platform-layer-integracion`) integra:

- `main` en `eac361b`, con Horno (#161) y Kebab (#162);
- Platform Layer (#62, `dc52e42`): inicio de sesión, borradores, imágenes y publicaciones privadas con Supabase.

Codex preparó la candidata en local y la entregó como bundle. Se desplegó tal cual, sin `.git`, solo en Preview.

## Despliegue

| Dato | Valor |
|---|---|
| URL | https://restaurant-class20-review-iaxf8srfg-juanma-espinosas-projects.vercel.app |
| Despliegue | `dpl_uTBGFiXtgMuk6AXHiQ479qEeTK9J`, READY, destino Preview |
| `/api/restaurant-preview-config` | 200, apunta al sandbox `rvkfzqdyjclfmnxwmuga`, clave publishable |
| Supabase | proyecto `restaurant-premium-sandbox`; no se reaplicaron migraciones ni se tocaron variables |

El script de Codex fijaba `vercel@69.1.0`, que no aceptó la sesión recién abierta. Se repitieron sus pasos (`project inspect`, `link`, `deploy --target=preview`) con el CLI instalado (54.6.1) sobre la misma fuente exportada de `1046662`.

## Resultado (en `/?cloud=1`)

| Prueba | Resultado |
|---|---|
| A · nuevo borrador LÚMINA, Horno y Kebab activados, Motion de *elegant* a *urban*, imagen de plato al bucket privado, guardar | OK · versión 5 en Supabase, «Guardado ✓» |
| A · publicar revisión privada | OK · publicación de la versión 5 con módulos, Motion e imagen; la página publicada los muestra |
| A · editar el borrador tras publicar (Kebab apagado) | OK · borrador en versión 6; la publicación sigue en la 5 con Kebab |
| A · recuperar el borrador desde otro perfil (Chrome del usuario, pestaña independiente) | OK · imagen nueva, *urban* «En uso», Horno activado, Kebab desactivado |
| B · leer el borrador de A | Bloqueado · 0 filas |
| B · abrir la publicación de A | Bloqueado · «Esta cuenta no tiene acceso al restaurante.» |
| B · descargar la imagen de A | Bloqueado · HTTP 400 |
| B · modificar el borrador de A | Bloqueado · 0 filas cambiadas |
| B · publicar el borrador de A | Bloqueado · HTTP 403 |

**No probado:** dos equipos físicos distintos. Las dos sesiones de A fueron perfiles independientes en el mismo ordenador. La sesión de Preview se guarda por pestaña (`sessionStorage`).

## Producción

- `/api/restaurant-preview-config` responde 404 fuera de `VERCEL_ENV=preview`.
- `restaurant-cloud-preview.js` no hace nada sin `?cloud=1` ni `restaurantPublication`.
- La web pública no cambia de comportamiento. Las variables del sandbox siguen solo en Preview.

## CI

El presupuesto de GitHub Actions estaba agotado (los trabajos no arrancan). La fusión en `main` la autorizó el usuario el 14/12 con esta evidencia y las pruebas locales de la tabla siguiente. Al renovarse el presupuesto, conviene lanzar «Batería completa (a mano)» sobre `main`.

## Pruebas locales sobre la candidata (en serie, dos modos)

| Prueba | Con red | Recursos locales |
|---|---|---|
| `scripts/class4-static-check.mjs` + `node --check` de todo el JS raíz | PASS | — |
| `tests/pr-smoke.mjs` | 5/5 | 5/5 |
| `tests/restaurant-cloud-preview-e2e.mjs` (protocolo simulado) | PASS | PASS |
| `tests/studio-real-preview-e2e.mjs` | PASS | PASS |
| `tests/class51-studio-nav-groups-e2e.mjs` | 30/30 | 30/30 |
| `tests/class52-oven-journey-e2e.mjs` (Horno) | 28/28 | 28/28 |
| `tests/class53-doner-journey-e2e.mjs` (Kebab) | 41/41 | 41/41 |
| `tests/class32-order-e2e.mjs` (Pedido) | 66/66 | 66/66 |

No se repitió la batería completa de los ~67 workflows: queda para cuando haya presupuesto de Actions.
