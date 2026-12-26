# Deuda del repo · 26/12/2026

Origen: la auditoría de Muse del 25/12 a las 21:40 señaló cuatro riesgos: repo privado o público, ramas divergentes, README y workflows. El «Plan paralelo para Claude en loop — 2026-12-26» del documento madre los incluye como «deuda».

Regla: si algo está bloqueado, se anota y se pasa a lo siguiente. **En este tramo no se ha borrado, cambiado de visibilidad ni desactivado nada.** Todo lo que cambia algo espera el OK de Juan.

## 1. Repo público · BLOQUEADO (decide Juan)

- **Hoy:** el repo es público desde la ventana para ejecutar Actions.
- **Pendiente:** el plan unificado (§6) dice «volver a hacerlo privado».
- **Por qué es de Juan:** hacerlo privado cambia el presupuesto de GitHub Actions, porque los repos privados consumen minutos de pago. Eso afecta a todo el CI de las seis líneas que van en paralelo.
- **Mientras sea público:** nada personal ni secretos en commits. Los enlaces de demo y de Preview nunca se guardan en el repo. El pack del documento madre nunca va a GitHub.

## 2. Ramas divergentes · inventario (sin borrar nada)

Medido el 26/12 contra `origin/main` (`7815a8a`), con `git fetch --prune`:

| Grupo | Número | Propuesta |
|---|---|---|
| Ramas remotas ya contenidas en `main` (fusionadas) | **315** | Se pueden borrar sin perder nada: su contenido ya está en `main`. **Espera el OK de Juan**. Se borrarían con un solo comando y una lista revisada. |
| Ramas sin fusionar | **48** | Ver abajo. Ninguna se toca sin decisión. |

**Sin fusionar, que se conservan a propósito:**
- `feat/legal-cookies-calc`: es M16, lo legal. Nunca se arrastra.
- `feat/reservations-prepaid-pricing`: es el material de partida de M17. Nunca se fusiona tal cual.
- `demo/inversores-23-12`: Preview fija de la demo. No se borra.
- `ensayo/facturacion-23-12`: destino fijo del webhook de prueba. No se borra.
- `claude/ficha-61-ambiente-sonoro`: es la ficha 61, aplazada, y la rama se conserva.
- `archive/*` (8 ramas): archivo histórico de agosto y septiembre.

**Sin fusionar, para revisar** (propuesta: archivar como etiqueta y borrar la rama; decide Juan):
- **Clases de agosto y septiembre** (`class5-*`, `class6-final-validated`, `class7-demo-validated`, `feat/class-04-*`, `fix/class-04-*`, `feat/anchor-swap-lab`, `feat/class25-*`, `feat/class26-*`, `feat/kinetic-product-selector*`): entre 1400 y 1860 commits por detrás de `main`, superadas por los motores de `main`.
- **Diciembre:**
  - `codex/*` (10 ramas): fichas del 15 al 18/12, sustituidas por las PR fusionadas después;
  - `diag/*` (3 ramas): diagnósticos temporales;
  - `docs/relevo-platform-60-62` y `docs/verificacion-local-main-2026-12-14`;
  - `integracion/piloto-privado` y `preview-estable`;
  - `review/catalogo-motores` y `feature/orbita-de-carta`;
  - `claude/busy-wright-gfpgjx` y `claude/docs-estado-2026-12-21-…`;
  - `bucle/23-12-tarde-2`: 10 commits de docs del 23/12 que no están en `main`; su contenido se recogió en PR posteriores, pero hay que confirmarlo antes de borrarla.

**Ramas nuevas del 26/12:** las seis líneas en paralelo abren cada una su rama y su PR en borrador. No cuentan como deuda.

## 3. README · al día

El `README.md` llevaba sin tocarse desde el 21/09. Se añade arriba un bloque «Estado a 26/12/2026» que remite a `docs/PLAN-UNIFICADO.md`, que es el único documento de objetivos. El bloque resume qué hay en `main` y cómo se trabaja. El resto del README se conserva: el cambio es aditivo.

## 4. Workflows · diagnóstico (sin cambiar ninguno)

Medido el 26/12 sobre `.github/workflows/`:

- **116 workflows.** 115 corren en pull request y 113 se pueden lanzar a mano. Solo `class4-smoke.yml` corre también en cada push a `main`. Ninguno está programado. Ninguno apunta a una prueba que no exista.
- **10 workflows corren en todas las PR, sin filtro de rutas:** `class4-smoke`, `class5-orbital`, `class6-product`, `mobile-first-product`, `pr-smoke`, `seo-geo-foundation`, `seo-geo-intelligence`, `seo-geo-release-d`, `studio-preview-motion-race` y `studio-real-preview`. Cada PR, aunque sea solo de docs, paga esos 10.
- **Pruebas repetidas:** `tests/studio-real-preview-e2e.mjs` está en 28 workflows. Una PR que toque el Studio la ejecuta muchas veces. Otras 34 pruebas están en 3 o más workflows.
- **Hueco visto el 26/12 al relanzar #338:** la puerta móvil (`SEO GEO Hardening C`, «functional copy >=16» a 390 px) estaba roja en `main` desde #198 (25/12). `the-table.css` dejaba los datos de la visita en 15 px. Nadie lo vio porque ese workflow solo salta con `class*.js`, `styles-*.css`… y no con `the-table.css`, y `main` solo pasa `class4-smoke`. Arreglo y ruta añadida en **#340** (borrador, 5/5 en verde).
- **289 archivos de `tests/` no los lanza ningún workflow.** Son pruebas locales, de diagnóstico o con red. No es un fallo, pero conviene marcarlas.

**Propuesta, que espera el OK de Juan porque cambia el CI de todas las PR:**
1. Que los 10 workflows sin filtro no corran en PR que solo tocan `docs/**` (`paths-ignore`).
2. Que `studio-real-preview-e2e` corra en un solo workflow, con todas las rutas que hoy la disparan, en lugar de 28.
3. Hacerlo en una PR propia, de un solo push. Antes hay que comprobar las pruebas que cuentan workflows (el «guardián» de 44 workflows del 23/12), para no romperlas.

## Qué decide Juan

1. Repo privado o público, y cuándo.
2. Borrar las 315 ramas ya fusionadas.
3. Archivar o borrar las ramas sin fusionar de la lista «para revisar».
4. Aplicar o no la propuesta de workflows.
