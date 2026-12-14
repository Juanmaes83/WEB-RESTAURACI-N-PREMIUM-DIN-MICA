# Prompt para Codex: cerrar la CI del 14/12/2026 sin gastar minutos de GitHub Actions

Copia desde la línea «---» hasta el final.

---

Trabajas en el repo privado `Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA` (Restaurant Studio: web estática en JS + motores por módulos + Studio; pruebas e2e con Playwright). Producción: https://restaurant-class20-review.vercel.app (Vercel despliega `main`). Responde y documenta en español.

## 1. El problema

- El 14/12/2026 se agotó el **presupuesto de GitHub Actions** del plan (repo privado, ~2.000 min/mes). Desde entonces GitHub **no arranca** ningún trabajo: cada uno acaba en ~2 s, con 0 pasos y la anotación «The job was not started because an Actions budget is preventing further use».
- Hay **157 comprobaciones en rojo** en 5 commits, revisadas una a una: las 157 son por presupuesto. **Ningún trabajo se ejecutó.** Eso NO prueba que el código esté bien: hay que ejecutar las pruebas.
- Registro completo: `docs/AVISOS-ROJOS-CI-2026-12-14.md` en la rama `docs/avisos-rojos-ci`. Léelo primero.
- Causa del gasto: cada push lanzaba ~43 trabajos (~190 min). Con el PR #163 (ya en `main`, fusionado **sin CI** con permiso del usuario) cada PR lanza sólo el workflow del motor tocado, el humo de PR (`tests/pr-smoke.mjs`, `pr-smoke.yml`) y `class4-smoke`. Además añade cancelación del run anterior, caché de Chromium y el workflow manual «Batería completa (a mano)» (`bateria-completa.yml`). Detalle en `docs/CI-RECORTE.md`.

## 2. La estrategia: probar en TU entorno, no en Actions

Tu entorno ejecuta el código sin gastar minutos de GitHub Actions. Por eso:

1. **No dispares workflows de GitHub** (ni `workflow_dispatch`, ni «re-run», ni la batería) mientras el presupuesto esté agotado. Comprueba antes si sigue agotado: mira la anotación de los últimos check-runs con la API.
2. Ejecuta **localmente, en tu sandbox**, exactamente lo que ejecutaría cada workflow. Cada `.github/workflows/*.yml` lista en sus pasos los `node --check`, `scripts/*.mjs` y `tests/*.mjs` que corre: lee cada YAML y repite esos comandos.
3. Entorno: Node 20+, `npm i playwright@1.55.0 gsap@3.13.0`, `npx playwright install chromium` (y `webkit` donde el YAML lo pida).
4. **Cada prueba e2e, en serie (nunca en paralelo), en los DOS modos:**
   - `node tests/X.mjs`
   - `node --import ./tests/support/local-resources.mjs tests/X.mjs`

   Si tu sandbox no tiene red, el segundo modo es el que vale (sirve GSAP y fotos en local). Anota qué modo pudiste correr.

## 3. Qué hay que cerrar, en este orden

### A. `main` (porque #163 entró sin CI)

1. `git checkout main && git pull`.
2. `node scripts/class4-static-check.mjs` y `node --check` de todos los `*.js` de la raíz.
3. `tests/pr-smoke.mjs` en los dos modos.
4. Repite la suite de **todos** los workflows. Son unos 67 YAML. El de `class4-smoke` y los que el recorte dejó como solo manuales también cuentan: class5-orbital, class6-product, mobile-first-product, seo-geo-foundation, seo-geo-intelligence, seo-geo-release-d, studio-preview-motion-race y studio-real-preview.
5. Haz una tabla: workflow → comandos → resultado en cada modo.

### B. PR #162 · Kebab (Class 53), rama `feature/kebab-class53`

- Motor nuevo `modules.doner` con un selector de carne: cada pan × carne es una variante del Pedido, p. ej. «Pita · Pollo».
- Archivos: `class53-doner-journey-{model,engine,studio}.js`, `styles-v53.css`, `assets/kebab/`, `tests/class53-doner-journey-e2e.mjs` y `docs/CLASS-53-DONER-JOURNEY.md`. También toca `class4-config.js`, `class4-runtime-guard.js` y `class51-studio-nav-groups.js`.
- En local, en esta rama, ya pasó: class53 41/41, class52 28/28, class51 30/30, class32 66/66, humo 5/5 y la comprobación estática.
- Repite la batería completa sobre esta rama, igual que en A. Así compruebas que el kebab, y lo que toca en config y guardián, no rompe ningún otro motor.

### C. Cada fallo REAL (una prueba que se ejecuta y falla)

1. Busca la **causa raíz**, corrígela y vuelve a probar en los dos modos.
2. Puedes relanzar una prueba como mucho **una vez** para descartar algo intermitente. Si falla de forma intermitente, corrige la espera frágil: sustituye un `sleep` fijo por `waitForFunction` o por esperar a que algo sea visible. Ese patrón ya causó rojos en `class51` y `phase-1c`.
3. **Prohibido** saltar, desactivar, poner en cuarentena o debilitar pruebas para que salgan en verde.

## 4. Reglas del repo (obligatorias)

- Todo es **aditivo**. Una rama y un PR por pieza: `fix/<tema>` desde `main`, o encima de `feature/kebab-class53` si el arreglo es del kebab.
- Haz push normal. **Nunca** `--force` ni reescribir la historia. **Nunca** `git stash` sin argumentos.
- Antes de cada commit: `git checkout -- tests/screenshots output && git clean -fdq tests/screenshots output`.
- Edita los archivos con finales CRLF conservándolos: en Python, `newline=''`.
- No toques Supabase (#60/#62). No crees proyectos ni variables, no generes vídeo, no compres créditos y no inicies sesión en Vercel con la cuenta del usuario.
- Para la API de GitHub usa `gh api` (REST).

## 5. Fusionar de forma segura y controlada sin pagar más

1. Sin presupuesto de Actions, **la evidencia local sustituye a la CI solo si el usuario lo autoriza PR a PR**. Así se hizo con #163. Pídelo de forma explícita para cada PR y adjunta la tabla de resultados.
2. Cuando el presupuesto se renueve (inicio del ciclo de facturación) o el usuario suba el límite de gasto:
   - deja que corra la CI recortada del PR (~6 trabajos);
   - lanza **una sola vez**, justo antes de fusionar, «Actions → Batería completa (a mano) → rama del PR». Cuesta ~150–190 min.
3. Fusiona solo con todo en verde y el PR en estado CLEAN.
4. **No programes la batería cada noche**: costaría ~4.500 min al mes. Como mucho, una vez por semana.
5. Para ahorrar aún más, sin pagar, propónselo al usuario antes de hacerlo:
   - agrupar cambios y hacer menos pushes por PR;
   - poner PRs de solo documentación (`docs/**`, `*.md`) en `paths-ignore` de `pr-smoke.yml` y `class4-smoke.yml`;
   - añadir `timeout-minutes` a cada trabajo para que uno colgado no queme minutos.

   Cada cambio de workflow va en su propio PR y se prueba validando el YAML.

## 6. Entrega al final

1. Una tabla por rama (`main`, `feature/kebab-class53`) con cada workflow, sus pruebas y el resultado en los dos modos.
2. La lista de fallos reales encontrados, con su causa raíz, el arreglo y el PR.
3. Lo que no pudiste ejecutar y por qué. No lo des por bueno.
4. Actualiza `docs/AVISOS-ROJOS-CI-2026-12-14.md`. Marca cada aviso como «verificado en local: PASS/FAIL→arreglado en #N» o «pendiente de CI».
5. Actualiza también `docs/CONTINUAR-2026-12-12.md` y `docs/ESTADO-MOTORES-Y-PENDIENTES.md`.
6. Los mensajes de commit y las descripciones de PR van en español. No pongas datos personales en peticiones externas.
