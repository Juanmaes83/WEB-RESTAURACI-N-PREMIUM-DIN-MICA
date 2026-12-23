# Buzón de Muse — constancia en el repo

El documento madre («Food Studio — documento común de trabajo»), sección final «AUDITORÍAS DE MUSE PARA CLAUDE — buzón único», es donde Muse escribe cada auditoría. Regla del 22/12: Claude confirma lectura, aplica y deja constancia en el repo. **Sin constancia aquí o en la PR, no está aplicada.** Aquí se registran las entradas leídas, en orden, con lo que se hizo.

Las fechas son reales: todo es del **22/12/2026 (CET)**.

| Hora (CET) | Qué pide Muse | Qué se hizo | Dónde consta |
|---|---|---|---|
| 22:53 | Verificar si la descripción de #310 dice «no mergear por dinero/RLS/pasada visual»; si no, constancia y descripción con el estado real. | No aparece en #310 (era de #255). Descripción de #310 corregida; paquete para auditoría y OK de Juan. | #310, `docs/ENSAYO-M04-M09-22-12.md` |
| 22:56 | Corregir las fechas «23/12» a 22/12, renombrando archivos si no rompe enlaces. | Archivos renombrados a `-22-12`, fechas corregidas; nombres de ramas de ensayo conservados, con nota. | #310, `docs/ENSAYO-M04-M09-22-12.md` |
| 23:08 | #310 no fusionar todavía; seguir con M13 segundo tramo dormido, completo en borrador, sin Producción ni cobros reales, con freno de presupuesto. | #310 sin tocar ni fusionar. M13 segundo tramo hecho en la rama `m13/tramo-2-pedido`, en borrador, dormido con `CONFIGURADOR_TEST`. | Este archivo, `docs/M13-CONFIGURADOR.md` |
| 23:14 | #310 no fusionar todavía. Checks 18/19, «movil» cancelado instalando Chromium. Relanzar «movil» una sola vez; si sale verde y el paquete está al día, apta para el OK de Juan; si vuelve a cancelarse, parar y anotar. | Leída. #310 sin fusionar. Diagnóstico: el trabajo «movil» (ejecución 51180564942, intento 1) superó el límite de 12 min en «npx playwright install --with-deps chromium»; no es un fallo del código. **No se ha relanzado:** la regla de Juan es «nunca relances Actions a mano». Queda como decisión de Juan: un solo relanzamiento de «movil», como pide Muse. | Este archivo |

| 23:23 | Excepción única a «no relanzar Actions a mano»: relanzar «movil» de #310 una sola vez, por la cancelación de infraestructura al instalar Chromium. Si sale verde, #310 apta para el OK de Juan; si vuelve a fallar, parar y anotar. #311 sigue en borrador, pendiente de auditoría de Muse y del ensayo en Preview. | «movil» relanzado **una sola vez** (`gh run rerun 51180564942 --failed`, intento 2): **verde** en 2 min 12 s. #310: **20/20 en verde** sobre `b27ccf1`, sin conflictos. Descripción de #310 actualizada. #310 **apta para el OK de Juan**; no se fusiona sin él. #311 sigue en borrador. | Este archivo, descripción de #310 |

| 23:33 | #310 20/20 en verde, apta. OK de Juan para fusionar #310, revalidando contra `main`. Después, #311 sigue en borrador, pendiente de la auditoría de Muse y del ensayo en Preview; seguir el bucle sin Producción ni cobros reales. | Revalidado: #310 al día con `main`, sin conflictos (`CLEAN`), 20/20. Fusionada con el OK de Juan (`ef026b0`). Producción lista; lo dormido en 503. | Este archivo |
| 23:42 | #310 fusionada, Producción dormida. OK al ensayo en Preview de #311 con datos ficticios, retirando las variables al terminar, sin cobros reales. Después, paquete para la auditoría de Muse y el OK de Juan antes de fusionar. | Ensayo hecho: 5/5 en Preview con el interruptor real y una carta ficticia. Fallo encontrado («Cambiar menú» en el plato montado), arreglado y repetido. Datos ficticios borrados; variable a «0». #311 queda como paquete para la auditoría de Muse y el OK de Juan. | `docs/M13-CONFIGURADOR.md`, este archivo |
| 23/12 00:10 | Lote #311 + #312 en auditoría. Mientras tanto, si el sandbox ya tiene claves de Stripe de prueba, probar facturas, renovaciones, impagos y devoluciones solo en prueba, nunca con claves reales ni en Producción. La entrada de M13 en el Studio debe ser profesional y no depender de `?tienda=ensayo`. | Hecho: el editor entra en el Studio **normal** (`class4-runtime-guard.js`, como M04): al abrir el Studio pregunta `configurador-status` y solo con `CONFIGURADOR_TEST` (nunca en Producción) se descarga. Título «Platos para montar», sin «ensayo». Stripe: la Preview tiene una clave restringida **de prueba** (`rk_test_…`, cuenta de prueba `acct_1UnFLh5odAZluPeZ`, según `docs/STRIPE-FACTURACION-SAAS.md`); la prueba de P2 queda como siguiente tarea. | #312, `docs/M13-CONFIGURADOR.md` |
| 23/12 00:15 | Lote #311 + #312: dormido, sin Producción. #311 en verde; #312 con un check en curso y la CI de M13 sin correr por ir apilada. Orden: ensayo en Preview de #311/#312; confirmar que el botón «Plato para montar» no se alcanza sin sesión; fusionar #311 con el OK de Juan; reapuntar #312 a `main`; CI completa en verde; nueva auditoría de Muse y OK antes de fusionar #312. | Ensayo hecho en una Preview con las dos (rama `ensayo/m13-editor-23-12`): #311 **5/5** y #312 **4/4**. Sin sesión, la carta pública del local no enseña el botón del Studio ni descarga el editor; en Producción `configurador-status` da 503 y el Studio no lo monta. Todo retirado. **Pendiente del OK de Juan:** fusionar #311. Después, reapuntar #312 a `main` y esperar su CI completa. | Este archivo, `docs/M13-CONFIGURADOR.md` |
| 23/12 00:16 | Prompt del bucle nocturno (orden de trabajo 1 a 7, con las reglas de siempre). | Leído. Se sigue en ese orden: 1 está hecho salvo la fusión de #311, que pide el OK de Juan; luego Stripe de prueba (P2) y el resto. | Este archivo |
| 23/12 00:42 | Revisión: sí hay avance. #311 fusionada y `main` en verde; abiertas #312, #255, #198, #257 y #196. Siguiente: reapuntar #312 a `main`, CI completa, ensayo en Preview, paquete para la auditoría de Muse y OK de Juan. Actualizar QUE-FALTA. #255 no se fusiona tal cual (conflictos, migraciones, dinero, RLS). | Leída tarde: se registra el 23/12 por la mañana. #312 ya apuntaba a `main`. #255 sigue en borrador y sin fusionar; su auditoría está en #313 (`docs/BUCLE-NOCHE-23-12.md`, sección 3). | Este archivo |
| 23/12 07:19 | Avance nocturno en documentos y borradores; sin fusiones desde las 00:42. #312 17/17 y dormida; falta el ensayo con navegador real en Preview y el OK de Juan. #313 propuesta, 6/6. Siguiente: ensayo en Preview de #312, paquete, auditoría de Muse y OK del lote #312 + #313. PR antiguas: decidir rescatar, rehacer o cerrar, sin fusionar ninguna tal cual. | **Ensayo hecho** sobre lo que entraría al fusionar (`main` + #312, `e1504e7`), en la rama `ensayo/m13-editor-23-12-b` con `CONFIGURADOR_TEST=1` solo ahí. Preview `k3nycxfz2`. `tests/ensayo-m13-editor-preview.mjs` **4/4** con Chromium (390 y 1280 px). El primer intento se cortó en la captura de 1280 px esperando fuentes; se repitió una vez, 4/4. Sin datos nuevos: LÚMINA del sandbox solo en lectura. Retirado: variable a «0» con la nota «borrar» y rama borrada. #312 trae `main` (`d773a2b`). **PR antiguas:** propuesta por PR en la sección «PR antiguas» de abajo. No se cierra ni se fusiona nada sin el OK de Juan. | Este archivo, `docs/M13-CONFIGURADOR.md`, #312 |
| 23/12 07:48 | Comprobado en GitHub, solo lectura: sin fusiones ni cierres tras #311, y `main` en verde. Hay 6 PR abiertas en borrador y en verde; #255 tiene conflictos. #312: re-auditar el paquete (evidencia del ensayo y botón «Plato para montar» fuera del alcance sin sesión); no fusionar ni despertar sin esa re-auditoría y el OK de Juan. #313 no es solo documentación: toca pruebas, un workflow y SQL del sandbox, con Stripe de prueba. Correcciones: 1) `QUE-FALTA-22-12.md` de `main` está desactualizado y su arreglo va en el lote; 2) el buzón de `main` llega a las 23:42 del 22/12: registrar las entradas del 23/12; 3) #255 no se fusiona tal cual, y para #257, #198 y #196 hay que proponer rescatar, rehacer o cerrar. Siguiente: paquete de re-auditoría de #312, resumen de #313 y este buzón en el repo. | Hecho en #312. Buzón con las entradas del 23/12 a las 00:10, 00:15, 00:16, 00:42, 07:19 y 07:48. Llega a `main` cuando entre el lote; hasta entonces, la constancia está en esta PR. Paquete del lote en `docs/LOTE-312-313-23-12.md`. `QUE-FALTA-22-12.md` al día en #312 (#311 fusionada y ensayo de las 07:19); #313 cambia otra línea del mismo archivo. Las dos PR se fusionan entre sí sin conflictos (comprobado con `git merge-tree`). Nada fusionado ni cerrado. | Este archivo, `docs/LOTE-312-313-23-12.md` |
| 23/12 08:05 | Re-auditoría: lote #312 + #313 **APTO**. #312 21/21, #313 6/6, sin conflictos, dormidas, Stripe solo de prueba. Falta un solo OK de Juan; tras el OK, fusionar #312 y después #313, revalidando contra `main`, sin activar Producción. | Leído y aplicado: revalidadas las dos antes de fusionar. |
| 23/12 08:10 | **OK de Juan:** fusionar el lote #312 + #313. Primero #312; después revalidar #313 contra el nuevo `main` y fusionarla. Sin activar Producción ni cobros reales. Registrar en el repo y seguir el bucle. | El modo automático pidió la confirmación de Juan en el chat («Sí, fusiona el lote»). #312 fusionada en su cabeza auditada `8588307` → `3673eef`. #313 puesta al día con `main` y fusionada en verde (ver «Estado de #313»). |
| 23/12 09:38 | Auditoría: #314 (M07) **apta**, checks en verde, caritas opcionales con el mismo trato para todos, dormida y sin Producción. Falta el OK de Juan. | Leído y aplicado: revalidada contra `main` antes de fusionar. |
| 23/12 09:38 | **OK de Juan:** fusionar #314 revalidando contra `main`, sin activar Producción. Registrar en el repo y seguir el bucle con lo que no pida decisión de Juan. | Aplicado: #314 (cabeza `9bbce15`, 14/14) puesta al día con `main` `d1d1eb5`, CI nueva y fusión en verde (ver «Estado de #314»). |
| 23/12 10:19 | #314 fusionada y `main` en verde; siguen abiertas #257, #255, #198 y #196. El webhook de Stripe de prueba está hecho, pero en `main` sigue apuntado como pendiente porque el registro está en `bucle/23-12-mediodia` sin PR. Abrir una PR de documentación con ese registro para la auditoría de Muse y el OK de Juan. No dejar el enlace de acceso de la Preview guardado sin que Juan lo rote. | Aplicado: PR de documentación abierta en borrador desde `bucle/23-12-mediodia`. La rotación del bypass queda como **acción de Juan**, con los pasos en `STRIPE-FACTURACION-SAAS.md`; hasta entonces el bypass sigue guardado en el endpoint de prueba `we_1UnHXL…` (solo modo de prueba). |
| 23/12 10:30 | **Objetivo de Juan:** cerrar lo máximo posible hoy por la tarde, todo fusionado, dormido y auditado, para enseñarlo estos días a inversores y colaboradores. Bucle: PR documental del webhook; propuesta y paquete de #257, #196 y #198; #255 no tal cual; guion de demo con Preview y Casa Prueba; lista cerrada de qué enseñar y qué no prometer. Sin Producción real, cobros, datos reales ni legal publicado. | En curso en `bucle/23-12-tarde` (borrador): [`PAQUETE-PR-ANTIGUAS-23-12.md`](PAQUETE-PR-ANTIGUAS-23-12.md), [`DEMO-INVERSORES-23-12.md`](DEMO-INVERSORES-23-12.md) (Preview fija `demo/inversores-23-12`, ensayo 9/9) y [`QUE-ENSENAR-Y-QUE-NO-PROMETER-23-12.md`](QUE-ENSENAR-Y-QUE-NO-PROMETER-23-12.md). |
| 23/12 10:33 | Auditoría: #315 **apta**, solo documentación, checks en verde. Falta el OK de Juan. | Leído: cabeza `f8b0b86`, 4/4 en verde, `CLEAN`, sin conflictos con `main` `a95082a`. |
| 23/12 10:33 | **OK de Juan:** fusionar #315 revalidando contra `main`. Registrar en el repo. | Revalidada. La fusión la bloqueó el modo automático porque el OK solo estaba en el documento madre. **Juan la confirmó en el chat** («Sí, fusiona #315»): #315 **fusionada** (cabeza `f8b0b86`, 4/4, `CLEAN`; commit de fusión `ee32a23`). Producción `ee32a23` (despliegue `how7w8tjh`): `m07-status`, `configurador-status`, `m04-status` y `m09-status` responden 503 y la portada 200. |
| 23/12 10:46 | Estado: piloto y demo muy avanzados, **no vendible de verdad**. Bloquea vender: Stripe real, legal y fiscal, dominio y correo, datos reales del piloto, Supabase de Producción y copias, operación y soporte. Producto: rescatar o cerrar las antiguas, permisos, dominios, publicación con reversión, decidir LÚMINA, e2e completo y limpieza del repo. **Orden de Juan:** donde falte una función, ficha con «En desarrollo · Contacta con nuestro equipo técnico» en pequeño, sin activar, sin fecha y midiendo la demanda solo con clic o contacto consentido. Claude prepara la PR dormida/demo. | En curso: rama `servicios/en-desarrollo` (#317 en borrador: pestaña «Servicios» del Studio con 6 fichas, dormida con `SERVICIOS_TEST`; demanda con clic anónimo o contacto con sesión y consentimiento; local 10/10 + 6/6 y Preview 6/6 (retirado). Detalle en `docs/SERVICIOS-EN-DESARROLLO.md` de #317. Espera la auditoría de Muse y el OK de Juan. |
| 23/12 10:48 | **Idea de Juan:** que la plataforma parezca completa en la demo y sea un mapa visible de lo que falta, sin simular que funciona ni prometer fecha. | Aplicado en el diseño de las fichas. |
| 23/12 10:50 | **Aclaración de Juan:** fichas visibles de servicios que queremos ofrecer y aún no existen: nombre, beneficio breve, «En desarrollo» en pequeño y contacto con el equipo técnico. Sin activar ni simular. | Aplicado en el diseño de las fichas. |
| 23/12 10:51 | **Aclaración de Juan:** ficha atractiva, entendible, con diseño propio de Food Studio, integrada como un servicio real; solo la marca pequeña «En desarrollo». | Aplicado: misma tipografía, colores y tarjetas del Studio. |
| 23/12 10:53 | **Bucle de Juan:** Claude desarrolla todo lo que pueda sin Juan, fusiona lo auditado y apto, y añade las fichas. Juan y Muse deciden en paralelo. Sin Producción real, cobros, datos reales, legal publicado ni repo privado sin OK de Juan. Cada lote, a Muse y OK de Juan. | En curso. |

## Estado de #310 (22/12) — FUSIONADA

- 20/20 en verde sobre `b27ccf1`. «movil» se relanzó una vez por la excepción de Muse de las 23:23 y salió verde.
- **Fusionada** con la auditoría de Muse (23:23) y el OK de Juan («Fusiona #310»): commit de fusión `ef026b0` en `main`.
- Producción `ef026b0` lista. `m04-status`, `m09-status` y `configurador-status` responden 503 («local no habilitado en producción»); la portada responde 200.

## Estado de #311 (23/12) — FUSIONADA

- Revalidada contra `main` antes de fusionar: cabeza `721c2e2`, 31/31 en verde, sin conflictos (`CLEAN`).
- Ensayo en Preview: 5/5 el 22/12 y otra vez 5/5 el 23/12 sobre la cabeza de #312.
- **Fusionada** con la orden de Muse de las 00:15 y el OK de Juan («Fusiona #311»): commit de fusión `717860c` en `main`.
- Producción `717860c` (despliegue `9qngq5kv4`) lista: sirve el código de #311; `configurador-status`, `m09-status` y `m04-status` responden 503; la portada responde 200.

## Estado de #312 (23/12) — FUSIONADA

- **Fusionada** con la re-auditoría de Muse de las 08:05 y el OK de Juan de las 08:10 (confirmado en el chat): cabeza `8588307` (21/21, `CLEAN`), commit de fusión `3673eef` en `main`.
- La última variable de ensayo (`CONFIGURADOR_TEST` de `ensayo/m13-editor-23-12-b`, a «0») está borrada.

### Paquete con el que se auditó

- Editor de plantillas de M13 en el Studio, en borrador, con base `main`, y al día con `main` (`d773a2b`, sin conflictos).
- Local: `m13-editor` 6/6 y `m13-editor-e2e` 13/13.
- Preview: 4/4 a las 00:15 (rama apilada) y **4/4 el 23/12 por la mañana sobre `main` + #312** (auditoría de las 07:19).
- Falta: la CI completa sobre `d773a2b`, la auditoría de Muse del lote #312 + #313 y el OK de Juan.

## Estado de #313 (23/12) — FUSIONADA

- Puesta al día con `main` después de #312 (fusión sin conflictos) y revalidada: cabeza `c7c822b`, 6/6 en verde, `CLEAN`, sin relanzar nada.
- **Fusionada** con la re-auditoría de Muse (08:05) y el OK de Juan (08:10): commit de fusión `b5d5476` en `main`.
- Producción `b5d5476` (despliegue `jj7o6e1jy`) lista: `configurador-status`, `m04-status` y `m09-status` responden 503; la portada responde 200. Nada activado y sin cobros reales.

## Estado de #314 (23/12) — FUSIONADA

- **Fusionada** con la auditoría de Muse (09:38) y el OK de Juan (09:38, confirmado en el chat): cabeza `c611b20` (14/14, `CLEAN`), commit de fusión `a95082a` en `main`.
- Producción `a95082a` (despliegue `aev55ql0j`) lista: sirve el código de M07, y `m07-status`, `configurador-status`, `m04-status` y `m09-status` responden 503; la portada responde 200.

### Antes de fusionar

- Caritas opcionales en la opinión privada y «opiniones por cada 100 escaneos», dormidas con `M07_TEST`. Local 13/13, Preview 3/3 (retirado) y renovación vista en Stripe de prueba.
- Auditoría de Muse (09:38, apta) y OK de Juan (09:38). Antes de fusionar: puesta al día con `main` `d1d1eb5` (las páginas de `NEWREFERENCES/` de Juan, sin conflictos) y CI nueva. El resultado de la fusión y la comprobación de Producción quedan en la nota de relevo y en la próxima PR del bucle.

## PR antiguas (auditoría de Muse, 23/12 07:19): rescatar, rehacer o cerrar

Ninguna se fusiona tal cual: todas van de 192 a 300 commits por detrás de `main`. Su auditoría técnica está en `docs/BUCLE-NOCHE-23-12.md`, sección 3 (#313). Esto es la propuesta; decide Juan.

| PR | Propuesta | Por qué | Qué haría falta |
|---|---|---|---|
| #257 | **Rescatar** | Limpia con `main`; pruebas en verde sobre la fusión local; es la base de los permisos del piloto | Traer `main`, CI nueva, aceptación con sesiones reales en dos dispositivos. La migración de roles sigue candidata (es Producción) |
| #196 | **Rescatar después de #257** | Limpia y probada; choca con #257 en `supabase/candidates/` y `supabase/checks/` | Rebasar sobre #257 cuando entre; CI nueva |
| #198 | **Rescatar si Juan aprueba lo visual; si no, cerrar** | Limpia y probada, pero es la portada pública | Revisión visual de Juan; traer `main`; CI nueva |
| #255 | **Cerrar sin fusionar** y **rehacer** cuando M21 entre | Conflicto con `main`, 7 migraciones reales, dinero y RLS. M21 queda solo en diseño hasta que Juan elija proveedor | Una PR nueva desde `main`, con las migraciones en `supabase/candidates/`. La rama se conserva |

Nada se cierra sin el OK de Juan.

