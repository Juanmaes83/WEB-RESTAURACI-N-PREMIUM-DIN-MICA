# Food Studio · continuidad (16/12/2026, cierre FS01–FS19)

## Qué tenemos

Todo lo visible va tras `?tienda=ensayo` y su propia configuración. Fuera de esa vista, la web es la de siempre. Datos ficticios, sin cobros ni pedidos reales.

| Ficha | Dónde | Tipo | Pruebas (16/12) |
|---|---|---|---|
| FS01 Carta comercial | main #200 | Vista | modelo 12/12 · e2e 16/16 |
| FS02 Catálogo administrable | main #201 | Vista | 12/12 · 12/12 |
| FS03 Portada modular | main #202 | Vista | 11/11 · 10/10 |
| FS04 Ficha comprable | main #203 | Vista | 8/8 · 14/14 |
| FS05 Menú combinado | main #204 | Vista | 10/10 · 13/13 |
| FS06 Móvil, temas e idiomas | main #205 | Vista | 7/7 · 11/11 · doble cierre 2/2 |
| FS07 Bolsa, promociones y sugerencias | main #206 | Vista | 10/10 · 10/10 |
| FS08 Identidad y equipo | main #207 | Contrato | 11/11 |
| FS09 Localizador y capacidad | main #208 | Vista + modelo | 13/13 · 14/14 |
| FS10 Resumen y presupuesto | main #209 | Contrato | 10/10 |
| FS11 Pago y alta de la orden | main #210 | Contrato (sin dinero) | 10/10 |
| FS12 Bandeja de pedidos | main #211 | Contrato | 9/9 |
| FS13 Seguimiento del cliente | main #212 | Contrato | 7/7 |
| FS14 Perfil, guardados y clientes | main #213 | Contrato | 7/7 |
| FS15 Club y recompensas | main #214 | Modelo | 6/6 |
| FS16 Panel del propietario | main #216 | Modelo (libro de 56) | 6/6 |
| FS17 Contacto y reputación | main #217 | Vista sin envío + modelo | 5/5 · 9/9 |
| FS18 Estudio de imágenes | main #218 | Modelo | 6/6 |
| FS19 Asistente del equipo | PR de esta rama | Contrato sin IA | 6/6 |
| CI · evitar 403 de packages.microsoft.com | main #215 | Workflows FS | — |

**Regresión final (16/12, local y en serie):** modelos FS01–FS19, e2e FS01–FS17 con red y con `FSNN_MODE=local`, `class32-order-e2e` 68/68, `pr-smoke` 5/0 y `reading-menu-e2e`, todo en verde. Las CI de cada PR (con red real) salieron en verde antes de fusionar.

**Entorno de esta sesión.** Las e2e se ejecutaron con Chrome for Testing 158 y recursos locales, porque la CDN y la descarga de Chromium de Playwright están bloqueadas aquí. La prueba con red real es la CI de cada PR.

## Qué falta

Todo lo que queda depende de servidor, pagos, clientes, canales o decisiones del local:

1. **Ficha 05 (servidor) — en curso con Claude, seguimiento en `docs/FICHA-05-SERVIDOR.md`.** FS11 en `main` y aplicada en el sandbox; FS10 en PR. Desbloquea las pantallas y persistencias de FS08 y FS10–FS16, la ocupación real de franjas de FS09 y el envío de FS17. Cada contrato fija ya qué debe cumplir la API: probar el servidor contra los mismos tests.
2. **Fichas 21 y 22, 39, 41 y 45, 46, 47, 48 y 50, 52, 56.** Reservas y franjas, ritmo de cocina, pagos y recogida, canales, clientes, club y TPV, según la tabla del relevo.
3. **FS09:** conservar las líneas válidas al cambiar de sede necesita la bolsa por sede en el motor del pedido (`scopeKey`). Hoy, al confirmar el cambio, el pedido se vacía.
4. **FS18:** montar el comparador en Studio sobre el editor de la ficha 33.
5. **Decisiones del local:** política de neto (impuestos, cancelaciones y cierres nocturnos), reglas del club, proveedor de pago y de imágenes, y plazos de conservación.
6. **Pruebas físicas:** teclado virtual y permiso de ubicación en un móvil real (FS06 y FS09).
7. **Repositorio:** volver a ponerlo en **privado**.

## Problemas encontrados

- **Resuelto · #205, «reading 'next'».** Venía de `class6-product.js:159`: un doble cierre de la ficha en menos de 0,62 s. `Flip.getState()` completaba el cierre anterior. Se corrigió con una guarda aditiva y la prueba `fs06-doble-cierre-e2e`.
- **Inferido, sin confirmar:** `app-v4.js` (`closeDetail`) tiene el mismo patrón; allí el error sería «reading 'parent'». No se ha visto en CI.
- **`fs05-combo-e2e` intermitente en CI** («Execution context was destroyed»). Ahora reintenta hasta tres veces y escribe `· navegación inesperada: URL`. Si vuelve, mirar esa línea en el log. En local no se reproduce.
- **CI:** `apt` recibió un 403 de packages.microsoft.com al instalar Chromium (dos veces). Está corregido en los workflows de Food Studio (#215). Los otros 66 workflows con `--with-deps` siguen igual.
- **FS17:** `.fs-contact` chocaba con la lista de contacto de FS03. Se corrigió con `.fs-cform`.
- **Ficha 56 (sin cambiar):** `reconcile()` lista los productos sin mapear de todas las sedes del día, no solo los de la pedida.
- **`variant-order-pizza-e2e`** sigue intermitente también en main (`class4-runtime-guard.js`). No lo causa Food Studio.
- Los textos internos del diálogo del menú combinado siguen solo en español.

## Reglas que siguen en vigor

- Una rama `claude/fsNN-…` y una PR por ficha. Fusionar solo con **todas** las comprobaciones en verde.
- Nunca `--force` ni `git stash` a secas. No tocar las PR de Codex (#189–#193, #196–#199).
- No lanzar Actions a mano, no desplegar en Production, no cambiar variables ni aplicar SQL o migraciones. No usar los proyectos Supabase `rubik-preview` ni `rubik-funding-os-preview`. No mostrar credenciales. TLS siempre activa.
- Datos ficticios. Sin capturas en Git: `git checkout -- tests/screenshots output` antes de cada commit; las capturas van a `QA_DIR`, fuera del repositorio.
- Ficheros CRLF: editarlos con Python y `newline=''`.
- No ejecutar `playwright install` en el ordenador del propietario. Las pruebas temporales van en `tests/` y se borran después.
- Antes de `git worktree remove`: si `node_modules` es un junction, quitarlo primero con `cmd /c rmdir`.
- Un contrato no es una validación real: no dar por aceptado nada que solo se haya probado en memoria.
- El cierre de cada commit y de cada PR lo indica la sesión.

## Prompt de continuidad

```text
Continúa Food Studio en Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA. Lee primero
docs/FOOD-STUDIO-CONTINUIDAD.md y docs/RELEVO-ACTUAL.md (sección «Food Studio») en main,
y la guía docs/FOOD-STUDIO.md de la rama codex/auditoria-food-studio (PR #199).

FS01–FS19 están entregadas (FS19 en su PR si aún no se ha fusionado: CI en verde y merge normal).
Lo que queda depende de la ficha 05 (Codex) y de otras fichas o decisiones del local.

Orden de trabajo:
1. Si 05 ya está en main: implementar en servidor los contratos de FS08, FS10–FS16
   probándolos contra los tests existentes (tests/fs08…fs16-*.mjs), una PR por ficha.
2. Si no: FS09 bolsa por sede en el motor del pedido (scopeKey) y FS18 comparador en Studio
   sobre el editor de la ficha 33, aditivo, solo con ?tienda=ensayo.
3. Revisar los «Problemas encontrados» del documento de continuidad.

Respeta las «Reglas que siguen en vigor». Si encuentras un bloqueo, anótalo en el relevo y
continúa con la siguiente tarea. Responde en español y separa lo observado de lo inferido.
```
