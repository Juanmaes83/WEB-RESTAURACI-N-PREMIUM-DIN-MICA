# CI con menos minutos (14/12/2026)

Decisión del usuario (14/12/2026): el repo sigue **privado** y la CI se recorta para gastar menos
minutos de GitHub Actions. Literal: «En cada PR, solo el workflow del motor que se toca y una prueba
rápida de humo … la batería completa, a mano antes de fusionar … Cancelar lo anterior al hacer un
push nuevo, y dejar Chromium en caché».

## Por qué

Medido en #161: cada push lanzaba 43 trabajos y costaba unos **190 minutos facturables**. El plan
gratuito da unos 2.000 minutos al mes (repos privados): 10 pushes lo agotaban. El 14/12 se agotó y
#162 se quedó sin CI («an Actions budget is preventing further use»).

## Qué cambia

| Antes | Ahora |
|---|---|
| Muchos workflows se lanzaban en cada PR por rutas compartidas (`class4-runtime-guard.js`, `class4-config.js`, `app-v4.js`, `index.html`). | Esas cuatro rutas ya **no** lanzan los workflows de los motores: cada motor se prueba solo si se tocan sus archivos. Lo compartido lo cubre el humo. |
| Algunos workflows se lanzaban también en `push` a ramas de trabajo (doble ejecución). | Sin `push` (salvo `class4-smoke.yml`, que sigue en `push` a `main`). |
| 8 workflows sin rutas corrían en **todos** los PR. | Pasan a solo-manual: class5-orbital, class6-product, mobile-first-product, seo-geo-foundation, seo-geo-intelligence, seo-geo-release-d, studio-preview-motion-race, studio-real-preview. |
| Un push nuevo no paraba el anterior. | `concurrency` con `cancel-in-progress` en todos. |
| Chromium (y WebKit) se descargaba en cada trabajo. | `actions/cache` de `~/.cache/ms-playwright` por versión de Playwright y navegadores. |
| — | **Humo de PR** (`pr-smoke.yml`, `tests/pr-smoke.mjs`): `node --check` de todo el JS raíz, la comprobación estática, la portada en escritorio y móvil, los 25 módulos del guardián encendidos a la vez, el Studio y apagarlos. Unos 20 s de prueba. |
| — | **Batería completa (a mano)** (`bateria-completa.yml`): lanza todos los workflows sobre una rama. |

Cada PR de un motor lanza ahora unos 4–6 trabajos (humo, class4-smoke, el del motor y, si toca
`class*.js` o `styles-*.css`, el de rendimiento seo-geo-hardening-c). Simulado sobre los diffs de #161
y #162: 5 workflows cada uno, frente a 43.

## Cómo lanzar la batería completa

En GitHub: **Actions → «Batería completa (a mano)» → Run workflow** → escribir la rama del PR.
Cuesta lo mismo que costaba antes un push (150–190 minutos): **una vez por PR, justo antes de
fusionar**, no en cada push.

- Sólo lanza workflows que ya están en `main` (GitHub no permite lanzar a mano un workflow que sólo
  existe en una rama). Uno nuevo del propio PR ya corre por su ruta en el PR.
- **No** se programa cada noche: 30 noches × ~150 minutos ≈ 4.500 minutos al mes, más del doble del
  plan gratuito. Si algún día se quiere, mejor una vez por semana (~600 minutos al mes).

## Probar en local (sin gastar minutos)

```bash
node tests/pr-smoke.mjs
node --import ./tests/support/local-resources.mjs tests/pr-smoke.mjs
```

Comprobado: 5/5 en los dos modos. Con el motor del Horno saboteado a propósito, el humo falla en 3
de 5 (detecta un motor roto aunque no se toque su workflow).

## Regla de fusión (sin cambios)

Se fusiona a `main` sólo con la CI del PR en verde y CLEAN. Para PR que tocan lo compartido
(guardián, config, `app-v4.js`, `index.html`) o varios motores, además la batería completa en verde.
