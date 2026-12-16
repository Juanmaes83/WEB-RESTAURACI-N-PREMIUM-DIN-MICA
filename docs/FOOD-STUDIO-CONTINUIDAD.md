# Food Studio · continuidad (16/12/2026, noche)

## Qué tenemos

| Ficha | Dónde | Pruebas |
|---|---|---|
| FS01 Carta comercial | main (#200) | modelo 12/12 · e2e 16/16 |
| FS02 Catálogo administrable | main (#201) | modelo 12/12 · e2e 12/12 |
| FS03 Portada modular | main (#202) | modelo 11/11 · e2e 10/10 |
| FS04 Ficha comprable | main (#203) | modelo 8/8 · e2e 14/14 |
| FS05 Menú combinado | main (#204) | modelo 10/10 · e2e 13/13 |
| FS06 Móvil, temas e idiomas | PR #205 (sin fusionar) | modelo 7/7 · e2e 11/11 (con red y local) |
| FS07 Bolsa, promociones y sugerencias | rama `claude/fs07-bolsa-promociones` (PR en borrador, base FS06) | modelo 10/10 · e2e 10/10 (con red y local) |
| FS08 Identidad y equipo | rama `claude/fs08-identidad-equipo` (PR en borrador, base FS07) | contrato 11/11; servidor bloqueado por la ficha 05 |

La regresión en serie de la rama FS07 (16/12) pasa entera:
- modelos FS01–FS07 y e2e FS01–FS07;
- `class32-order-e2e` 68/68;
- `pr-smoke` 5/0;
- `reading-menu-e2e`.

Todo lo nuevo es aditivo y solo actúa con `?tienda=ensayo`. Fuera de esa vista, la web es la de siempre.

## Qué falta

1. **Fusionar FS06 (#205).** Antes hay que resolver una comprobación roja (ver «Problemas»).
2. **Fusionar FS07 y FS08.** Ambas PR están en borrador. Antes de fusionar, actualizarlas con `main` y esperar CI en verde.
3. **FS09–FS19**, en orden, según `docs/FOOD-STUDIO.md` (rama `codex/auditoria-food-studio`, PR #199):
   - **FS09 Localizador y capacidad:** sedes con huso IANA, horario, excepciones y capacidad. Búsqueda por código postal y separación de recogida y reparto. Reutilizar el consentimiento de Class 16 (`class16-location-maps.js`, botón «Cerrar y retirar permiso»). Aplicar `commerce/bag-scope.mjs` (`scopeKey` y `switchLoss`) al cambiar de sede. Probar medianoche, festivo, cambio de hora, código no cubierto y geolocalización denegada.
   - **FS10–FS13 (resumen, pago, cocina, seguimiento):** necesitan servidor y pagos (fichas 05, 21, 22 y 41). Sin ellos, solo contratos y adaptadores en memoria con pruebas. El canje transaccional de códigos va en FS10.
   - **FS14 y FS15:** necesitan clientes y consentimiento (fichas 48 y 52).
   - **FS16:** según la guía.
   - **FS17:** necesita los canales reales (fichas 46, 47 y 50).
   - **FS18:** según la guía.
   - **FS19:** espera permisos y límites.
   - **Cierre:** actualizar `docs/RELEVO-ACTUAL.md`, ejecutar la regresión final completa y volver a poner el repositorio en **privado**.

## Problemas encontrados

- **PR #205, comprobación `movil`:**
  - Primero falló `fs05-combo-e2e` con «Execution context was destroyed». Ya está corregido con un reintento en el arranque de la prueba.
  - Después falló `fs04-ficha-e2e` con el error de consola «Cannot read properties of null (reading 'next')». Ocurre en el caso **sin** `?tienda=ensayo` (línea 194 de la prueba). En local pasa.
  - `.next` no aparece en el código de Food Studio. Aparece en motores antiguos: `app-v3.js`, `app-v4.js`, class15, 28, 29, 31, 33, 34, 35 y 36. Es probablemente una condición de carrera previa. **Falta localizarla** (capturar `pageerror` con `e.stack` en la prueba) y corregirla con una guarda nula aditiva.
- `tests/variant-order-pizza-e2e.mjs` es intermitente también en `main` (estilo orbital pizza, `class4-runtime-guard.js`). No lo causa Food Studio.
- **Pendiente de prueba real:** el teclado virtual en un móvil físico.
- Los textos internos del diálogo de menú combinado solo están en español.
- **FS08:** no hay pantalla de equipo a propósito. Sin servidor sería seguridad aparente.

## Reglas que siguen en vigor

- Una rama `claude/fsNN-…` y una PR por ficha. Fusionar solo con **todas** las comprobaciones en verde.
- Nunca `--force` ni `git stash` a secas. No tocar las PR de Codex (#189–#193, #196–#199).
- No lanzar Actions a mano, no desplegar en Production, no cambiar variables ni aplicar SQL o migraciones. No usar los proyectos Supabase `rubik-preview` ni `rubik-funding-os-preview`. No mostrar credenciales. TLS siempre activa.
- Datos ficticios. Sin capturas en Git: `git checkout -- tests/screenshots output` antes de cada commit; las capturas van a `QA_DIR`, fuera del repositorio.
- Ficheros CRLF: editarlos con Python y `newline=''`.
- No ejecutar `playwright install` en local. Las pruebas temporales van en `tests/` y se borran después.
- Antes de `git worktree remove`: si `node_modules` es un junction, quitarlo primero con `cmd /c rmdir`.
- El cierre de cada commit y de cada PR lo indica la sesión.

## Prompt de continuidad

```text
Continúa Food Studio en Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA. Lee primero
docs/FOOD-STUDIO-CONTINUIDAD.md y docs/RELEVO-ACTUAL.md (sección «Food Studio») de la rama
claude/fs08-identidad-equipo, y la guía docs/FOOD-STUDIO.md de la rama codex/auditoria-food-studio.

Orden de trabajo:
1. PR #205 (FS06): localiza el error «Cannot read properties of null (reading 'next')» que salió
   en CI en tests/fs04-ficha-e2e.mjs (caso sin ?tienda=ensayo). Captura e.stack en pageerror,
   corrige con una guarda aditiva en el motor que lo lance, sube a la rama de #205, espera CI
   verde y fusiona (merge normal). Actualiza la fila FS06 del relevo a «En main».
2. FS07 (rama claude/fs07-bolsa-promociones): actualízala con main, pasa la regresión en serie
   (modelos FS01–FS07, e2e FS01–FS07 con red y FS07_MODE=local, class32-order-e2e 68/68,
   pr-smoke, reading-menu-e2e), saca la PR de borrador, espera verde y fusiona.
3. FS08 (rama claude/fs08-identidad-equipo): igual. Es contrato + prueba; el servidor
   queda bloqueado por la ficha 05 (de Codex) y así debe constar.
4. FS09 → FS19 en orden con el bucle: auditar, implementar (solo con ?tienda=ensayo, aditivo,
   sin duplicar lo existente), probar en serie con red y en local, revisión visual con Chromium
   de Playwright, documentar docs/FSNN-*.md, workflow .github/workflows/food-studio-fsNN.yml,
   fila en el relevo, una rama y una PR por ficha, fusionar solo con todo en verde.
   Las fichas bloqueadas (servidor, pagos, clientes, canales o permisos) avanzan solo como
   contrato y adaptador en memoria con pruebas, y el bloqueo se anota en el relevo.
5. Cierre: regresión final completa, relevo actualizado y aviso al usuario para que vuelva
   a poner el repositorio en privado.

Respeta todas las reglas de la sección «Reglas que siguen en vigor» del documento de continuidad.
Si encuentras un bloqueo, anótalo en el relevo y continúa con la siguiente ficha.
Responde en español y separa lo observado de lo inferido.
```
