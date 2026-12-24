# PR antiguas #257, #196, #198 y #255 · propuesta y paquete (23/12/2026, tarde)

Pedido por Juan a las 10:30. **Ninguna se fusiona tal cual.** Cada una necesita la auditoría de Muse y el OK de Juan. Revisadas hoy **en local**, sin gastar Actions, contra `main` `a95082a` (con M07 y #314).

| PR | Qué es | Contra `main` de hoy | Propuesta |
|---|---|---|---|
| **#257** (borrador) | Piloto: permisos en Studio, recuperación por local, pedidos y auditoría 01–70. 19 archivos (+918/−33), migración de roles **candidata** con reversión | Limpia (216 commits detrás). En local, fusionada: `restaurant-permissions-e2e` PASS, `restaurant-roles-migration-pg` PASS, `fs06` 3/3, `fs09` 16/16, `class32` 68/68, y además `m07-caritas` 13/13, `studio-kitchen-ui` 16/16 y `restaurant-cloud-preview-e2e` PASS (toca `restaurant-cloud-preview.js`, que se fusiona solo y conserva M07) | **Rescatar primero.** Traer `main` a su rama, una vuelta de CI, auditoría de Muse y OK. La migración de roles sigue **candidata**: aplicarla en Producción es otra orden de Juan |
| **#196** (borrador) | Ficha 05: ensayo aislado de publicación controlada, monitor y plan de reversión. 9 archivos (+256/−6) | Limpia sola (324 detrás); `restaurant-monitor` OK ayer. **Sobre #257 choca** en `supabase/candidates/restaurant_project_roles.sql` (4 bloques, solo formato: la misma condición partida en dos líneas) y `supabase/checks/restaurant_project_roles.sql` (#257 añade pruebas de foto del editor y de escalado de rol; #196 usa una ruta de foto aleatoria) | **Rescatar después de #257**: rebasarla sobre `main` con #257, quedarse con el contenido de #257 en los dos archivos y con la ruta aleatoria de #196 en las comprobaciones. CI nueva |
| **#198** (borrador) | Portada LÚMINA «The Table»: `the-table.css/js`, 2 imágenes webp, 1 svg y 2 líneas en `index.html` | Limpia (324 detrás). En local, fusionada: `the-table-e2e` OK a 390, 320 y 768; portada sin errores a 390 y 1280 | **Revisión visual de Juan** con las capturas `output/paquete-198/portada-198-{390,1280}.png` (fuera del repo; Claude las envía). Si le gusta: traer `main`, CI y fusionar. Si no: cerrar |
| **#255** (borrador) | Dominios M21: titulares, dominios, eventos y simulador. 39 archivos (+2206/−7), **7 migraciones reales** | **Conflicto** (317 detrás) | **No tal cual.** Cerrar sin fusionar y rehacer desde `main` cuando M21 entre, con las migraciones en `supabase/candidates/`. Depende de que Juan elija proveedor de dominios |

## Orden propuesto

1. #257 (con su CI nueva) → 2. #196 rebasada → 3. #198 si Juan la aprueba → #255 cerrada con nota.

Cada paso es un lote con su auditoría de Muse y el OK de Juan. Ninguno aplica migraciones ni toca Producción.

## Qué hace falta de Juan

- OK para traer `main` a #257 y lanzar su CI (una vuelta).
- Revisión visual de #198 (capturas).
- OK para cerrar #255 con la nota «se rehace con M21».
