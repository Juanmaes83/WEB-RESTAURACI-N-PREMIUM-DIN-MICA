# Relevo de Food Studio · AR07

**Misión.** En Clientes → Publicar en redes → Acciones, el restaurante prepara promociones, sorteos y concursos y puede seguirlos desde la publicación hasta el resultado. La hoja de ruta tiene 20 entregas. Continúa por **AR07, registrar una participación verificada sin alta comercial**. La persona podrá leer las bases sin identificarse y, si decide participar, aceptar la versión vigente y recibir un justificante.

## Punto de partida en GitHub

Repositorio [Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA). Al preparar el relevo, `main` estaba en `a133b7ba`. Las seis PR estaban abiertas en borrador, cada una basada en la anterior desde AR02. Se han ensayado localmente con las limitaciones del documento maestro. Ninguna está verificada en producción.

| Entrega | Rama | Revisión | Resultado acumulado |
|---|---|---|---|
| [AR01 · #425](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/425) | `clientes/acciones-ar01` | `c7e174c1` | Pestaña y control de disponibilidad |
| [AR02 · #426](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/426) | `clientes/acciones-ar02` | `9deb56c4` | Gestión por restaurante, versiones y SQL candidato |
| [AR03 · #427](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/427) | `clientes/acciones-ar03` | `74c62cc8` | Editor de cupones C25 |
| [AR04 · #428](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/428) | `clientes/acciones-ar04` | `f6722c2b` | Aplicación del cupón al pedido |
| [AR05 · #429](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/429) | `clientes/acciones-ar05` | `5bcb79f8` | Publicaciones manuales y calendario |
| [AR06 · #430](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/430) | `clientes/acciones-ar06` | [6641d42e](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/6641d42e73878dbec1cc085ca9edd819f1d9c01b) | Ficha pública, bases, aperturas agregadas por origen y QR dinámico opcional |

Comprueba el estado actual de [las comprobaciones de AR06](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/430/checks) y busca una rama o PR de AR07 antes de crearla. Si ya existe, continúa allí. Si AR06 se ha integrado, usa la rama que contiene la integración comprobada. Si el estado sigue igual, parte de AR06. La rama de documentación contiene el plan y el relevo. El código acumulado está en AR06.

## Lectura y preparación

1. Lee el [documento maestro](ACCIONES-REDES.md). Empieza por el recorrido del producto, luego revisa §8 (REA y SCULPT, referencias A03, R07 y R09), §9 (datos y HTTP), §10 (AR02, AR06, AR07 y límites de AR08) y §11 (entorno, pruebas y entrega). La investigación original está resumida allí. No necesitas la conversación anterior.
2. En la revisión de código lee [DOCUMENTO-UNICO](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/docs/DOCUMENTO-UNICO.md), [PROMPT-MAESTRO-28-12](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/docs/PROMPT-MAESTRO-28-12.md) y [PUBLICAR-EN-REDES](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/docs/PUBLICAR-EN-REDES.md). Respeta las instrucciones vigentes del repositorio. Analiza entradas, transformaciones, salidas y fallos de las referencias. Registra licencias e implementa código propio.
3. Comprueba que la nueva cuenta puede leer el repositorio, subir ramas, actualizar la documentación y abrir PR. Si falta acceso, indica la operación bloqueada y el permiso necesario. Nunca pidas tokens por chat.

Desde un clon limpio con `origin` apuntando al repositorio, si siguen abiertas las mismas PR y AR07 aún no existe, usa estos comandos.

```bash
git status --short --branch
git fetch origin refs/heads/clientes/acciones-ar06:refs/remotes/origin/clientes/acciones-ar06 refs/heads/docs/acciones-redes-auditoria:refs/remotes/origin/docs/acciones-redes-auditoria
git rev-parse origin/clientes/acciones-ar06
git show origin/docs/acciones-redes-auditoria:docs/ACCIONES-REDES.md
git switch -c clientes/acciones-ar07 --no-track origin/clientes/acciones-ar06
```

Si ha cambiado la revisión, compara el avance antes de editar. Conserva cualquier trabajo previo.

## Trabajo de AR07

- **Ficha.** Mantén pública la lectura de [accion.html](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/accion.html) y [accion.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/accion.mjs) mediante `/api/quotes` y `acciones-ficha`. Una apertura nunca inscribe. Conserva el origen filtrado por [commerce/acciones-ficha.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/commerce/acciones-ficha.mjs), solo `source` y `content`. Evita guardar la URL completa o datos de sesión.
- **Identificación.** Reutiliza [customer-account.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/customer-account.mjs) y el criterio de [server/customers.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/server/customers.mjs). En ensayo simula la identificación mediante `userResolver`. Comprueba en servidor el correo verificado y deriva la identidad del ID del usuario autenticado. No llames al alta de cliente o club. Para una integración futura, prevé la vuelta a la ficha y la limpieza del fragmento de autenticación.
- **Primer test.** Con la acción abierta en ensayo, exige 401 al intentar participar sin sesión. En [server/commerce-http.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/server/commerce-http.mjs) la ruta de pedidos todavía rechaza las acciones desconocidas con 422. Añade el caso específico antes de ese rechazo. Revisa [server/acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/server/acciones.mjs), [commerce/acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/commerce/acciones.mjs) y [server/encendido.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/server/encendido.mjs). Mantén el ensayo apagado por defecto y limitado al restaurante habilitado.
- **Contrato.** Envía por `POST /api/orders` los campos `action: "acciones-participar"`, `restaurantId`, `slug`, `version`, `aceptaBases`, `respuesta`, `origen` y `clave`. Exige aceptación explícita con valor booleano verdadero. Devuelve únicamente el recibo previsto en §9.
- **Transacción.** Amplía [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/supabase/candidates/acciones.sql) con `accion_entradas` y acceso exclusivo del servidor. Comprueba sede, acción, estado, versión, respuesta y hora en base de datos dentro de la misma transacción. Incluye el inicio y excluye el cierre. Guarda la versión aceptada y su fecha. Garantiza una entrada válida por identidad y acción en el modo simple, incluso con peticiones simultáneas. Revisa también cancelación y archivo con entradas pendientes.
- **Interfaz.** Presenta bases, aceptación sin premarcar, errores corregibles y recibo en ES/EN. Conserva el acceso por teclado, foco visible, controles de 44 px y movimiento reducido. No cambies `marketing-email` ni `marketing-whatsapp`. Deja la gestión de entradas para AR08, el sorteo para AR09 y el jurado para AR11.

## Cuándo darla por terminada

| Ensayo | Resultado exigido |
|---|---|
| Sin sesión o con correo sin verificar | 401 o 403 respectivamente, sin entrada |
| Versión antigua o falta de aceptación | 409 o 422 respectivamente. Un intento corregido puede entrar |
| Primera solicitud válida | 201 con `entradaId`, `estado` y `fecha` |
| Reintento idéntico con la misma clave | 200 con el mismo recibo y una sola fila válida |
| Otra clave para la misma identidad y acción | 409. En carrera solo se admite una entrada |
| Acción retirada, fuera de plazo o sede equivocada | Sin inscripción ni exposición de información ajena |
| Solo consultar, participar o repetir | Sin altas comerciales, envíos ni cambios de consentimiento comercial |

Usa [tests/support/acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/tests/support/acciones.mjs) con dos restaurantes ficticios y PGlite. Sigue §11 para reproducir el entorno. Añade pruebas de API, SQL, concurrencia e interfaz. Revisa las regresiones de `tests/acciones-{pg,concurrencia,ficha,ficha-ui,qr,e2e}.mjs`. Comprueba móvil a 320 y 390 px, escritorio, Chromium y WebKit. Documenta cualquier bloqueo real, incluido el de descarga de WebKit si persiste.

**Límites del ensayo.** Usa únicamente datos ficticios, sesión simulada y SQL candidato en memoria. No apliques migraciones compartidas, actives producción, hagas cobros, envíes correos reales, publiques en redes ni fusiones las PR.

**Entrega en GitHub.** Sube la rama de AR07 y abre una PR en borrador contra la base efectiva, actualmente `clientes/acciones-ar06`. Documenta en la PR el alcance, rutas, referencias, pruebas y resultados, capturas sin datos personales, límites y apagado. Actualiza el maestro en `docs/acciones-redes-auditoria` con los commits, enlaces, estado real y el relevo a AR08. Sube también esa revisión. Verifica los dos SHA remotos, revisa la CI y entrega los enlaces. Evita forzar cambios o dejar trabajo únicamente local.
