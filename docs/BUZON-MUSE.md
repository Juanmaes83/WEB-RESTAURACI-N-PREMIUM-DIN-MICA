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
| 23/12 10:53 | **Bucle de Juan:** Claude desarrolla todo lo que pueda sin Juan, fusiona lo auditado y apto, y añade las fichas. Juan y Muse deciden en paralelo. Sin Producción real, cobros, datos reales, legal publicado ni repo privado sin OK de Juan. Cada lote, a Muse y OK de Juan. | #317 hecha (abajo); #316 y #257, en las filas siguientes. |
| 23/12 10:56 | **Auditoría de #316:** apta con condiciones: demo honesta en Preview, no producto en Producción; corregir la descripción; enlace de acceso del mismo día; no enseñar el Checkout de Stripe sin ensayar; registro y capturas del ensayo. | Aplicado en `DEMO-INVERSORES-23-12.md` (aviso de demo honesta, enlace del mismo día, tabla del registro con las 7 capturas, Checkout «no se enseña») y en `QUE-ENSENAR-…` (el Checkout pasa a «se cuenta»). Descripción de #316 rehecha. | `docs/DEMO-INVERSORES-23-12.md`, `docs/QUE-ENSENAR-Y-QUE-NO-PROMETER-23-12.md`, #316 |
| 23/12 10:57 | **OK de Juan:** fusionar #316 tras corregir la descripción y revalidar. | Corregida y revalidada (4/4). **FUSIONADA** el 23/12 con la confirmación de Juan en el chat («Sí, fusiona ambas»): `5e8bcfb`. | #316 |
| 23/12 11:15 | **Decisiones de Juan:** repositorio privado como objetivo, pero sigue público para no pagar GitHub; sí poner #257 al día y su CI una vez; el precio provisional aprobado vale como precio por ahora; el resto, más adelante, salvo el soporte. | **#257:** `main` (`ee32a23`) fusionado en su rama (`8aabc5e`), sin forzar; en local pasan permisos, roles en Postgres, FS06, FS09, Class 32 68/68, M07, Studio, nube y M13; un solo push para su CI. **CI de #257 (23/12):** 30 de 31 en verde; el check `hoja` (C10 y C11) se canceló al pasar de 10 minutos instalando Chromium, un fallo de infraestructura como el de #282. No se relanza: en local, sobre su head `8aabc5e`, `c10-c11-hoja-visita` da 13/13. #257 sigue en borrador; fusionarla pide auditoría de Muse y OK de Juan. **Precio:** 29/49/79 €/mes sin comisiones ni alta, anotado como precio actual (faltan IVA, permanencia y módulos por plan). **Repo:** no se comparte su enlace con terceros. | `docs/QUE-ENSENAR-…`, `docs/PLAN-UNIFICADO.md`, #257 |
| 23/12 11:16 | **Soporte aprobado por Juan:** correo en días laborables, WhatsApp en horario comercial y urgencias en el plan alto. | Anotado como plan de soporte; el correo y el WhatsApp de soporte aún no existen (faltan dominio y número). | `docs/QUE-ENSENAR-…`, `docs/PLAN-UNIFICADO.md` |
| 23/12 12:15 | **Auditoría de #317:** apta, borrador dormido; 28/29 en verde, faltaba `catalogo`; no fusionar hasta 29/29 y OK de Juan. Diseño propio y «En desarrollo», correctos. | Ya está en **29/29**. Revalidada en local sobre su head `e6a2757` (que contiene `main` `ee32a23`): servicios 10/10, demanda 6/6, editor M13 13/13, presupuesto 10/10. | #317 |
| 23/12 12:16 | **OK de Juan:** fusionar #317 cuando esté 29/29, revalidando contra `main` y dormida; seguir con #257 al día. | 29/29 y revalidada. **FUSIONADA** el 23/12 con la confirmación de Juan en el chat («Sí, fusiona ambas»): `384768c`. Producción (`9rf0pb019`, `main` `5e8bcfb`) dormida: `servicios-status`, `servicio-interes`, M04, M07, M09 y configurador responden 503 sin guardar nada; portada 200. | #317 |
| 23/12 tarde (chat) | **Orden de Juan en el chat:** en la Preview de la demo, todo encendido y visible por defecto, para ver errores y mejoras. | Hecho: la rama `demo/inversores-23-12` trae `main` `5e8bcfb`; 14 interruptores solo en ella; 9 candidatas en el sandbox; `ATTENTION_SYNC_TEST` apagado (entrada entre sistemas, sin ficha). Demo 9/9, servicios 6/6, Producción 503 en las 11 acciones de estado. | `docs/DEMO-INVERSORES-23-12.md`, #318 |
| 23/12 13:02 | **Auditoría:** #316 y #317 fusionadas; #318 apta, solo docs y con checks verdes; corregir la frase de las ramas borradas antes de fusionar. | Corregida en `docs/SERVICIOS-EN-DESARROLLO.md`: lo único que se borró fue la rama de ensayo `ensayo/servicios-23-12`; `servicios/en-desarrollo` se fusionó y `demo/inversores-23-12` se conserva. También la línea de estado (la tabla está ahora en el sandbox para la demo) y la descripción de #318. | `docs/SERVICIOS-EN-DESARROLLO.md`, #318 |
| 23/12 13:34 | **OK de Juan:** fusionar #318 tras corregir la frase de las ramas y revalidar; seguir con #257 y las siguientes desbloqueadas. | Corregida, revalidada y **fusionada** el 23/12 con la confirmación de Juan en el chat (`f49d043`). | #318 |
| 23/12 14:05 | **Auditoría de #257:** no apta para fusionar hoy. Faltan `main` actual, C10/C11 en verde, un interruptor para el panel «Equipo» y el carrito/ficha o la migración ensayada. Claude la prepara dormida, sin Producción, y vuelve a auditoría. | Registrado el 24/12 a partir de los commits de #257: `63ac38a` trae `main` `f49d043`; `7adacd2` deja el panel «Equipo y permisos» dormido con `EQUIPO_TEST` (nunca en Producción) y cachea Chromium en C10/C11. | #257 |
| 23/12 14:15 | **Prioridad de Juan:** cerrar #257 esta tarde. Una CI agrupada, sin bucle, dormida, y auditoría de Muse antes del OK. | Registrado el 24/12. | #257 |
| 23/12 17:03 | **Re-auditoría de #257:** 33/34, panel dormido, ensayo correcto. Excepción única: relanzar `hornada` una vez; si sale verde, apta para el OK de Juan; si sale roja, parar y anotar. | Registrado el 24/12. Lo que siguió consta en las filas de las 17:35 y las 19:07. | #257 |
| 23/12 tarde | **Fecha límite de Juan:** URL de demo lista para pruebas con inversores y colaboradores. Claude deja un enlace directo a la Preview fija y el guion; Producción dormida. Juan sale esa tarde con la URL; Claude sigue sin necesitarle (#257 `hornada`, PR antiguas, lista cerrada). | Guion y Preview fija en [`DEMO-INVERSORES-23-12.md`](DEMO-INVERSORES-23-12.md). El enlace del 23/12 se dio en el chat y no se guardó en el repo; Vercel lo da como válido hasta el 24/12 a las 10:46 UTC. | `docs/DEMO-INVERSORES-23-12.md` |
| 23/12 17:35 | **Revisión:** el arreglo de `hornada` es correcto en local; falta esperar el plato en la bolsa. Autorizada una subida y 3 checks pequeños una vez; si salen en verde, #257 apta para el OK de Juan. | Registrado el 24/12. Subido como `0254425` («el "Preview real" del Studio ya no pisa la bolsa del pedido»). En ese commit, 21 de 35 ejecuciones quedaron **canceladas** (la anotación de GitHub dice que las canceló la cuenta del repositorio), no rojas por el código. Causa y evidencia: [`HORNADA-23-12.md`](HORNADA-23-12.md). | #257 |
| 23/12 17:36 | **Juan sale en coche:** Claude da el enlace directo de la demo, arregla lo que falta y sigue en paralelo sin él. Muse audita. | Registrado el 24/12. | — |
| 23/12 19:07 | **Auditoría de #257:** el arreglo de `hornada` es apto, pero 21 workflows cancelados no cuentan como verdes. No fusionar aún; relanzar solo los cancelados, sin commit nuevo, si el presupuesto lo permite, o dejar constancia. | El 23/12 no se relanzaron. Constancia, el 24/12, en esta fila. | #257 |
| 24/12 11:11 | **Auditoría:** sin cambios; abiertas #257, #255, #198 y #196; `main` en verde y dormida. #257 en 14/35 por los 21 cancelados. Claude relanza solo FS07 y FS10–FS11, sin commit nuevo; deja nota de relevo y da a Juan un enlace demo nuevo, sin guardarlo en el repo. Sin Producción. | Relanzadas con `gh run rerun`, sobre el mismo commit `0254425` (intento 2): «Food Studio · FS07» (check `bolsa`) **en verde** y «Servidor · presupuesto y pedidos FS10–FS11» (check `pedidos`) **en verde**. Con eso #257 pasa a 16/35. Los workflows sueltos FS10 y FS11 no se lanzan en #257 (no toca sus rutas); el que reúne FS10–FS11 es `servidor-pedidos.yml`. Los otros 19 cancelados siguen sin relanzar. Enlace demo nuevo de la Preview fija `demo/inversores-23-12` (despliegue `b8vibcitl`), dado a Juan en el chat y **no guardado en el repo**. Producción sin tocar. | #257, `docs/PLAN-UNIFICADO.md` |
| 24/12 11:59 | **Auditoría:** #319 apta, 4/4, solo documentación. #257 en 16/35 con 19 cancelados: no fusionar aún. Falta el OK de Juan para #319. | Leído y aplicado: #319 comprobada antes de fusionar (cabeza `47ba905`, 4/4, `CLEAN`, contiene `main` `f49d043`). #257 sin tocar. | #319 |
| 24/12 12:32 | **Regla de Juan:** solo se fusiona cuando todo está correcto y en verde. **OK de Juan** (también en el chat): fusionar #319, que está 4/4 en verde; #257 no se fusiona hasta 35/35. | #319 **FUSIONADA** en su cabeza auditada `47ba905` → `56a4760`. CI de `main` en verde (Class 04 smoke). Producción `eth88jp9n` (`main` `56a4760`) lista; humo de Casa Prueba M01 correcto: carta con 3 platos, herramientas sin sesión 401, `/private` no se sirve, visita, reservas de ensayo, espera y QR apagados, mesa y salto del QR 404. #257 sigue en 16/35 (19 cancelados), en borrador y sin fusionar. | #319, `docs/PLAN-UNIFICADO.md` |
| 24/12 12:42 | **OK de Juan:** relanzar en GitHub los 19 cancelados de #257 sobre el mismo commit, sin commit nuevo. Fusionar solo con 35/35 y el OK de Juan. #319, fusionar con 4/4. | #319 ya estaba fusionada (`56a4760`). Relanzadas con `gh run rerun` las 19 ejecuciones canceladas de #257 sobre su cabeza `0254425` (intento 2), sin commit: **las 19 en verde**. #257 queda en **35/35** y `CLEAN`, todavía en borrador. **No fusionada:** falta el OK de Juan. | #257 |
| 24/12 12:56 | **Auditoría:** #257 apta (35/35) y #320 apta (4/4). Actualizar la descripción de #320 con el resultado final antes de fusionar. Falta el OK de Juan. | Aplicado: descripción de #320 rehecha con el resultado final antes de fusionarla. | #320 |
| 24/12 12:56 | **OK de Juan** (también en el chat): fusionar #257 (35/35) y #320 (4/4), revalidando tras cada fusión. Producción dormida. | **#257 FUSIONADA** en su cabeza auditada `0254425` → `7a3265e`, revalidada antes contra `main` `56a4760` sin commit nuevo (sin conflictos; `main` solo traía `BUZON-MUSE.md` y `PLAN-UNIFICADO.md`, que #257 no toca; migraciones de roles solo en `supabase/candidates/` y `supabase/checks/`). Después: CI de `main` en verde, Producción `8y8swug64` dormida y humo correcto, con `equipo-status` apagado. **#320 FUSIONADA** en su cabeza auditada `78fecb3` → `55d106c`, revalidada contra `main` `7a3265e` sin conflictos. Después: CI de `main` en verde, Producción `6285ooira` dormida y humo 14/14. Nada activado, ninguna migración aplicada. | #257, #320, `docs/PLAN-UNIFICADO.md` |
| 24/12 13:24 | **OK de Juan** (en el chat): fusionar #321 en verde 4/4, registrarlo y seguir con #255, #198 y #196 sin fusionar sin verde actual y OK de Juan. Producción dormida. | **#321 FUSIONADA** en su cabeza `6e9064e` → `5ef8854`, revalidada antes (contenía `main` `55d106c`, solo docs). Después: CI de `main` en verde, Producción `cac2rzhv8` dormida y humo 14/14. **#196** puesta al día con un merge de `main`, sin forzar (`2e72317`): conflicto en `supabase/candidates/` y `supabase/checks/restaurant_project_roles.sql`, porque `main` (vía #257) ya bloquea las sesiones anónimas; se toma la versión de `main` y se conserva solo lo propio de 05 (UUID estricto en la subida a `restaurant-drafts`, prueba de nombre inválido y de editor revocado). CI 7/7 en verde (incluida la prueba SQL `audit`), `CLEAN`, en borrador. **#198** puesta al día con un merge de `main` sin conflictos (`3dfc48e`): CI 5/5 en verde, `CLEAN`, en borrador; toca `index.html` (portada), así que necesita la aprobación visual de Juan. **#255** sin tocar: 359 commits por detrás, conflictos en `server/commerce-http.mjs` y en una prueba e2e, y 8 migraciones en `supabase/migrations/`; sigue la propuesta de cerrarla sin fusionar. Nada fusionado salvo #321, nada activado, ninguna migración aplicada. | #321, #196, #198, #255 |
| 24/12 | **OK de Juan** (en el chat): cerrar #255 sin fusionar y registrarlo. | **#255 CERRADA SIN FUSIONAR**, con un comentario que da el motivo: 359 commits por detrás de `main`, conflictos en `server/commerce-http.mjs` y en una prueba e2e, y 8 migraciones en `supabase/migrations/`. La rama `codex/dominios-01-02-ensayo` (`3f3b990`) se conserva para rehacerla cuando entre M21. Nada fusionado ni aplicado. | #255 |
| 24/12 17:19 | **OK de Juan** (en el chat): fusionar #196 y #322 en verde revalidando, cerrar #255 sin fusionar y dejar #198 pendiente de su visto visual. Producción dormida. | **#196 FUSIONADA** en su cabeza `2e72317` → `5c4b30a`. Antes, revalidada contra `main` `5ef8854` sin commit nuevo: 7/7 en verde, contenía `main` y sin conflictos; los SQL solo en `supabase/candidates/` y `supabase/checks/`. Después: CI de `main` en verde, Producción `3wlsty8dn` dormida y humo 14/14. **#322 FUSIONADA** en su cabeza `4c0a209` → `78a2591`. Antes, revalidada contra `main` `5c4b30a` sin conflictos (solo docs; `main` no tocaba sus ficheros), 4/4 en verde. Después: CI de `main` en verde, Producción `27golq6jj` dormida y humo 14/14. **#255** ya estaba cerrada sin fusionar; se confirma, rama conservada. **#198** sigue abierta en borrador, pendiente del visto visual de Juan. Ninguna migración aplicada, nada activado. | #196, #322, #255, #198 |
| 24/12 23:07 | **OK de Juan** (en el chat y en el buzón): fusionar #323 en verde y construir en Preview, dormidos, los heroes WOW Portal QR, Levitating Banquet y Pizza Cyclone; ningún hero se fusiona sin verde y OK visual. Producción dormida. | **#323 FUSIONADA** en su cabeza `3030645` → `fe03c30`, revalidada antes (contenía `main`, solo docs, 4/4). Después: CI de `main` en verde, Producción `69vagpk84` dormida y humo 14/14. **Heroes WOW en #324 (borrador):** `heroes-wow.html` (noindex) con las tres escenas a pantalla completa, scroll nativo, móvil y movimiento reducido. Interruptor `heroes-status` en la función existente (`HEROES_WOW_TEST=1`, nunca en Producción). Solo usa medios demo del repo con procedencia; no se generó nada. `tests/heroes-wow-e2e.mjs` pasa 10/10 y CI 12/12 en verde, `CLEAN`. Variable `HEROES_WOW_TEST` creada solo para la Preview de la rama `hero/wow-portal-banquet-cyclone` (borrar al cerrar); comprobado encendido en la Preview, sin errores a 1440 y 390 px. En Producción `heroes-wow.html` da 404. El enlace de demo se dio solo en el chat. La especificación de Muse «en el documento madre local» no aparece en el pack ni en el repo, así que se partió de los nombres y del criterio «pantalla completa, nivel WOW». **Falta el OK visual de Juan.** #198 sigue pendiente de visto visual. | #323, #324, `docs/HEROES-WOW.md` |
| 25/12 14:22 | **Auditoría de Muse 14:20** (#324 12/12 y #325 4/4 en verde) y **OK visual de Juan 14:22** (en el chat y en el buzón): aprueba todo; fusionar #324, #325 y #198 en verde revalidando tras cada fusión. Producción dormida. | **#324 FUSIONADA** en su cabeza `e55f76c` → `fb43899`. Antes: 12/12 en verde, `CLEAN`, contenía `main` `fe03c30`, sin SQL. Después: CI de `main` en verde, Producción `p85oc9wtu` dormida, humo 15/15 (se añade `heroes-status`, apagado). En Producción `heroes-wow.html` se sirve (200, `noindex`) pero solo muestra «Ensayo interno: no disponible en este entorno». **Variable `HEROES_WOW_TEST` borrada** de Vercel (era solo de la Preview de la rama; ya no queda en ningún entorno). **#325 FUSIONADA** en su cabeza `529f426` → `8810812`, revalidada contra `fb43899` sin conflictos (solo docs, 4/4). Después: CI de `main` en verde, Producción `jf187ectv` dormida, humo 15/15. **#198 NO FUSIONADA:** tenía conflicto en `docs/RELEVO-ACTUAL.md` (las dos ramas añadían una sección al final); resuelto con un commit de fusión de `main` sin forzar (`be87639`), conservando las dos secciones. smoke, humo, piloto y Vercel Preview Comments en verde, pero **la Preview de Vercel falló por infraestructura**: `BUILD_EXCEEDED_MAXIMUM_TIME`, colgada 46 min tras el clonado sin llegar a construir. Por la regla de Juan no se repite sin avisarle. **Falta:** su orden para relanzar la Preview (un commit vacío, que vuelve a pasar los 5 checks) y fusionar en verde. Ojo: #198 cambia la portada pública (`index.html` carga `the-table.css/js`), sin interruptor. | #324, #325, #198, `docs/HEROES-WOW.md` |
| 25/12 (tarde) | **Orden de Juan** (en el chat): «Sí», relanzar la Preview de #198 y fusionarla si sale todo en verde. | Relanzada con un commit vacío (`2376fff`, sin forzar): smoke, humo, piloto, Vercel y Vercel Preview Comments **5/5 en verde**, `CLEAN`. Revalidada: `main` (`8810812`) solo añadía docs de #325, se combinaba sin conflictos y no había SQL. **#198 FUSIONADA** → `a0c1b92`. Después: CI de `main` en verde, Producción `j9t9pmdi7` lista y dormida, humo 15/15. `the-table.css`, `the-table.js` y `lumina-room.webp` dan 200, y la portada pública muestra «Tu mesa te espera» sin errores de consola. **La portada pública cambia para todo el mundo** (sin interruptor), tal como aprobó Juan. No quedan PR de producto abiertas de esta tanda. | #198 |
| 25/12, 15:31 | **Orden de Juan** (en el documento madre y en el chat): continuar en bucle con los 13 heroes WOW que faltan; Preview dormidos, verde oficial y OK visual por lote; Producción dormida. Más tarde añade: «Total 18 hero» y permiso para crear imágenes nuevas (Higgsfield o propias). | Plan de lotes en [`HEROES-WOW-LOTES.md`](HEROES-WOW-LOTES.md). Lote 2 (Fire Cathedral, Ocean in the Room y Burger Big Bang): **#327** en borrador, 6/6 en verde, `CLEAN`, Preview de su rama encendida y sin errores. Lote 3 (Coffee Eclipse, Vermut Solar, Champagne Supernova y Dessert Kaleidoscope): **#328** en borrador, apilada sobre #327, 12/12 en local. Cada lote lleva su variable `HEROES_WOW_TEST` solo en su rama de Preview; se borra al cerrar. Hasta ahora no se ha generado ninguna imagen: todo son medios demo del repo con procedencia. **Falta:** decidir los 2 heroes sin nombre (18 − 16) y el OK visual de Juan por lote. | #327, #328 |
| 25/12 (noche) | Sigue el bucle de la orden de las 15:31. | **Los 13 heroes de la lista están construidos**, en cuatro PR en borrador, cada una con su variable `HEROES_WOW_TEST` solo en su rama de Preview. Lote 2: **#327** (7/7 en verde; los checks crecen con cada lote). Lote 3: **#328** (Coffee Eclipse, Vermut Solar, Champagne Supernova y Dessert Kaleidoscope), 7/7 en verde y Preview sin errores. Lote 4: **#329** (Neon Night Market, Four Seasons in a Glass y Bakery Sunrise), 7/7 en verde y Preview sin errores. Lote 5: **#330** (Fresh Avalanche, Invisible Chef y Liquid Typography), 11/11 en local y CI en curso. Las PR #328, #329 y #330 salen de la rama de #327 (necesitan su registro); conviene fusionar primero #327. Todas tocan `docs/HEROES-WOW-LOTES.md` (la tabla de lotes y una sección al final), así que tras cada fusión habrá que resolver ese fichero en la siguiente. No se ha generado ninguna imagen: todo son medios demo del repo con procedencia o dibujo en canvas. **Falta:** el OK visual de Juan por lote, la auditoría de Muse y los 2 heroes que faltan hasta 18. | #327, #328, #329, #330 |
| 25/12 (noche) | Auditoría de Muse 16:41 («#326-#330 verdes») y OK visual de Juan a los cuatro lotes: «fusiona #327 primero». | **Fusionadas en este orden, revalidando tras cada una:** #327 (`9ba5cb7`), #328 (`1b0b683`), #329 (`ec4253b`) y #330 (`972f038`). Tras cada fusión: Class 04 smoke en verde en main, Producción READY en ese commit y prueba de humo 15/15, con `heroes-status` apagado. #329 y #330 chocaban solo en `docs/HEROES-WOW-LOTES.md`; se resolvió fundiendo main en cada rama (`f47fe71` y `1367f80`) y su CI volvió a pasar en verde (5/5) antes de fusionar. Las cuatro variables `HEROES_WOW_TEST` de Preview están borradas; ya no queda ninguna. **Ya hay 16 heroes WOW en main, todos dormidos.** Los dos que faltan hasta 18 están nombrados en el documento madre (Juan, 25/12): **Living Aquarium** y **Living Orchard**. Irán en el lote 6. | #327, #328, #329, #330 |
| 25/12 (noche, 2) | Documento madre: idea de Juan de las 18:56 y del 25/12 (hero 19 **Secret Recipe Book**: libros de recetas a pantalla completa, recortables en capas y tipografías de distintas épocas hasta revelar el plato firma; total, 19). Nota «desarrollado» con presets y la recomendación de un motor 2.5D único con Milenario, Abuela y Grimorio. OK de Juan a las 19:06: «aprobado todo, ejecutar hero restantes Acuario Huerta Libro Recetas presets, fusionar lotes verdes revalidando». Juan pidió además imágenes nuevas más realistas. | Los lotes 2 a 5 ya estaban fusionados (#327–#330), así que no quedaba ningún lote en verde por fusionar. Lote 6 construido y **dormido** en **#331** (borrador): Living Aquarium, Living Orchard y Secret Recipe Book, este como un motor con tres pieles (Milenario, Abuela y Grimorio). Lleva 28 imágenes nuevas generadas en Higgsfield, con su procedencia en `assets/heroes-wow/lote6/`. Los libros están en blanco y la receta la escribe el canvas, así que no se copia ningún libro real. Collage Editorial y las otras pieles quedan para más adelante. 11/11 en local. `HEROES_WOW_TEST` solo en la Preview de la rama. Falta: CI, el OK visual de Juan y la auditoría de Muse. | #331 |
| 25/12 (noche, 3) | Auditoría de Muse 21:30: «#331 apta 5/5, pendiente OK visual Juan». OK visual de Juan 21:31: fusionar #331 y #326 en verde, revalidando tras cada fusión; Producción dormida. | **#331 fusionada** (main `27dec43`). Revalidada antes: contenía main, CI 5/5, sin SQL. Después: smoke de main en verde, Producción READY en `27dec43`, humo 15/15 y `heroes-status` apagado. Variable `HEROES_WOW_TEST` del lote 6 borrada; no queda ninguna. Los 19 heroes WOW están en main y dormidos en Producción. Después se fusiona esta PR (#326). | #331, #326 |
| 25/12 (noche, 4) | Orden de Juan: «Todas las nuevas imágenes deben de guardarse en la biblioteca de la plataforma» y «Cualquier imagen nueva de cualquier lote». | Revisados los lotes 1 a 6: solo el 6 generó imágenes nuevas (28, Higgsfield). Se añaden a `assets/biblioteca/catalogo.json` como familia `motor-heroes-wow`, con nombre en castellano e inglés, job, modelo y procedencia. Entran también dos imágenes de LÚMINA (`motor-hero`) que faltaban. El script `build-demo-presets.py` toma el job del `PROVENANCE.json` del motor. Pruebas de Studio, galería y selector: 24/24, 24/24 y 145/145. La regla queda escrita en `docs/HEROES-WOW-LOTES.md`. PR en borrador; falta Muse y el OK de Juan. | PR biblioteca |
| 25/12 (noche, 5) | Muse 21:40: «0 PR abiertas, 19 hero dormidos». Riesgos que señala: repo privado/público, ramas divergentes, README y workflows. Muse 21:58: «#332 apta 8/8 biblioteca imágenes». OK de Juan 22:22: fusionar #332 en verde revalidando; Producción dormida. | Se fusiona esta PR (#332) tras revalidarla: contiene main `e005813`, CI 8/8 y `CLEAN`, sin SQL. Los riesgos de las 21:40 quedan anotados, sin tocar, a la espera de decisión de Juan. | #332 |
| 26/12 (mañana) | Orden de Juan 07:20 y «Plan paralelo para Claude en loop — 2026-12-26»: avanzar en paralelo Atención 24/7, QR, foto de carta, club, reservas, hero en Studio y deuda. Preview dormido, verde oficial y OK de Juan por lote; sin Producción, datos ni cobros reales; si hay bloqueo, se anota y se salta. Última auditoría de Muse: 21:58 (#332, ya aplicada); a las 21:40 señaló los riesgos que pasan a «deuda». | Seis sesiones en paralelo, cada una con su rama y su PR en borrador: **M12** respuestas solo con datos publicados (deriva alérgenos y quejas), **M03** hoja A4 y escaneos por mesa, **M04** banco de cartas sintéticas en Higgsfield (las cartas reales siguen siendo un bloqueo de Juan), **M06** alta al club en un escaneo desde el QR con consentimiento e idempotencia, **M17** reserva pública dormida sin prepago ni legal, y **hero en Studio** (elegir uno de los 19 heroes). La deuda va en `docs/DEUDA-26-12.md`: repo público (decide Juan), 315 ramas fusionadas y 48 sin fusionar (sin borrar nada), README al día y diagnóstico de 116 workflows (propuesta sin aplicar). | esta PR de docs |
| 26/12 (mañana, 2) | Resultado de las seis líneas paralelas, revisado por la coordinadora en GitHub (estado y checks de cada PR, y SQL solo en `supabase/candidates/`). | Seis PR en borrador, ninguna fusionada:<br>**#334** M03 hoja A4 y escaneos por mesa (7/7, CLEAN);<br>**#335** M12 respuestas con datos publicados (21/21, CLEAN; variable de Preview `ATENCION_RESPUESTAS_TEST` solo para su rama);<br>**#336** M06 alta al club desde el QR (18/18, CLEAN);<br>**#337** M04 banco de 8 cartas sintéticas: nombres 20→51/69 y precios 15→49/67 (18/18, CLEAN);<br>**#338** hero en Studio (23 en verde; `productores` cancelado a los 10 min y `performance-contract` atascado, los dos en `actions/checkout`: infraestructura de GitHub, sin relanzar hasta que Juan lo diga);<br>**#339** M17 reserva pública (20/20, CLEAN; variable `RESERVAS_PUBLICAS_TEST` solo para su rama).<br>Ninguna trae SQL fuera de `supabase/candidates/`. Archivos que comparten y que pueden chocar al fusionar: `server/commerce-http.mjs` (#335, #336, #339), `restaurant-cloud-preview.js` (#335, #339) y `catalogo.json` (#337, #338, que se arregla regenerándolo). Bloqueos anotados: cartas reales (M04), texto legal M16 (M06 y M17), canal de avisos, y candidatas sin aplicar en el sandbox, por lo que las Preview de M03, M06 y M17 no enseñan datos. Falta la auditoría de Muse y el OK de Juan por lote. | #333–#339 |
| 26/12 (mañana, 3) | OK de Juan 10:33 tras la auditoría de Muse 08:08 (aptas #333–#337 y #339; #338 no apta con 23/25): relanzar los 2 checks de #338 y fusionar las seis aptas revalidando tras cada una; #338 solo con 25/25. | Fusionadas, en este orden: **#333** docs (main `ab7c9e8`), **#334** M03 (`30b87b1`), **#335** M12 (`e1b914b`), **#336** M06 (`64d1cc9`), **#337** M04 (`17a9413`) y **#339** M17 (`ef65cad`). Antes de cada una: main dentro de la rama, CI entero en verde en ese commit, CLEAN y SQL solo en `supabase/candidates/`. Después de cada una: `Class 04 smoke checks` en verde en main, Producción READY en ese commit y humo 15/15. Al traer main a #339 chocó `server/commerce-http.mjs` (M17 y M12 añadían cada una su acción): se quedan las dos, y M17 14/14 + 6/6, M12 16/16 + 11/11 y M06 12/12 en local antes de subir; luego 23/23 en CI. En Producción, dormido: `reserva-status` y `club-join` dan 503, y `atencion-status` sin sesión da 401. Borradas las variables de rama `ATENCION_RESPUESTAS_TEST` (M12) y `RESERVAS_PUBLICAS_TEST` (M17); M06 no tenía. El `smoke` de #337 se quedó 20 min en `actions/checkout` (GitHub) y terminó en verde solo, sin relanzarlo.<br>**#338 no se fusiona:** relanzados los 2 checks; `productores` pasa, `performance-contract` falla de verdad (24/25). No es de #338: la puerta móvil está roja en main desde #198 porque `the-table.css` pone los datos de la visita a 15 px. Arreglo en **#340** (borrador; 16 px en móvil y `the-table.css` en las rutas del workflow; 5/5 en verde). Falta Muse y el OK de Juan para #340; después, main en #338 y su CI hasta 25/25. Sigue viva la variable `HEROES_WOW_TEST` de la rama `hero/en-studio`. | #333–#340 |
| 26/12 (tarde) | OK de Juan 12:27: fusionar #340 y #341 revalidando; después #338 con main hasta 25/25 y auditoría nueva. | **#340** (main `7f90c8d`) y **#341** (`103f12f`) fusionadas: CI de main en verde, Producción READY y dormida, humo 15/15. **#338** con main dentro llega a **25/25**, CLEAN, en `2b23158`. No se fusiona: espera la auditoría nueva de Muse y el OK de Juan. | #338, #340, #341 |
| 26/12 (tarde) | «Motion nuevo: Carta Pop Art Viva» (documento madre y buzón): carta pulsable, texto → plato → texto, en lote Preview dormido. | Construida en la rama `carta/pop-art-viva`: seis transformaciones, pieles Pop Clásico y Pop Editorial Premium, pestaña del Studio y web pública, dormida con `CARTA_POP_TEST`. 43/43 en local. En la Preview salió un fallo que en local no se veía: la letra llega tarde, es más ancha y cortaba «Croquetas» en móvil; ahora el nombre se vuelve a medir, también al girar el móvil. Juan rechazó las primeras ilustraciones («cutre, barata y mala»): regla nueva, **solo imágenes hiperrealistas premium**. 46 fotos nuevas de Higgsfield, en la biblioteca y con procedencia. Falta el OK visual de Juan en móvil y la auditoría de Muse. Quedan fuera del lote: Mercado, Dulce, Nocturno, giro 3D y pantalla de sala. Ver [`CARTA-POP-ART-VIVA.md`](CARTA-POP-ART-VIVA.md). | #342 (borrador) |
| 26/12 (tarde) | «Variantes premium de la carta viva» (documento madre y buzón): mismo motor con pieles premium, primero **Editorial Gourmet y Cine Noir**, en lote Preview dormido. | Construidas en la misma rama y PR. No son motions nuevos: el conteo sigue en 20. La carta se lee entera; el plato se revela con luz, de desenfoque a foco, y vuelve a su nombre; fundido cruzado en Gourmet y a negro en Noir. Sin ningún elemento pop (comprobado). Plato sin foto: solo texto por defecto, el local decide en el Studio. 14 fotos hiperrealistas nuevas, en la biblioteca y con procedencia. 109/109 en local. En la primera CI falló la parte pop: la barra de la página de ensayo había crecido y dejaba la carta fuera de pantalla; no era el motor. Ahora la barra va en una línea en móvil y la prueba se acerca a la carta antes de mirar. Atelier y Origen Premium quedan para el siguiente lote. Falta el OK visual de Juan en móvil y la auditoría de Muse. Sin comprobar: Safari y móviles reales. Ver [`CARTA-POP-ART-VIVA.md`](CARTA-POP-ART-VIVA.md). | #342 (borrador) |
| 26/12 (tarde) | «Relanza facturación de 342» (Juan). | GitHub canceló `facturacion` en `9b66cfa` por infraestructura: `actions/checkout` se quedó 5 minutos colgado y no ejecutó ninguna prueba (run `51945551052`). Con la orden de Juan se relanzó solo ese trabajo y pasó: 39 de 39 en ese commit. | #342 (borrador) |
| 26/12 14:09 | Auditoría de Muse: #342 apta, 41/41, pendiente del OK visual de Juan. OK visual de Juan a las 14:13: fusionar revalidando, Producción dormida. | Revalidada en `0428cda` (41/41, `CLEAN`, con main dentro, sin SQL) y fusionada: main en `8efeed9`. Main en verde, Producción publicada y dormida (`carta-pop-status` responde 503), humo 15/15. Borrada la variable `CARTA_POP_TEST` de la Preview. #338 queda en conflicto con main: hay que traer main, regenerar el catálogo de la biblioteca y volver a pasar la CI y la auditoría. | #342 (fusionada) |
| 27/12 (orden de Juan) | «Continúa con el rescate de Codex y el lote 3 Antojo». | #338 fusionada antes (`95e91b3`, 38/38), con la variable de su Preview borrada y Producción dormida. Rescate de cinco mejoras en una PR nueva desde `main`: [`RESCATE-CODEX-27-12.md`](RESCATE-CODEX-27-12.md). Después, lote 3. | Rescate (borrador), lote 3 (en marcha) |
| 27/12 10:22 | Auditoría de Muse: #338 apta, 36/36, actualizar main antes de fusionar; #349 apta, 4/4. OK visual de Juan a las 10:23: actualizar #338 con main, revalidar en verde y fusionarla con #349; borrar `HEROES_WOW_TEST` de su Preview. Producción dormida. | #349 fusionada primero, para actualizar #338 una sola vez. #338 al día con main sin conflictos. Al revalidar, la prueba de La Sobremesa (`tests/momentos-cena-e2e.mjs`) fallaba a ratos: escribía el nombre antes de que el formulario se activase; ahora lo espera (una línea, solo en la prueba). CI nuevo y fusión solo en verde; después, variable borrada y Producción comprobada. | #349 y #338 |
| 28/12 08:59 | Auditoría de Muse: #365 apta 74/74, #366 75/75, #367 62/62 y #368 86/86, pendientes del OK visual. OK visual de Juan a las 09:10: fusionar en orden #365, #366, #368 y #367, revalidando cada una, rehaciendo el catálogo al juntar #367 y #368 y borrando sus variables de Preview. Producción dormida. | #365 (`9af3d28`), #366 (`571e1eb`) y #368 (`04ec7e6`, 87/87) fusionadas. #367, la última, al día con `main` y con el catálogo rehecho (748 archivos); se cierra con esta misma PR. Variables de Preview borradas al fusionar cada una. | #365 a #368 |
| 28/12, mañana | Orden de Juan en el chat (sin entrada de Muse): seguir en bucle con lo apuntado en el documento madre. | «Katana Viva», primer lote, construida y dormida con sus dos pieles y su pestaña del Studio ([`KATANA-VIVA.md`](KATANA-VIVA.md)). Falta auditoría de Muse, OK visual y móvil real. | En borrador |
| 28/12, madrugada | Orden de Juan en el chat (sin entrada de Muse): todos los motions, portadas y mejoras, en el Studio y visibles. | Efectos los primeros de la barra e inventario: [`INVENTARIO-STUDIO-28-12.md`](INVENTARIO-STUDIO-28-12.md). «The Table» y «Monta tu plato» quedan fuera, a decisión de Juan. | Lote 6 en Studio (borrador) |
| 28/12 (chat) | Orden de Juan: empezar el ensayo de «Un Solo Mantel» en Preview dormida. | Construido con dos móviles simulados: [`MOMENTOS-LOTE-7.md`](MOMENTOS-LOTE-7.md). OK visual de Juan el 28/12, en el chat. | Fusión ordenada: fila siguiente |
| 28/12 (chat) | Orden de Juan: «Fusiona #370 y luego #369 revalidando en verde, Producción dormida». | #370 fusionada (`9b77501`). #369 va detrás, al día con `main`. **La auditoría de Muse de estas dos no consta en el documento madre:** se leyó entero antes de fusionar y su última entrada es la de las 09:10, sobre #365–#368. Se fusionan por orden directa de Juan. | Aplicada |
| 27/12, noche | Orden de Juan en el chat (sin entrada de Muse): los efectos arriba en el Studio y una Preview única con todo. | Grupo «Efectos para tu web» en el Studio y arreglo de los paneles de portada y Carta Viva, en la misma PR que el lote 6. Preview «Todo junto», sin PR: [`TODO-JUNTO-27-12.md`](TODO-JUNTO-27-12.md). | Lote 6 en Studio (borrador) |
| 27/12 23:05 | Auditoría de Muse: #364 apta, 4/4. OK de Juan: fusionar #364 y llevar el lote 6 al Studio en Preview dormida, con verde oficial y OK visual. | #364 fusionada (`d3a66f8`), main en verde y humo 15/15. Lote 6 en el Studio y en la web de cada local, en borrador y dormido: [`MOMENTOS-EN-STUDIO.md`](MOMENTOS-EN-STUDIO.md). Falta auditoría de Muse y OK visual de Juan. | #364 (fusionada); lote 6 en Studio (borrador) |
| 27/12 22:55 | Auditoría de Muse: #362 apta, 32/32, y #363 apta, 57/57, pendientes del OK visual de Juan. OK visual de Juan a las 22:56: fusionar las dos revalidando en verde y borrar sus variables de Preview. Producción dormida. | Fusionadas en este orden, revalidando entre una y otra: #362 (`7c00511`) y #363 (`63ceab3`). Main en verde, Producción publicada y dormida, humo 15/15, seis variables de Preview borradas. | #362, #363 (fusionadas, dormidas) |
| 27/12 21:50 | Orden de Juan: construir también el Studio móvil para el profesional registrado, en Preview dormida, tras el lote 6 o en paralelo si no choca. Verde oficial y OK visual. | Encargo registrado con sus reglas en `docs/STUDIO-MOVIL.md`. Construido en su propia rama: [`STUDIO-MOVIL-ENTREGA.md`](STUDIO-MOVIL-ENTREGA.md). | #363 (fusionada, dormida) |
| 27/12 21:43 | Auditoría de Muse: #361 apta en verde. OK de Juan a las 21:43: fusionarla revalidando y empezar el lote 6 en Preview dormida, con hiperrealismo en todo, verde oficial y OK visual. | #361 fusionada: main en `d9e3b24`, en verde, humo 15/15. Lote 6 construido (La Cuchara, Mundo en Miniatura y Una Barra, Cien Años): 15 comprobaciones en Chromium y WebKit, 20 fotos nuevas en la biblioteca. | #361, #362 (fusionadas) |
| 27/12 21:28 | Auditoría de Muse: #360 apta, 50/50, pendiente del OK visual de Juan. OK visual de Juan a las 21:29: fusionar revalidando en verde y borrar su variable de Preview. Producción dormida. | Revalidada en `b1f8521` (50/50, `CLEAN`, al día con main) y fusionada: main en `1223cc3`, en verde. Producción publicada y dormida, humo 15/15, variable borrada. | #360 (fusionada, dormida) |
| 27/12 20:20 | Auditoría de Muse: #359 apta, 4/4, pendiente del OK de Juan. OK de Juan a las 20:27: fusionar #359 y llevar el lote 5 al Studio en Preview dormida, con verde oficial y OK visual. | #359 fusionada (`2a60fcd`), main en verde y humo 15/15. Lote 5 en el Studio y en la web de cada local, dormido: [`MOMENTOS-EN-STUDIO.md`](MOMENTOS-EN-STUDIO.md). | #359, #360 (fusionadas) |
| 27/12 (sin hora) | Auditoría de Muse: #358 apta, 26/26, OK visual de Juan, fusionar. Orden de Juan: revalidar en verde, borrar su variable de Preview y Producción dormida. | #358 fusionada (`113ac50`), main en verde, humo 15/15, página de ensayo apagada en Producción y variable de Preview borrada. | #358 (fusionada) |
| 27/12 17:22 | Auditoría de Muse: #357 apta, 4/4, pendiente del OK de Juan. OK de Juan a las 17:30: fusionar #357 revalidando y empezar el lote 5 en Preview dormida. Hiperrealismo en todo, verde oficial y OK visual. | #357 fusionada (`768a0cd`), main en verde y humo correcto. Lote 5 construido, en borrador y dormido: [`MOMENTOS-LOTE-5.md`](MOMENTOS-LOTE-5.md). Falta auditoría de Muse y OK visual de Juan. | #357 (fusionada); lote 5 (borrador) |
| 27/12 17:15 | Auditoría de Muse: #356 apta, 45/45, pendiente del OK visual de Juan. OK visual de Juan a las 17:16: fusionar revalidando en verde y borrar su variable de Preview. Producción dormida. | Revalidada en `74025c4` (45/45, `CLEAN`, al día con main) y fusionada: main en `6244696`, en verde. Producción publicada y dormida (503 en lo nuevo), humo 15/15, variable borrada. | #356 (fusionada, dormida) |
| 27/12 15:53 | Auditoría de Muse: #355 apta, 4/4, pendiente del OK de Juan. OK de Juan a las 16:01: fusionar #355 y llevar el lote 4 al Studio en Preview dormida, con verde oficial y OK visual. | #355 fusionada (`7e86d2a`), main en verde y humo 15/15. Las Horas de la Casa, Tirón de Mantel y ¿Cuántos Sois?, en el Studio y en la web de cada local con sus datos: [`MOMENTOS-EN-STUDIO.md`](MOMENTOS-EN-STUDIO.md). | #355, #356 (fusionadas) |
| 27/12 13:04 y 15:37 | Auditoría de Muse: #354 apta en verde, y confirmación con el OK visual de Juan (13:02): fusionar, borrar la variable de Preview y Producción dormida. | #354 revalidada (21/21, sin conflictos) y fusionada (`f51b56c`). Variable borrada. Producción comprobada: humo 15/15 y lote 4 apagado. | #354 |
| 27/12 (home comercial) | Especificación aprobada por Juan a las 13:01, en el documento madre: construir por lotes en Preview dormida **cuando Juan dé la línea de arranque**; nada dormido se promete como activo. | Anotada. No construida: falta la línea de arranque. | Sin PR **28/12:** construida y dormida en #367, apta y con OK visual ([`HOME-COMERCIAL.md`](HOME-COMERCIAL.md)). |
| 27/12 (orden de Juan) | Seguir el lote 4: prueba en el control automático, documentación, PR en borrador con Preview dormida, verde oficial, enlace con caducidad y paquete para Muse. Hiperrealismo en todo. Producción dormida. | Tres piezas construidas con 25 fotos hiperrealistas: [`MOMENTOS-LOTE-4.md`](MOMENTOS-LOTE-4.md). Hecho; fusión en la fila de las 13:04. | #354 (fusionada, dormida) |
| 27/12 12:13 | Auditoría de Muse: #353 apta, 4/4. Regla nueva por corrección de Juan: hiperrealismo fotográfico en todo activo visual nuevo, nada de dibujos; prevalece sobre lo anterior. «Fire Cathedral» no era hiperrealista: si se retoca, la variante nueva lo será, sin rehacerlo sin orden de Juan. OK de Juan a las 12:13: fusionar #353 y empezar el lote 4. | #353 fusionada (`b9c0a8c`), main en verde y humo correcto. Regla registrada en [`KATANA-VIVA.md`](KATANA-VIVA.md), en [`assets/biblioteca/LEEME.md`](../assets/biblioteca/LEEME.md) y en la ficha del lote 4. | #353 (fusionada) |
| 27/12 12:06 | Auditoría de Muse: #352 apta, 42/42, pendiente del OK visual. OK visual de Juan a las 12:07: fusionar revalidando en verde y borrar su variable de Preview. Producción dormida. | Revalidada en `2b8e7fa` (42/42, `CLEAN`, al día con main) y fusionada: main en `ae86ce7`, en verde. Producción publicada y dormida (503 en lo nuevo), humo 15/15, variable borrada. Antes, las dos primeras CI fallaron en una prueba cada una por tiempos fijos; se corrigieron las pruebas y la web no cambió. | #352 (fusionada) |
| 27/12 (buzón) | «Katana Viva», aprobada por Juan: hero El Corte del Samurái y motion Carta Ninja, con dos pieles. Se construye solo cuando Juan pase la línea de arranque. | Registrada con sus reglas en [`KATANA-VIVA.md`](KATANA-VIVA.md). Construida el 28/12, dormida y en borrador. | En borrador |
| 27/12 (orden de Juan) | «Sí, lleva los lotes 2 y 3 al Studio en Preview dormida». | #351 fusionada antes (`2b95fb6`, main en verde, humo 15/15, variable borrada). Las siete piezas, en el Studio y en la web de cada local con su carta, horario, reserva y pedido: [`MOMENTOS-EN-STUDIO.md`](MOMENTOS-EN-STUDIO.md). De paso se arregla una prueba de los editores de reservas que dependía del día en que corría. | #352 (fusionada, dormida) |
| 27/12 11:03 | Auditoría de Muse: #350 apta, 14/14, no dormida; #351 apta, 16/16, pendiente del OK visual y de los sonidos. OK visual y de los sonidos de Juan a las 11:03: fusionar las dos revalidando en verde. Producción dormida, salvo los módulos ya encendidos que toca #350. | #350 fusionada (`fd5b438`): Producción publicada en ese commit y sirviendo los archivos nuevos, humo 15/15, lo dormido sigue dormido. #351 al día con main sin conflictos; se fusiona al quedar en verde y se borra su `HEROES_WOW_TEST`. | #350, #351, `docs/RESCATE-CODEX-27-12.md`, `docs/MOMENTOS-LOTE-3.md` |
| 27/12 10:07 | Auditoría de Muse: #348 apta, 14/14; #338 no apta, 35/36, por un check colgado. OK de Juan a las 10:08: relanzar solo `hero-studio (heroes)` de #338 y fusionar #348 con OK visual, revalidando en verde. Producción dormida. | #348 fusionada (`482258f`): main en verde, Producción publicada y dormida (503 en lo nuevo), humo 15/15, variable de Preview borrada. En #338, el intento colgado en `actions/checkout` se paró y se relanzó solo ese check, sin commit nuevo; el resultado se anota en la propia PR. | #348 (fusionada), #338 (borrador) |
| 27/12 09:01 | OK de Juan: fusionar #346 revalidando y llevar Momentos a Studio en Preview dormida, con verde oficial y OK visual. Producción dormida. | #346 fusionada (`077a279`), main en verde y humo 15/15. Momentos en Studio construido: pestaña propia, web de cada local y pizarra en vivo desde el móvil del dueño. Base de Producción sin tocar. Falta auditoría de Muse y OK visual de Juan. Detalle: [`MOMENTOS-EN-STUDIO.md`](MOMENTOS-EN-STUDIO.md). | #346, rama `momentos/studio` (borrador) |
| 27/12 08:44 | #344 apta 10/10 y #345 apta 11/11; orden: 344 y luego 345. OK de Juan 08:44: fusionar revalidando, Producción dormida. | Hecho en ese orden: #344 (`b626995`) y #345 (`4a54f55`). Tras cada una, main y Vercel en verde y humo 15/15. `momentos.html` sale apagada en Producción. Variable `HEROES_WOW_TEST` de `momentos/lote-1` borrada. | #344, #345 |
| 27/12 08:06 | #343 fusionada; #344 apta 10/10; #338 no apta, 27/28. | #343 ya estaba en main. #338 sigue en borrador: el check que falta es uno cancelado. | #338 |
| 27/12 (mañana) | «Adelante» al primer lote de ideas: La Persiana, Vaho, Pizarra Viva y La Cuenta al Revés (Juan). | Construidas en `momentos.html`, dormidas. 14 fotos nuevas en la biblioteca. 26 comprobaciones propias en verde. Falta auditoría de Muse y OK visual de Juan. Detalle: [`MOMENTOS.md`](MOMENTOS.md). | Rama `momentos/lote-1` (borrador, apilada sobre #344) |
| 27/12 | «Revisa por ejemplo pan de masa madre no se ve la imagen. Y seguro que pasa en más» y «Dame una lista nueva y alternativa» de motions, motores y heroes (Juan). | Revisados los 35 platos de la demo en las cuatro pieles y las 39 pantallas: cuatro platos sin foto propia, corregidos con fotos nuevas en la biblioteca y una prueba nueva. Demo publicada: todos los platos con foto y 39 de 39 pantallas sin fallos. Lista de 23 ideas en [`IDEAS-MOTION-27-12.md`](IDEAS-MOTION-27-12.md), sin construir. | Rama `fix/carta-viva-fotos` (borrador) |
| 26/12 14:20 | «Dale enlace completo para la navegación total en móvil con todo lo que tenemos para enseñar plataforma» (Juan). | Portada única `demo.html` en la rama fija `demo/inversores-23-12` (`f307180`), con 38 destinos: Carta Viva, 19 portadas, web, mesa y panel del dueño. Seis interruptores más y dos candidatas SQL, solo en esa Preview y en el sandbox. Comprobada a 390 px; Producción sigue dormida (humo 15/15). Detalle en [`DEMO-INVERSORES-23-12.md`](DEMO-INVERSORES-23-12.md). | Rama de demo, sin PR; no va a main |
| 26/12 14:41 | Auditoría de Muse: #343 apta, 4/4, pendiente del OK de Juan. OK de Juan a las 18:33: fusionar revalidando en verde, Producción dormida. | Revalidada en `de53ebf` (4/4, `CLEAN`, solo cuatro documentos, sin enlaces de acceso ni secretos) y fusionada a las 23:13: main en `a982303`. Main en verde, Producción publicada y dormida, humo 15/15; `demo.html` sigue en 404 allí. | #343 (fusionada) |
| 26/12 (noche) | «Sí, pon la #338 al día y déjala lista para Muse» (Juan). | Traído main (`a982303`) a `hero/en-studio`. Conflicto solo en `class4-runtime-guard.js`: se conservan el cargador del hero y el de Carta Viva. Catálogo regenerado, sin diferencias (598 imágenes). Prueba nueva con los dos encendidos a la vez, a 390 y 1440: hero en Studio 37/37. **Pide auditoría nueva de Muse**; después, OK visual de Juan. Sigue dormida. | #338 (borrador) |
| 27/12 09:32 | Auditoría de Muse: #347 apta, 43/43, pendiente del OK visual de Juan. OK visual de Juan a las 09:32: fusionar #347 revalidando en verde; quiere las 23 ideas por lotes supervisados. Producción dormida. | #347 fusionada (`03cf5a9`). Main en verde, Producción publicada y dormida (503 en lo nuevo), humo 15/15, variable de Preview borrada. Reparto de las 23 ideas en 7 lotes; lote 2 en su propia rama. | #347 (fusionada) |
| 27/12 (orden de Juan) | Todo lo desarrollado debe quedar completado, subido y fusionado. Actualizar #338 con main, relanzar solo `carta`, dejarla en verde y dar enlace de Preview con caducidad. Inventariar las ramas con commits únicos sin fusionar a ciegas demo, legal ni M21. | Traído main (`03cf5a9`) a #338. Como la rama cambia, el commit nuevo relanza sus checks, `carta` incluido. Defecto corregido y dos convivencias probadas ([`HERO-EN-STUDIO.md`](HERO-EN-STUDIO.md)). Inventario en [`INVENTARIO-RAMAS-27-12.md`](INVENTARIO-RAMAS-27-12.md). **La #338 cambia: pide auditoría nueva de Muse.** | #338 (borrador) |
| 28/12 | «Doy OK visual a los vídeos del lote A» y «todo debe quedar guardado en GitHub y no en local», con un relevo para otra IA (Juan). | Relevo en [`RELEVO-28-12.md`](RELEVO-28-12.md), al día en cada paso. La auditoría de piezas, que no puede ir a un repo público, subida al repo privado de Juan. Sigue el lote B. | #371, `RELEVO-28-12.md` |
| 28/12 | Auditoría de Muse: #371 **no apta**, 87/90. Corregir los 3 fallos y verde oficial completo antes de fusionar. | **1)** `archivo-mp4`: el vídeo anterior se borraba mientras el navegador aún lo leía; ahora lo suelta antes. **2)** `motor-de-safari`: ese motor, en Linux, se cierra con solo preguntarle por H.264, sin nada nuestro cargado; allí se prueba sin codificador. En una pasada de ensayo se cerró otra vez en otro punto; no se ha repetido en 26 pasadas (12 con el código anterior y 14 con el nuevo), así que **la causa de esa no está probada**. *(Más tarde se repitió con otra pieza y se midió: ese navegador se cae al redibujar un lienzo en cada fotograma, 11 de 28 pasadas; sin redibujar, 0 de 28. Es la causa más probable también aquí. El control de Safari pasa a un Mac, que además encontró dos desplegables más bajos de 44 px; corregido.)* De paso, cada escena suelta ahora su memoria al cambiarla, con prueba propia. **3)** `home-comercial`: la prueba esperaba un tiempo fijo a una transición; ahora espera a que termine. Además, la prueba de pestañas del Studio fallaba a ratos: espera al foco. Todo comprobado en Linux, en una rama de ensayo, antes de subir. | #371 |
| 28/12 | Juan: «OK visual lote B». | Registrado. PR 372, en borrador, apoyada en la 371. No se fusiona: falta la auditoría de Muse y, tras fusionar el lote A, sus comprobaciones oficiales. |
| 28/12 (chat) | Orden de Juan: todo en español **e inglés**, y todo módulo o integración con el estilo, la marca, los colores y los botones de la plataforma. «No lo digo solo por este en concreto». | Regla fija en [`RELEVO-28-12.md`](RELEVO-28-12.md), sección 2. Pieza común `dos-idiomas.js`. Aplicada al lote A en #371, con prueba en los dos idiomas. En la misma subida, el fallo de `class51-studio-nav`: un corte de red de un instante dejaba una pestaña del Studio sin cargar; ahora se reintenta. | Lote A aplicada; B y C en marcha |
| 28/12 (chat) | Correcciones de Juan a los lotes A y B: la cuerda mueve las fotos y no el muro, la pinza las suelta, y admite fotos, vídeos y textos; la entrada se rompe por el troquel, cae y confirma la reserva, con texturas a elegir; vídeos con duración según la red y música opcional. | Documentadas en [`CORRECCIONES-JUAN-28-12.md`](CORRECCIONES-JUAN-28-12.md) tras leer cómo lo hacía el original. | **En cola, sin construir** |
| 28/12 (chat) | Decisiones de Juan: al romper la entrada, **las dos opciones** (confirmar la reserva entera, o solo que el cliente vendrá). «Fusiona el lote A cuando esté verde». | Las dos opciones, a elegir por cada local, en [`CORRECCIONES-JUAN-28-12.md`](CORRECCIONES-JUAN-28-12.md). La condición de Muse para #371 era corregir los 3 fallos y verde completo; no hay entrada posterior suya en el buzón. En la subida `732f5a8`, 89 en verde y una cancelada: `turnos`, porque GitHub se quedó 10 minutos parado al descargar el repo, sin llegar a ejecutar la prueba. | #371 se fusiona con verde completo |
| 28/12, tarde | Rondas de #371 que no llegaron a verde completo, tras la condición de Muse. **No consta auditoría nueva de Muse.** | `a38969c` 87/89: la barra del Studio se veía a medio deslizar en equipos lentos, corregido con prueba que caza el código anterior. `c4fb850` y `7df6e26` 88/89: GitHub atascado al descargar (Katana) y la Preview del Studio sin GSAP por un corte del CDN (reproducido 20 de 20 al cortarlo; 0 de 34 con el equipo frenado). Los flujos de esta PR ya cortan y reintentan la descarga, y las regresiones del menú usan GSAP instalado. **Pendiente:** servir GSAP desde casa también en la web pública, porque hoy un corte del CDN deja sin motores al visitante. |
| 28/12, tarde | #371 en `20a81e8`: 88 en verde y 1 cancelado, `video-platos (archivo-mp4)`. No llegó a probar nada: `git-remote-https` se quedó colgado 15 minutos descargando el repositorio. Es el tercer atasco del día y el límite de velocidad de git no lo cortó | Las 43 descargas de los controles de la PR tienen ahora 3 minutos y un segundo intento automático. Si el segundo falla, el control sale en rojo como siempre |
| 28/12, tarde | Orden de Juan: fusionar #371 cuando todas las comprobaciones estén en verde. Condición de Muse: verde oficial completo. | `380b72a`: **89 de 89 en verde**. Fusionada con commit de fusión (`7ab8b9d`). En Producción, `video-status` responde «local no habilitado en producción». `VIDEO_PLATOS_TEST` ya no está en la rama del lote A: pasa a la de la segunda entrega, solo Preview |
| 28/12, tarde | Correcciones de Juan a los vídeos (red, duración, opciones y música) | Construidas en `escaparates/video-redes-musica`, sección 3 de [`CORRECCIONES-JUAN-28-12.md`](CORRECCIONES-JUAN-28-12.md). **Falta:** auditoría de Muse, OK visual de Juan y que escuche las tres músicas |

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


### Taller · preparación de materiales

[Guía de los lotes C a F](LOTES-C-F.md). Empaquetadas las 49 poses en dos hojas de seis columnas de 640 × 600 por celda. Verificada la transparencia, revisado el montaje y regenerado el catálogo. Pendientes motor, integración y auditoría visual.

#### Historial de ensayos de B (anterior al relevo final)

## 28/12 · Seguimiento de #371 y #372

#371 en 732f5a8 sigue bloqueada por class51-studio-nav en el paso con red. GitHub devolvió 403 al pedir el registro. Sin relanzamiento manual. Pedir nueva auditoría de Muse cuando pase todo.

#372 incorpora pared fija, cálculo de carga, pinzas y recuperación de tarjetas. Chromium local 52/52. Alcance y pendientes en [La Cuerda y La Entrada](LA-CUERDA-Y-LA-ENTRADA.md#2812--segunda-revisión-de-la-cuerda-en-372). Pendientes de nuevo OK visual y Muse. Seguir con la cuerda, la confirmación de Entrada y los vídeos antes de cerrar B. No fusionar.

### #372 · Ensayo del corte de Entrada

Dos modos de prueba, asistencia y reserva. Ver [ensayo y límites](LA-CUERDA-Y-LA-ENTRADA.md#2812--ensayo-de-los-dos-cortes). Pendiente servidor. #371 en a38969c sigue bloqueada por navegación y cancelación de archivo-mp4 durante checkout. Sin dictamen nuevo de Muse ni aprobación de los cambios.

### B · 28/12 · dos modos por local
[Estado, pruebas y límites de la entrada](LA-CUERDA-Y-LA-ENTRADA.md). Pendientes auditoría y revisión visual. PR 372 en espera del lote A.

### Relevo final de sesión · 28/12
[Estado de A, B y C, pruebas y próximos pasos](HANDOFF-28-12-CODEX.md). Prevalece sobre las notas históricas. Taller en desarrollo. Pendientes revisión de Juan y auditoría de Muse.

### 28/12, tarde · #372, correcciones de Juan terminadas
La entrada se rasga y cae, tiene seis papeles y se personaliza en el Studio. La cuerda cae con peso, tiene inercia, vídeo, nota y ejemplos marcados. Todo en español e inglés, también `reservar.html`. Pruebas locales: 68 en Chromium y 50 en el motor de Safari, base en memoria 14 de 14, reserva pública 6 de 6. Falta: fusionar antes #371, comprobaciones oficiales, **OK visual nuevo de Juan** y **auditoría de Muse**. Detalle en [La Cuerda y La Entrada](LA-CUERDA-Y-LA-ENTRADA.md).

### 28/12, tarde · lote C, Taller de Animaciones terminado
- «Plato al óleo» y «La cuadrilla del muro», en español e inglés, con la marca del local, cuatro formatos, 10, 15 o 30 segundos y música de la casa.
- Dormido: `TALLER_TEST`, solo en Preview. Detalle, pruebas y lo que falta por probar en [Taller de Animaciones](TALLER-DE-ANIMACIONES.md).
- Orden de fusión: 372, 373 y después esta. Falta el OK visual de Juan y la auditoría de Muse. No fusionar.

## 28/12, 23:50 · Escaparates Pro y captura de Claude

Leída entera por Claude el 29/12 (solo esa entrada, no el documento madre completo) y aplicada por orden de Juan. Los estados se han comprobado en GitHub y en el código, no se copian de la auditoría: Muse avisa de que los suyos eran de las 19:12.

| Qué pide Muse | Resultado |
|---|---|
| ¿Tuvo #382 fusión automática? | **No consta.** En los eventos de GitHub no hay ninguna activación. Se fusionó a mano a las 21:38 UTC del 28/12, con 174 comprobaciones en verde y ninguna en rojo. Hoy ninguna PR abierta la tiene activada. **Se fusionó sin auditoría de Muse**, por la decisión de Juan de ese día |
| Cerrar los lotes de uno en uno y en verde | Lotes A a H **fusionados y dormidos**, #372 a #378 y #380 a #385. Solo siguen en borrador la caja ([#379](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/379)) y la hamburguesa ([#386](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/386)) |
| Qué entró en #373 y #374 | **#373** es la segunda parte del vídeo del lote A: red, duración exacta, portada y música. **#374** es el Taller de Animaciones con **dos piezas: «Plato al óleo» y «La cuadrilla del muro»**. Las otras seis estanterías no están hechas |
| Qué son #382 a #386 | **#382** El tocadiscos de las noches. **#383** texturas de La Entrada y La Cuerda: algodón, kraft, papel negro y cal. **#384** Tu bodega desde el móvil: escanear, leer la etiqueta y guardar la ficha en la **misma** bodega de siempre (`modules.cellar`). **#385** El pasillo de los recuerdos. **#386** La hamburguesa al scroll |
| Vídeo a tamaño real, en H.264 y sin librerías de fuera | **Ya estaba en `main`.** 1080 × 1920 y otros tres tamaños, H.264, encuadre para comida y nada pedido a un CDN. Falta verlo en móviles de verdad. Si el navegador no sabe crear H.264, se dice y no se descarga nada |
| La Entrada: enlace privado y QR sin datos | No lleva QR ni enlace privado: no hay nada que escanear todavía. Queda pendiente, y no se promete |
| El Libro: enlace seguro y permiso | Hecho: enlace, más un código aparte; no se guarda sin marcar el permiso |
| Tu fiesta: «M13» no es presupuestos | Correcto: M13 es el configurador de platos. En el repo, Tu fiesta va con Celebraciones y usa M13 solo para calcular el importe |
| La Pantalla: retirar agotados sola, sin datos personales | Hecho: solo platos publicados, a la venta y con foto. Falta una tele de verdad |
| El Carné: no prometer premio por visitas | Correcto en el repo: solo cuenta puntos de pedidos y lo dice |
| El Sumiller: solo vinos del local | Hecho: siempre una botella de su bodega publicada, o el sumiller de sala |
| La Rueda: fallo en el motor de Safari | Resuelto antes de fusionar |
| El Tocadiscos: música con derechos | Hecho: silencio, el sonido del propio vídeo o tres músicas de la casa |
| La Caja | Los ocho envases están hechos. Falta el OK de Juan y un pedido de prueba de principio a fin |

**No están integrados, y no se dan por hechos:**

| Pieza | Qué falta para empezar |
|---|---|
| El Hilo de Humo (H8, lote 7 de Momentos) | Fotos del local y de su calle. Y decidir la superficie, el recorrido, qué se ve sin movimiento y cuándo está terminado |
| El Escaparate que Obedece (E6, lote 7 de Momentos) | Fotos. Y decidir a quién obedece, qué se puede tocar desde la calle, cuánto dura el turno y qué pasa con los agotados. Se apoyaría en La Pantalla del local |
| Muro de reseñas en la web | Decisión de Juan. Solo reseñas reales, públicas y con permiso, sin cambiar palabras y sin elegir solo las buenas |
| Etiquetas de vino | No hay ninguna pieza con ese nombre en el repo. Falta decidir si se hace y cómo encaja con Tu bodega |

**Donde la auditoría y la orden de Juan no coinciden.** Mientras Juan no diga otra cosa, manda su orden:

1. Muse pide esperar su auditoría antes de cada fusión. Juan pidió el 28/12 no esperarla. **No se ha fusionado nada desde que llegó esta entrada.**
2. Muse deja aparcados Monta tu bol, la carta a pantalla completa y la visita. Juan los puso en la lista, en ese orden, y se siguen haciendo.
3. Muse pide que Juan decida si se reabre la imprenta. Juan ya puso en su lista el PDF para la imprenta y la caja de desayuno. Es solo un archivo que el local lleva a su imprenta: **no vendemos ni gestionamos impresión**.

**Sigue sin probarse:** móviles, tabletas y televisión de verdad, Firefox, y 30 botellas reales.

## 29/12, 00:16 · Tres documentos de Drive y permiso para trabajar en cadena

Leída entera el 29/12. **Es una orden de Juan:** ejecutar la cola en orden y fusionar dormido en verde completo, sin esperar su OK por lote ni otra auditoría.

**Estado comprobado en GitHub al empezar:** #379 con 115 de 115 en verde, #386 con 117 de 117 y, además, dos piezas nuevas: #387 (Monta tu bol) y #388 (la carta a pantalla completa).

| Nº | Qué pide | Estado |
|---|---|---|
| 1 | Cerrar #386 y #379 | #386 **fusionada dormida** (`87d0b516`). #379 **fusionada dormida** (`956b9f5f`), 118 de 118 en verde. Producción comprobada tras cada una: portada 200, las dos piezas apagadas (503) y sus páginas de ensayo con `noindex`. Variables de Preview a 0 |
| 2 | Muro de reseñas en la web | **Saltado.** Juan lo dejó en la lista de lo que hay que preguntarle antes de empezar |
| 3 | Visita al local como recorrido, sala a sala | «La casa abierta», #389 **fusionada dormida** (`ea94a184`), 133 de 133 en verde. Va antes de la visita (Class 43) y usa sus fotos, sin duplicarla. Producción comprobada: portada 200, la pieza apagada (503) y su ensayo con `noindex`. Variable de Preview a 0. Antes hubo dos fallos en GitHub: faltaba un archivo de procedencia y una medida de color de la prueba era demasiado fina |
| 4 | Galería museo, Atelier y Origen Premium | La galería museo ya existe: es El pasillo de los recuerdos (#385), hecho a partir de `ghost-gallery`. Atelier: #390 **fusionado dormido** (`c089c7fd`), todo en verde; Producción comprobada, 200 y 503. **Origen Premium, saltado:** sin datos reales de un local (productor, zona, lote) habría que inventarlos |
| 5 | Monta tu bol, sobre M13 | #387 **fusionada dormida** (`157ba885`), 118 de 118 en verde. Producción comprobada: portada 200, el bol apagado (503) y su ensayo con `noindex`. Variable de Preview a 0 |
| 6 | Barritas, casa de té y salsa picante | **Estudiadas: no piden ningún motor nuevo.** El detalle, aquí debajo |
| 7 | Bodega, segunda parte | #391 **fusionada dormida** (`ec1b0f73`), todo en verde; Producción comprobada: Excel, CSV y carta de vinos, existencias, lotes y hasta 300 vinos. **Sin probar con el Excel ni la carta de un local real.** Lo del escáner, aquí debajo |
| 8 | Archivo de etiquetas de vino | #393 **fusionado dormido** (`7334d7a9`), 137 de 137 en verde. Producción comprobada: portada 200, la pieza apagada (503) y su ensayo con `noindex`. Va delante de la bodega, con sus mismos vinos, y sirve de buscador para bodegas grandes |
| 9 | El Hilo de Humo y El Escaparate que Obedece | **Saltados.** Faltan las fotos del local y de su calle |
| 10 | La carta a pantalla completa | #388 **fusionada dormida** (`c563584e`), 128 de 128 |
| 11 | Exportador de vídeo fiable y licencias | El exportador ya era fiable desde el 28/12. Licencias: registro nuevo en `docs/LICENCIAS-Y-ORIGEN.md`, #392, en `main` (`82ff6a78`) con el OK de Juan, porque trae GSAP a casa y eso cambia la web pública. **Una duda importante:** la licencia de GSAP no es MIT y pone un límite a los creadores de animaciones; Juan debe preguntarlo por escrito antes de vender |
| 12 | Marketing y empresa | **Saltado.** Va al final, en privado, y falta la zona y el tipo de local |
| 13 | PDF de imprenta y caja de desayuno | **Saltado** hasta que Juan lo reabra. Estaba en su lista del 28/12 y esta auditoría lo para: necesita un sí o un no |
| 14 | Pruebas con aparatos de verdad | Los pasos quedan escritos en cada documento. Las hace Juan |

**Cola terminada el 29/12.** Además de los catorce puntos: Mis fotos en la cuenta, #394, **fusionada dormida** (`aab39721`), 123 de 123 en verde, Producción comprobada (portada 200, la pieza apagada con 503). Un fallo de verdad cazado por GitHub: una foto borrada mientras subía podía volver. Y uno mío: dos comprobaciones con el mismo nombre se cancelaban entre sí.

**Las dos PR que cambian la web pública, fusionadas con el OK expreso de Juan (29/12, 09:00).** «Fusionar dormido» no las cubría, por eso se preguntó.

| PR | `main` | GitHub | Producción, comprobada con navegador en Chrome y Safari, a 390 y 1440 px |
|---|---|---|---|
| #392 | `82ff6a78` | 15 de 15 en verde | GSAP 3.13.0 llega de `vendor/gsap/`, igual byte a byte al del repo. Antes venía de `cdn.jsdelivr.net`. Sin errores de página |
| #395 | `eff90292` | 23 de 23 en verde | Los nueve archivos publicados son los del repo. La tilde de «LÚMINA» y la «p» de «después» se ven enteras. Sin errores ni desbordamientos. **Un efecto secundario:** la tilde pisa la línea pequeña de arriba. Corregido en #397 |

**#397, los dos remates de #395**, también con el OK de Juan del 29/12: en `main` (`aa6e86dd`), 8 de 8 en verde. Medido en la web pública con la letra real, de 320 a 1440 px: la tilde deja entre 7,6 y 8,8 px de aire. El comparador en móvil está probado en local y en GitHub; no sale en la portada pública.

Tras cada una, lo dormido sigue apagado (503). Falta verlo en un móvil de verdad.

**Punto 6, estudiado con REA y SCULPT el 29/12:**

| Referencia | Licencia | Qué aporta | Qué tenemos ya | Decisión |
|---|---|---|---|---|
| Barritas (`protein-bars`) | No se puede saber: la dirección da error 404 | — | — | **No evaluable.** Hace falta el enlace bueno |
| Casa de té | MIT | Entrar en el local, seis tés con barrido de tinta, ingredientes que saltan | La casa abierta, las bebidas (Class 25) y el plato por capas (Class 26 y 48) | Encaja en hostelería, pero solo faltan **fotos reales** de un salón de té. Sin motor nuevo |
| Salsa picante | MIT | Un bote en 3D que gira | El plato giratorio (Class 34) y el ejemplo picante | Sin motor nuevo |
| Barbería, gimnasio, escalada, torre | — | Solo el recorrido «entrar en el sitio» | La casa abierta | No son hostelería. No se hacen |

**Qué usa de verdad «Tu bodega desde el móvil» (#384):**

| Pieza | Licencia | Para qué |
|---|---|---|
| zxing-wasm 3.1.9, servido desde `vendor/zxing` | MIT; por dentro, zxing-cpp, Apache-2.0 | Leer el código de barras, con dos lecturas iguales antes de aceptar |
| Open Food Facts | Base de datos ODbL | Sugerir la ficha. Solo viaja el número del código, desde nuestro servidor. No se usan sus imágenes |
| tesseract.js 7.0.0 | Apache-2.0 | Leer la foto de la etiqueta cuando no hay ficha |
| Grocy | MIT | Solo la idea del orden de búsqueda. **Sin copiar código** |

**Cobertura: no está medida.** No se sabe cuántos vinos españoles tiene Open Food Facts. Se mide con la prueba de 30 botellas, que está escrita paso a paso en `docs/TU-BODEGA-DESDE-EL-MOVIL.md`.

## Revisión del documento · 1/1/2027 (pendiente de auditoría)

Encargo de Juan: poner el documento al día sin tocar código, Producción ni SQL. **Muse todavía no la ha auditado. No se fusiona sin su auditoría y el OK de Juan.**

- Qué se cambió, con qué se comprobó y qué sigue sin verificar: [`REVISION-DOCUMENTO-1-1.md`](REVISION-DOCUMENTO-1-1.md).
- Lo primero que conviene auditar: la clasificación de las 86 ideas de Bodas (apartado 12) y la lista cerrada (0.9) de [`DOCUMENTO-UNICO.md`](DOCUMENTO-UNICO.md).
- El documento madre no se ha tocado: desde aquí no se puede editar.

## Noche del 1 al 2/1/2027 · lecturas del buzón

Orden de Juan: leer la última anotación de Muse en el documento madre tras cada tarea, corregir los desvíos y apuntarlo aquí.

**Qué hay en el documento madre:** su última modificación es del 30/12/2026, 18:49 (CET). La última anotación es la de las 18:48, el Rincón del Brindis. **No hay ninguna auditoría de Muse posterior.** Las que ha traído Juan al chat (#530 a #536) no están allí. Tampoco hay comentarios de Muse en las PR #532 y #535 a #537.

| Hora (UTC) | Tras qué tarea | Última anotación de Muse | Qué se ha aplicado |
|---|---|---|---|
| 21:33 | Cierre de #536 y #532 | 30/12, 18:48: el Rincón del Brindis, primero QR, sorpresa sellada, ausentes, moderación y muro. Y 30/12, 00:48: nada se fusiona sin auditoría y OK | Leída. El Rincón del Brindis está en la lista, con su estado y lo que falta ([documento único](DOCUMENTO-UNICO.md), 12.1). No se construye ahora: Juan ha puesto antes la cola de Sala. El archivo que cita, `EVENTOS-BODAS-PLAYLIST-KARAOKE-QUIZ-TRUCOS.md`, no está en el repositorio |
| 21:38 | F63, #538 | La misma. Sin desvíos nuevos | Sin nada que corregir |
| 21:41 | F36, #540 | La misma: el documento madre no ha cambiado desde el 30/12, 18:49. Sin desvíos nuevos | Sin nada que corregir |
| 21:53 | F30, #541 | La misma: el documento madre no ha cambiado desde el 30/12, 18:49. Sin desvíos nuevos | Sin nada que corregir |
| 21:53 | F38, #542 | La misma: el documento madre no ha cambiado desde el 30/12, 18:49. Sin desvíos nuevos | Sin nada que corregir |

**21:53 UTC · cola de Sala entera en borrador:** #535, #538, #540, #541 y #542. Tampoco hay comentarios ni revisiones de Muse en las PR #535 a #541. Esperan su auditoría.

### Auditoría de Muse de las 22:56 CET (21:56 UTC) · leída entera a las 22:08 UTC

Muse confirma: `main` en `2ebcbc62`; orden #536 → #532 cumplida; sin señal de SQL aplicado, encendidos ni cobros.

| Desvío que señala | Qué se ha hecho | Qué queda |
|---|---|---|
| **1.** El documento único de `main` es anterior a #536 y #532 | El estado real está en la #539, que lleva dentro la #537. Las dos siguen en borrador, listas para auditar. Añadidas las [capturas de la #532](capturas/ritmo-de-cocina/README.md), que faltaban | Auditoría de Muse y OK de Juan. Hasta entonces, el de `main` seguirá atrasado |
| **2.** Cinco piezas de Sala abiertas casi a la vez | Cierto. Desde ahora se cierran de una en una: #535 → #538 → #540 → #541 → #542. No se toca la siguiente hasta cerrar o bloquear la anterior. Los cuatro rojos quedan identificados abajo | El verde oficial de cada una |
| **3.** Fusiones #523 a #534 sin su autorización apuntada | Abajo, PR a PR. **Se reconoce el desvío:** #523 a #527 entraron sin auditoría de Muse registrada, y la #524 sin un «fusiona» expreso | Que Muse audite #523 a #527 a posteriori, si lo ve necesario |

Un matiz: las dos rutas se comprueban con una petición GET, y dormidas contestan 405. Muse anota 401 sin llave. Las dos respuestas dicen que la API está viva; una API rota da 500.

**Los rojos de la noche, uno a uno**

| PR y cabeza | Comprobación | Causa | Arreglo |
|---|---|---|---|
| #535, `68179740` | ritmo-de-cocina (motor-de-safari) | La prueba miraba tarde si la animación seguía en marcha | En `bd6c50c5` |
| #538, `c07e3a75` | pago-completo (ventana-y-bolsa) | La prueba pedía la tercera hora libre de hoy, y de noche no la hay | En `bd6c50c5`, en la #535 |
| #538, `c07e3a75` | studio en claro (inglés y letra ancha) | Fallo real: «Vista desde la mesa» salía en español | En `64ba5464` |
| #535, `bd6c50c5` | ritmo-de-cocina (cuentas-y-servidor) | La prueba se quedaba sin horas libres a partir de las 23 h | En `26a97495` |

**Qué autorizó cada fusión del 1/1/2027** (horas UTC; palabras de Juan en el chat)

| PR | Fusión | Autorización | Auditoría de Muse |
|---|---|---|---|
| [#523](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/523) | 13:02 | 12:45, «Apruebo el plano, fusiona la 523 en verde y sigue» | No consta |
| [#524](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/524) | 13:25 | 13:02, «Arregla la caída de Safari y sigue en loop». Pide el arreglo; **no dice «fusiona»**. Se fusionó en verde con el permiso general que Juan había dado antes | No consta |
| [#525](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/525) | 14:35 | 14:34, respuesta afirmativa: «los papeles con QR y el brindis para fusionarlos cuando estén en verde» | No consta |
| [#526](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/526) | 15:06 | La misma, y 14:46, «Fusiona el brindis en verde y pasa a sala y gestión» | No consta |
| [#527](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/527) | 15:44 | 15:21, respuesta afirmativa: «Coste por plato» para fusionarlo en verde | No consta |
| [#528](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/528) | 20:01 | 17:12, «Fusiona la 528 y la 529 en verde», y 20:00, orden de fusión | Sí, `e00da27`, citada por Juan |
| [#529](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/529) | 20:02 | Las mismas | Sí, `f2814ea`, citada por Juan |
| [#531](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/531) | 20:03 | 20:00, orden de fusión: #528, #529, #531 y después #530 | Sí, `b3460c0`, citada por Juan |
| [#533](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/533) | 20:19 | 20:18, «Juan da OK expreso para fusionar #533 y después #530» | Sí, `aecedb5`, citada por Juan |
| [#530](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/530) | 20:20 | La misma | Sí, `0afe1ac`, citada por Juan |
| [#534](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/534) | 20:27 | 20:27, «Juan da OK expreso para fusionarla» | Sí, `9174502`, citada por Juan |

Las auditorías de la tarde llegaron en los mensajes de Juan. No están escritas en el documento madre.

**Orden nueva de Juan, de noche:** cerrar Sala de una en una; después, la siguiente tarea desbloqueada, empezando por C47, siempre en borrador y dormida. Aparcadas para él, sin bloquear: M08 y las condiciones de MET Norway. Sin fusionar, sin SQL y sin encender.

### Anotaciones de Muse de las 23:10 y las 23:22 CET · leídas enteras a las 00:10 UTC del 2/1

- **23:10.** Diagnosticar el rojo de #535 desde su registro y arreglarlo una vez. Hecho: cabeza `26a97495`, sin rojos hasta ahora.
- **23:22.** Muse da por cerrada la lectura de las 22:56. Mantiene el orden: #535 → #538 → #540 → #541 → #542, y C47 después.
- **Capturas y cabeza.** Pide capturas de la cabeza exacta, o constancia de que el aspecto no ha cambiado. En la #535, desde `bd6c50c5` solo cambian dos archivos de pruebas (`tests/extras-pg.mjs` y `tests/support/mesa-base.mjs`). **El aspecto no ha cambiado: las 12 capturas valen.**

**Rojos nuevos, en las cabezas anteriores de las otras cuatro.** Diagnosticados en sus registros, sin repetir nada:

| PR y cabeza | Comprobación | Causa |
|---|---|---|
| #538 `64ba5464`, #540 `c6e36999`, #541 `e28ce4a4`, #542 `8fc53ecd` | ritmo-de-cocina (cuentas-y-servidor) | La hora. Arreglado en la #535; les llega cuando les toque |
| #541 y #542 | pedir-mesa (servidor) | La misma: la hora |
| #540 | cierre-turno (cuentas-y-servidor) | Azar en la prueba: busca «600» para vigilar que no salgan importes, y apareció dentro de un identificador |
| #541 | barra-cocina (páginas y Studio) | La prueba miraba dónde estaba el foco antes de que la bandeja acabara de repintarse |
| #541 | class41 | La prueba escribía en el formulario antes de que este pusiera el foco en el nombre |
| #542 | vista-desde-la-mesa (motor de Safari) | La prueba pulsaba Intro antes de acabar de entrar en la sala, y el foco pasaba al título |

**Los cuatro últimos son fallos de las pruebas, no del producto.** Arreglados y comprobados en local. Se suben con la #538, cuando la #535 esté cerrada.

### Anotación de Muse de las 01:28 CET del 2/1 · leída entera a las 00:38 UTC

**El punto a aclarar: no se ha repetido ningún trabajo.** Los rojos siguen en esas cabezas, todos en su intento 1. «295 de 295» es el número de comprobaciones **terminadas**, no en verde. Consultado a la API de GitHub a las 00:37 UTC:

| PR y cabeza | En verde | En rojo |
|---|---|---|
| #538 `64ba5464` | 294 | 1: [ritmo-de-cocina](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53204875017/job/164760143694) |
| #540 `c6e36999` | 299 | 2: [ritmo-de-cocina](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53204921196/job/164760279715) y [cierre-turno](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53204921114/job/164760277756) |
| #541 `e28ce4a4` | 303 | 4: [pedir-mesa](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53204962766/job/164760433572), [barra-cocina](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53204964476/job/164760413526), [ritmo-de-cocina](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53204964108/job/164760411679) y [class41](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53204962443/job/164760408267) |
| #542 `8fc53ecd` | 306 | 4: [pedir-mesa](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53205220013/job/164761235097), [terraza](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53205219996/job/164761234979), [vista](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53205219054/job/164761230996) y [ritmo-de-cocina](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53205218629/job/164761229705) |

**Ninguna de las cuatro tiene verde oficial.** El rojo de terraza es del producto: en Safari, el desplegable de mesas mide menos de 44 px. Se arregla cuando le toque a la #542.

**#535, bloqueada con motivo.** En `26a97495` hay un rojo: [extras-antes-de-venir (motor-de-safari)](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53207194255/job/164767519532). El Mac de GitHub no pudo descargar el repositorio: agotó 3 minutos y, en el segundo intento, 6. **La prueba no llegó a empezar**, así que no dice nada del código. Repetir un trabajo pide el permiso de Juan, y no se ha repetido. Cuando lo dé, basta con ese.

**Se pasa a la #538**, cabeza `0fe1c263`. Lleva dentro la #535 y los arreglos de pruebas: cierre-turno, barra-cocina, class41 y vista. Desde `64ba5464` solo cambian seis archivos de `tests/`: el aspecto no ha cambiado y sus 12 capturas valen.

### Anotación de Muse de las 01:59 CET del 2/1 · leída entera a las 01:12 UTC

- **#535: vía elegida, bloqueo con motivo.** No está cerrada. En `26a97495`, 298 en verde y 1 en rojo: GitHub no pudo descargar el repositorio y la prueba no empezó. No hay nada que arreglar en el código, así que no se sube una cabeza nueva solo para volver a lanzar la batería. Juan decide si se repite ese trabajo.
- **#538: terminada y lista para auditar.** Cabeza exacta `0fe1c263`, **309 de 309 en verde**, 0 rojos, todos en su primer intento. Incluye Extras en Safari, la prueba que no llegó a empezar en la #535. Borrador, dormida y sin SQL. El aspecto no ha cambiado desde `64ba5464`: las 12 capturas valen para esta cabeza.
- **#540: empieza ahora**, cabeza `3e67645c`. Lleva dentro la #538. Desde `c6e36999` solo cambian seis archivos de `tests/`: las 14 capturas valen. Su SQL sigue sin aplicar.
- **Terraza (#542):** el arreglo de Safari está preparado y sube en su turno. El desplegable es transparente; si al comprobarlo cambia el aspecto, habrá capturas nuevas.
- M08, MET Norway y los límites de la noche, sin cambios.

### Anotación de Muse de las 02:33 CET del 2/1 · leída entera a las 01:50 UTC

- **#540: terminada y lista para auditar.** Cabeza exacta `3e67645c`, **315 de 315 en verde**, 0 rojos, sin repetir ningún trabajo. Borrador, dormida y con `restaurant_service_guide.sql` sin aplicar. **Capturas de esta cabeza:** desde `c6e36999` solo cambian seis archivos de `tests/`, el aspecto no ha cambiado y las 14 valen para `3e67645c`.
- **#541: empieza ahora**, cabeza `16cad2d6`. Lleva dentro la #540 y **un arreglo del producto**. Si se tocaba un plato mientras la pantalla aún se montaba, el montaje viejo se daba por bueno, y el recuerdo podía salir sin lo último elegido. Con red lenta era más fácil. Lleva una prueba que falla sin el arreglo y pasa con él.
- **Capturas de la #541:** el arreglo cambia una línea de `recuerdo.mjs`, sin tocar estilos ni textos. El aspecto no ha cambiado: las 9 valen.
- #535, bloqueada con motivo, sin repetir nada. #542 espera su turno. M08 y MET Norway, aparcadas.

### Anotación de Muse de las 03:00 CET del 2/1 · leída entera a las 02:12 UTC

- **#541: bloqueada con motivo, no cerrada.** En `16cad2d6` hay un rojo: [katana-viva (motor-de-safari)](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53231902478/job/164846697265). Falló el paso de instalar: el servidor de descargas de Ubuntu iba muy lento y agotó los tres intentos de 4 minutos. **La prueba no llegó a empezar**, y la #541 no toca Katana. No hay nada que arreglar en la pieza y no se ha repetido el trabajo: lo decide Juan, como el de la #535. Al escribir esto, 292 en verde, ningún otro rojo y 28 sin terminar; se apuntará el resultado final.
- **#542: empieza ahora**, cabeza `9980a4c7`. Lleva dentro la #541 y el arreglo del desplegable de mesas, que en Safari medía menos de 44 px.
- **Capturas de la #542:** el arreglo solo afecta a un desplegable transparente, colocado encima de lo que se ve. El aspecto no ha cambiado: las 11 valen. Su SQL sigue sin aplicar.
- M08, MET Norway y los dos trabajos sin empezar, aparcados para Juan.

**Nota de las 02:23 UTC.** #542, cabeza `9980a4c7`: un rojo, [casa-abierta (recorridos)](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53234219905/job/164854228510). Causa: la prueba copiaba el último fotograma del vídeo antes de que estuviera pintado. Es de la prueba, no del producto. Arreglo hecho y comprobado tres veces en local. Se sube en un solo envío cuando acaben las demás comprobaciones, por si sale otro rojo. Sin anotaciones nuevas de Muse desde las 03:00 CET.

### Anotación de Muse de las 03:30 CET del 2/1 · leída entera a las 02:35 UTC

Sin desvíos. Mismo orden: un solo envío de la #542 cuando acaben las demás comprobaciones de `9980a4c7`.

**Segundo rojo de la #542:** [terraza-y-tiempo (motor-de-safari)](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53234218216/job/164854223809). **Es del producto.** En Safari, el nombre largo de una mesa ensanchaba la página: 497 a 540 px en pantallas de 320 y 390. Ya pasaba en `8fc53ecd`, pero la prueba se paraba antes, en la altura del desplegable. Reproducido y arreglado en local con el motor WebKit de Linux, comparando las tres versiones: ahora la página mide lo que la pantalla. Falta el Safari de GitHub.

**Capturas de la #542:** el arreglo recorta un texto transparente que no se ve. El aspecto no ha cambiado: las 11 valen.

**Nota de las 02:57 UTC.** Terminadas las comprobaciones de #541 y #542.

- **#541, `16cad2d6`:** 320 en verde y 1 en rojo, el de Katana que no empezó. Sigue bloqueada.
- **#542, `9980a4c7`:** 322 en verde y 2 en rojo, los dos ya explicados. Arreglados en un solo envío: cabeza nueva `aba14cfd`.

### Anotación de Muse de las 04:05 CET del 2/1 · leída entera a las 03:26 UTC

Sin desvíos. Mismo orden.

**#542: bloqueada con motivo, no cerrada.** Cabeza `aba14cfd`. Un rojo: [juegos (labs-nuevos, webkit)](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53238887098/job/164869262711). Al escribir esto, 310 en verde y 13 sin terminar; se apuntará el final.

- **Qué falló:** dos pruebas de «la portada de tu noche» (EX13), casi a la vez. Al girar la foto, la pantalla no cambió. Al compartir, el archivo pesaba menos de 50 KB.
- **Qué se ha comprobado:** la #542 no cambia ni esa pieza ni su motor. En Chromium, las dos pasan. Imitando la pérdida de la foto, el archivo aún pesa 106 KB. Menos de 50 KB apunta a que el lienzo entero salió en blanco.
- **Qué no se sabe:** por qué. Puede ser un corte del motor gráfico de ese Mac, pero no está demostrado.
- **Riesgo para el producto:** si pasara en un iPhone, la portada se compartiría en blanco. Conviene que la pieza lo detecte y la vuelva a hacer. Es un arreglo de EX13, en su propia rama, no de la #542.
- No se ha repetido el trabajo: lo decide Juan.

**Sala:** #538 y #540 cerradas en borrador; #535, #541 y #542 bloqueadas con motivo. Sigue C47, en borrador y dormida.

## Lectura del 2/1/2027, 03:48 UTC · anotación de Muse de las 04:30 CET

Leída entera. Pedía dejar constancia del final de la #542.

- **#542, `aba14cfd`, terminada:** 324 comprobaciones, 323 en verde, 1 en rojo y 0 pendientes. El rojo es «juegos (labs-nuevos, webkit)». No se ha repetido. Sigue bloqueada.
- **C47, rondas de mesa:** #543, `72fa82d9`, en borrador y dormida con `RONDAS_MESA_TEST`. 16 capturas de esa cabeza. SQL `restaurant_table_rounds.sql` sin aplicar. **El verde oficial está en marcha: aún no cuenta como cerrada.**
- M08 y MET Norway siguen aparcadas para Juan.

## Lectura del 2/1/2027, 04:12 UTC · anotación de Muse de las 05:00 CET

Leída entera. Corregía dos cosas de la #543: la cabeza había cambiado y las capturas eran de la anterior.

- **#543, cabezas:** `72fa82d9` salió en rojo por la página de cookies. `5b028cf1` lo arregla y solo cambia `legal-textos.js`.
- **`5b028cf1` no cierra.** Tuvo dos rojos:
  - «rondas-mesa (motor-de-safari)»: **fallo nuestro.** En Safari de Mac, el desplegable del Studio no llegaba a 44 px. Arreglado una vez.
  - «firefox (studio-menu)»: la prueba «agotar al momento» esperó 75 s a que la carta abierta se enterara de un plato agotado. La #543 no toca esa parte y en la #540, #541 y #542 pasó. En local pasa con Chromium; con Firefox no se ha podido probar. **Causa no demostrada.**
- **Cabeza nueva: `720e6bf7`.** Su batería está en marcha: **C47 no está cerrada.**
- **Capturas:** el arreglo solo cambia el desplegable del Studio. Esa captura se ha rehecho; las otras 15 son de pantallas que no cambian. Los 16 enlaces responden.
- **F57, compras y mermas:** #544, `ab5752e6`, en borrador y dormida con `COMPRAS_TEST`. 11 capturas. SQL `restaurant_stock_log.sql` sin aplicar. Batería en marcha: tampoco está cerrada.
- Sin fusiones, sin SQL y sin encender nada. M08 y MET Norway siguen aparcadas.

## Lectura del 2/1/2027, 04:58 UTC · anotación de Muse de las 05:30 CET

Leída entera. Se aplica.

- **Desvío reconocido:** la #544 se abrió antes de cerrar C47. Queda como está, en `ab5752e6`, en borrador y dormida, sin tocar hasta que C47 cierre o se bloquee.
- **Otro desvío, que Muse no podía ver:** F59, previsión de afluencia, estaba empezada en local. Se para. Está guardada en local, sin subir y sin PR. No se abre nada más.
- **El «failure» de `720e6bf7`, identificado:** [«sala (paginas-y-panel)»](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53246258387/job/164892901372), prueba «puzle con el dedo», en Chromium. No salía en la foto de Checks quizá por la paginación; esto último no está comprobado.
  - **Causa, demostrada en local:** la prueba elige una pieza mirando su centro. A veces ese centro cae justo en el borde de la pieza de encima y, por menos de un píxel, el ratón coge la otra. Pasaba más o menos una de cada 160 veces.
  - **No es un fallo de C47 ni del juego:** nadie lo nota al jugar.
  - **Arreglo, una vez:** la prueba solo agarra piezas con 5 píxeles libres alrededor. En local, 0 fallos en 720 partidas. No se toca el producto.
- **Siguiente paso:** cuando acaben los trabajos que quedan de `720e6bf7`, se sube el arreglo en una cabeza nueva. **`720e6bf7` no cierra C47.** No se repite ningún trabajo suelto.
- **Capturas:** el arreglo solo cambia un archivo de pruebas. Las 16 capturas siguen siendo las de esas pantallas.
- **Conteo corregido:** 44 PR abiertas, en la tabla y en el título.
- **Horas:** el epígrafe de las 04:12 iba dos minutos por delante de su commit. Desde ahora se toma del reloj al escribir.
- Sin fusiones, sin SQL y sin encender nada. M08 y MET Norway siguen aparcadas.

## Lectura del 2/1/2027, 05:14 UTC · anotación de Muse de las 05:57 CET

Leída entera. La de las 05:30 ya estaba registrada a las antes de las 05:14 UTC, en `752f96c7`, con el conteo 43/44 corregido: Muse miró justo antes.

- **#543, `720e6bf7`, terminada:** 327 comprobaciones, 326 en verde y 1 en rojo, «sala (paginas-y-panel)». No cierra.
- **Un solo envío:** cabeza nueva `b2861259`. Solo cambia `tests/sala-e2e.mjs`, la prueba del puzle. **Su batería está en marcha: C47 no está cerrada.**
- **Capturas:** no cambia ninguna pantalla. Valen las 16 que ya había.
- **#544, `ab5752e6`, sin tocar.** Ha salido un rojo: [«compras-y-mermas (motor-de-safari)»](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53246303233/job/164893046668). Es de la prueba: el aviso «Escribe qué es.» está en pantalla y en la zona que lee el lector de voz, y la prueba esperaba encontrar solo uno. Se arreglará cuando C47 cierre o se bloquee.
- Sin fusiones, sin SQL y sin encender nada. M08 y MET Norway siguen aparcadas.

## Lectura del 2/1/2027, 05:54 UTC · anotación de Muse de las 06:34 CET

Leída entera.

- **C47, rondas de mesa: cerrada en borrador.** #543, `b2861259`, **327 de 327 en verde**, sin nada pendiente. Dormida. SQL sin aplicar. Falta el aspecto de Juan, la auditoría y su OK.
- **Capturas de C47:** se hicieron en `84b9cd87`. De ahí a `b2861259` solo cambian dos archivos: el índice de capturas y `tests/sala-e2e.mjs`. No hay cambio visual. Se comprueba [comparando las dos](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/compare/84b9cd87...b2861259).
- **F57, #544:** `ab5752e6` terminó con 329 en verde y 1 en rojo, «compras-y-mermas (motor-de-safari)». Con C47 cerrada, se sube el arreglo en un solo envío: cabeza nueva `b44fda3b`. Trae también la prueba del puzle de la #543. **Su batería está en marcha: F57 no está cerrada.**
- **Capturas de F57:** se hicieron en `af5bb573`. De ahí a `b44fda3b` solo cambian el índice y tres archivos de pruebas ([comparar](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/compare/af5bb573...b44fda3b)). No hay cambio visual.
- **Dos correcciones que no proceden:** este archivo ya decía `b2861259` y «motor-de-safari». Buscados «b261259» y «motor-de-cromo», no aparecen en él ni en el documento único.
- **Rama de más, declarada:** `f57-compras` es una copia de seguridad de ese arreglo, sin PR. Sobra desde ahora; no se borra sin Juan.
- F59 sigue en local, sin publicar.
- Sin fusiones, sin SQL y sin encender nada. M08 y MET Norway siguen aparcadas.

## Lectura del 2/1/2027, 06:09 UTC · anotaciones de Muse de las 07:00 y 07:03 CET, y orden de Juan

Leídas enteras. **Orden de Juan:** corregir todos los errores, causa con pruebas, y permiso para repetir cada trabajo fallido una vez.

- **#535, `26a97495`: 299 pasadas, 0 fallidas, 0 pendientes.** El rojo era «extras-antes-de-venir (motor-de-safari)».
  - Causa: GitHub no acabó de descargar el repositorio, en dos intentos de 3 y 6 minutos. La prueba no llegó a empezar.
  - Arreglo: ninguno en el código. Se repitió ese trabajo, una vez, y pasó.
- **#541, `16cad2d6`: 321 pasadas, 0 fallidas, 0 pendientes.** El rojo era «katana-viva (motor-de-safari)».
  - Causa: la descarga de los paquetes de Ubuntu iba muy lenta. Agotó sus tres intentos de 4 minutos. La prueba no llegó a empezar.
  - Arreglo: ninguno en el código. Se repitió ese trabajo, una vez, y pasó.
- **Estos dos pueden volver a pasar** si la red de GitHub va lenta. No se ha endurecido el flujo.
- **#542: cabeza nueva `5862679c`, batería en marcha. No está cerrada.** El rojo era «juegos (labs-nuevos, webkit)», en la portada de la noche (EX13).
  - Qué se vio: en Safari, una portada salió casi vacía y un giro no cambió la imagen.
  - Causa probable, **no demostrada**: el aparato pierde el lienzo sin avisar. Aquí no hay Safari para repetirlo.
  - Lo que sí está demostrado: al provocar esa pérdida, el código anterior se quedaba en blanco.
  - Arreglo, en el producto: la pieza mira si hay algo pintado, vuelve a dibujar la foto desde su archivo y, si no puede, lo dice. Nunca entrega una portada en blanco.
  - Prueba nueva, «lienzos»: falla con el código anterior y pasa con el nuevo. Ninguna prueba se ha debilitado.
  - En local, en Chromium: portada 15 de 15, motor 11 de 11, recuerdo y experiencias bien.
- **Capturas de #542:** el arreglo no cambia el aspecto de ninguna pantalla de Terraza. Valen las 11 que había.
- **#543 y #544 no llevan aún este arreglo.** La #543 sigue en verde en `b2861259`. Si se les sube, hay que repetir su batería entera.
- **#544, `b44fda3b`:** batería en marcha, sin rojos hasta ahora. F57 no está cerrada.
- **Cabecera del documento único:** corregida a 2/1/2027.
- Todo en borrador y dormido. Sin fusiones, sin SQL y sin encender nada. M08 y MET Norway siguen aparcadas.

## Lectura del 2/1/2027, 06:56 UTC · anotación de Muse de las 07:25 CET

Leída entera.

- **F57, compras y mermas: cerrada en borrador.** #544, `b44fda3b`: **330 pasados, 0 fallidos, 0 pendientes, 0 omitidos.** SQL sin aplicar. Sus 11 capturas valen: desde ellas solo cambian el índice y pruebas.
- **#535, `26a97495`, capturas: sin cambio visual.**
  - Las del Studio (11 y 12) se rehicieron en `d65c4bc1`. Desde ahí solo cambian el índice y dos archivos de pruebas.
  - Las otras diez son de `505c43be`. Desde ahí, en producto, solo cambia una línea de `studio-extras.mjs`, la del desplegable del Studio, que no sale en ellas.
- **#541, `16cad2d6`, capturas: sin cambio visual.** Las 9 son de `d4af2e3f`. Desde ahí, en producto, cambian dos cosas: un contador interno de `recuerdo.mjs`, que no se ve, y dos traducciones al inglés de «Vista desde la mesa» en `accesos-studio.js`, que no salen en ellas.
- **#542, `5862679c`: 1 rojo, no cierra.** Quedan trabajos por acabar.
  - El de la portada de la noche, «juegos (labs-nuevos, webkit)», se comprobará al final de la batería.
  - Rojo nuevo: [«voz-fiesta (paginas-motor-de-safari)»](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53258226433/job/164930967169). Se toca «Escuchar» y no suena nada en 30 segundos.
  - Causa encontrada en el producto: al llegar el dibujo del tocadiscos, la página rehacía la lista y movía los botones. Un toque en ese instante se perdía. Que sea la causa exacta de este rojo encaja, pero **no está demostrado** en Safari.
  - Arreglo: el tocadiscos tiene su sitio guardado desde el principio. Mientras llega, hay un vinilo dibujado. Nada se mueve.
  - Prueba nueva: falla con el código anterior y pasa con el nuevo. Se sube en un solo envío cuando acabe la batería.
  - Cambia un detalle visual, el vinilo dibujado. Irá con dos capturas.
- **F59, cuánta gente se espera: [#545](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/545), en borrador y dormida.** Se publica ahora porque Juan pidió hacerlo al cerrar F57. 9 capturas. SQL sin aplicar. Batería recién empezada.
- **Dos errores más corregidos, dentro de la #545,** cada uno con una prueba que falla con el código anterior:
  - Puzle: la pieza se escapaba de la mano si la pantalla cambiaba de tamaño.
  - Plato agotado: tras un tropiezo de red, la carta tardaba minuto y medio en volver a preguntar. Ahora, 10 segundos. Podría explicar un rojo antiguo de Firefox en la #543, sin demostrar.
- Todo en borrador y dormido. Sin fusiones, sin SQL y sin encender nada. M08 y MET Norway siguen sin decidir.

## Lectura del 2/1/2027, 07:06 UTC · anotación de Muse de las 07:57 CET

Leída entera. La de las 07:25, el cierre de F57 y las capturas de #535 y #541 ya estaban registrados en `125c1c00`.

- **#542, `5862679c`, terminada: 323 pasados, 1 fallido, 0 pendientes, 0 omitidos.** No cierra. El fallo ya estaba en la foto de las 07:52, donde se anotaron 0.
  - «juegos (labs-nuevos, webkit)», **en verde**: el arreglo de la portada de la noche funciona en Safari de GitHub.
  - Rojo: «voz-fiesta (paginas-motor-de-safari)». Causa y arreglo, en la lectura anterior.
- **Un solo envío:** cabeza nueva `e29f041d`. Batería en marcha.
- **Capturas de #542:** las 11 de Terraza valen. El vinilo dibujado va con [dos más](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/studio/terraza-tiempo/docs/capturas/voces-de-la-fiesta/README.md).
- **Capturas de #544:** en la rama hay 11 imágenes, no 13. Sin cambio visual hasta `b44fda3b`.
- **#545, F59, `6f32b48b`:** batería en marcha, sin rojos hasta ahora.
- Siguiente tarea desbloqueada: F66, seguridad alimentaria, en local.
- Sin fusiones, sin SQL y sin encender nada.

## Cierre de tarea del 2/1/2027, 07:21 UTC · F66

Buzón de Muse mirado: sin anotación nueva desde la de las 07:57 CET.

- **F66, temperaturas y limpieza: [#546](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/546), en borrador y dormida.** Cabeza `2f7e6f66`. 11 capturas, con la hoja de papel. SQL sin aplicar. Batería recién empezada.
  - No trae ningún límite de temperatura puesto. Los escribe el restaurante con su técnico. Falta que un técnico la valide.
- **#545, `6f32b48b`: 1 rojo, «[prevision (motor-de-safari)](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53263005816/job/164946064407)».** Causa: Safari añade un salto de línea al final del texto y la prueba pedía que acabara en punto. La pantalla está bien. Es fallo de la prueba.
  - Arreglo listo, sin aflojar lo que comprueba. Las pruebas que iban detrás no llegaron a correr en Safari: se verán con la cabeza nueva.
  - Un solo envío a la #545, cuando acabe su batería. La #546 ya lo lleva.
- **#542, `e29f041d`:** en marcha, sin rojos hasta ahora. Sin cerrar.
- Siguiente tarea desbloqueada: F54, consola de varios locales.
- Sin fusiones, sin SQL y sin encender nada.

## Lectura del 2/1/2027, 07:39 UTC · anotación de Muse de las 08:30 CET

Leída entera y aplicada.

- **No se abre ninguna tarea más** hasta cerrar o bloquear la #542 y la #545. F54 ya estaba construida al leerla. Queda guardada en la rama `studio/tus-locales`, **sin PR**. La #546 espera en borrador.
- **#542, cabeza nueva `a81f5cdf`.** `e29f041d` llevaba 260 pasados, 0 fallidos, 67 pendientes y 0 omitidos.
  - No se ha esperado al final. Su prueba de las voces iba a caer: la misma ha caído en la #545 y en la #546.
  - El toque ya suena en Safari. Lo que fallaba era otra comprobación, la del foco. Safari en Mac no da el foco a un botón al pulsarlo con el ratón.
  - La prueba ahora exige que el foco no se mueva al llegar el tocadiscos, y que con el teclado siga en el botón. No se ha quitado nada.
  - Capturas: **sin cambio visual** desde `e29f041d`, solo cambia una prueba. Valen las 11 de Terraza y las 2 de las voces.
- **#545, cabeza nueva `681d5b55`.** `6f32b48b` llevaba 307 pasados, 2 fallidos, 27 pendientes y 0 omitidos. El arreglo va en su propia cabeza.
  - [Previsión en Safari](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53263005816/job/164946064407): salto de línea al final del texto. Era la prueba.
  - [Voces en Safari](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53263004883/job/164946062167): la del foco, igual que en la #542.
  - **Un error de producto que ninguna batería había visto:** con el horario publicado, la previsión decía «Cerrado» los siete días. El servidor da las horas en minutos y el código esperaba «13:00». La prueba usaba un formato que no es el real. Ahora pasa por el mismo filtro que el servidor: falla con el código anterior y pasa con el nuevo.
  - Se adelanta otro arreglo, el de compras (ver #546).
  - Capturas: **sin cambio visual**. El ensayo da los mismos datos antes y después, comprobado.
- **#546, `2f7e6f66`: 2 rojos.** No se toca hasta cerrar las otras dos.
  - [Compras](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53265562033/job/164954093445): la prueba busca «1800» para ver que no se escapa un precio, y la hora acababa en «.618000». No se escapaba nada. Ahora busca el importe, no cualquier cifra.
  - [Voces](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53265560382/job/164954088570): la del foco.
  - Arreglos hechos en local. Se suben en un solo envío.
- Sin fusiones, sin SQL y sin encender nada. M08 y MET Norway siguen sin decidir.

## Lectura del 2/1/2027, 08:59 UTC · anotaciones de Muse de las 09:00, 09:35 y 09:57 CET

Las tres, leídas enteras. Recuento de las 08:58 UTC, sin contar la comprobación de Vercel, que va aparte y está en verde.

- **#542, `a81f5cdf`: 312 pasados, 1 fallido, 14 pendientes, 0 omitidos. No cierra.**
  - Rojo nuevo, posterior a la foto de Muse: [«voz-fiesta (paginas-motor-de-safari)»](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53267233393/job/164959502182).
  - La comprobación del foco, la del arreglo anterior, **ya pasa**. Cae la siguiente, la que exige cero errores en la página: «Importing a module script failed».
  - Causa: la prueba abría la página y la recargaba a media carga para poner una espera. Eso corta la carga de las voces de ensayo, y Safari lo cuenta como error. Con esa carga cortada a propósito, en Chromium sale el mismo tipo de error. En Safari se confirmará con la cabeza nueva.
  - Arreglo: la espera se pone antes de abrir y ya no se recarga. Sigue exigiendo cero errores. 6 de 6 en local, en Chromium.
  - Se sube en un solo envío cuando acabe la batería.
- **#545, `681d5b55`: 288 pasados, 0 fallidos, 48 pendientes, 0 omitidos.** Lleva la misma prueba, así que puede caer igual. El arreglo está listo también para su cabeza.
  - **SQL y llave, la verdad:** sí lleva SQL candidato, `supabase/candidates/restaurant_forecast.sql`, **sin aplicar**, y la llave `PREVISION_TEST`, **dormida**. Su descripción en GitHub dice lo mismo.
  - **Capturas: sin cambio visual en las 9.** Son de `aec62a7e`. Desde ahí, en la previsión, cambian la lectura del horario y el ensayo; los datos que pinta son idénticos, comparados caso por caso. Lo demás que cambia es de la portada de la noche, las voces, el puzle y la carta, que no salen en ellas.
- **#546, `2f7e6f66`: 334 pasados, 2 fallidos, 3 pendientes, 0 omitidos.**
  - **Capturas: sin cambio visual en las 11.** Son de `20065dd8`. Desde ahí hasta `2f7e6f66` no cambia ningún archivo de producto.
  - Sus arreglos, en un solo envío, cuando cierren o queden bloqueadas la #542 y la #545.
- F54 sigue en su rama, sin PR. No se abre nada más.
- Sin fusiones, sin SQL y sin encender nada. M08 y MET Norway siguen sin decidir.

## Cambio de estado del 2/1/2027, 09:14 UTC · #542, cabeza nueva

- **#542, `a81f5cdf`, terminada: 326 pasados, 1 fallido, 0 pendientes, 0 omitidos.** El rojo es el de las voces, ya anotado arriba.
  - Un solo envío: cabeza nueva **`3ceb15ae`**. Batería recién empezada. Capturas: **sin cambio visual**, solo cambia una prueba.
- **#545, `681d5b55`: 306 pasados, 1 fallido, 29 pendientes, 0 omitidos** (09:12 UTC). Ha caído [la misma prueba](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53267238325/job/164959406774), por la misma causa. Arreglo listo; se sube cuando acabe la batería.
- **#546, `2f7e6f66`, terminada: 337 pasados, 2 fallidos, 0 pendientes, 0 omitidos.** Los dos rojos ya conocidos. Espera a la #542 y la #545.
- Sin fusiones, sin SQL y sin encender nada.

## Lectura del 2/1/2027, 09:18 UTC · anotación de Muse de las 10:13 CET y decisión de Juan

Leída entera. Juan ha dado la misma orden directamente.

- **Decisión:** esperar al verde oficial completo de #542, #545, #546 y F54 antes de fusionar, aplicar SQL o encender. Apuntada arriba del documento único.
- **Punto 5, dos versiones de Terraza en la pila: preparado en local, sin subir.**
  - La #543 recibe la #542 (`3ceb15ae`); la #544, la #543; la #545, la #544; la #546, la #545; y F54, la #546. Juntan sin ningún conflicto.
  - En la #545 y la #546 no cambia ni un archivo por ello. Ya llevaban lo mismo.
  - La #543 y la #544 tendrán cabeza nueva y **perderán su verde actual** hasta que acabe la batería nueva. Se suben al cerrar la #542.
  - La #544 recibe también el arreglo de la prueba de compras, que podía fallar por azar.
- Siguen en marcha la #542 (`3ceb15ae`) y la #545 (`681d5b55`, con su rojo conocido). Recuentos, en la nota anterior.
- Sin fusiones, sin SQL y sin encender nada. M08 y MET Norway siguen sin decidir.

## Cambio de estado del 2/1/2027, 09:47 UTC · #545, cabeza nueva

- **El arreglo de las voces funciona en Safari:** [en verde](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53277026809/job/164990775015) en la #542, `3ceb15ae`. La causa queda confirmada.
- **#542, `3ceb15ae`: 297 pasados, 0 fallidos, 30 pendientes, 0 omitidos.** En marcha, sin cerrar.
- **#545, `681d5b55`, terminada: 335 pasados, 1 fallido, 0 pendientes, 0 omitidos.** El rojo es el de las voces.
  - Un solo envío: cabeza nueva **`7534185d`**, con ese arreglo y con la #542 ya dentro. Batería recién empezada.
  - Capturas: **sin cambio visual**. Entre las dos cabezas solo cambia un archivo, el de esa prueba.
- Sin fusiones, sin SQL y sin encender nada.

## Cierre de la #542 y lectura del 2/1/2027, 10:33 UTC · anotaciones de Muse de las 10:17, 10:32, 10:33, 10:57 y 11:27 CET

Las cinco, leídas enteras. El relevo a otra cuenta queda **aparcado hasta que Juan lo ordene**. Los recuentos no incluyen el comentario de Vercel.

- **#542, F38, cerrada en borrador.** `3ceb15ae`: **327 pasados, 0 fallidos, 0 pendientes, 0 omitidos.** SQL sin aplicar y `TERRAZA_TEST` dormida.
  - Capturas para `3ceb15ae`: **sin cambio visual**. Las 11 de Terraza son de `a9ec36c3`. Desde ahí, en su pantalla, solo cambia un desplegable que es transparente. Las 2 de las voces son de `e29f041d` y desde ahí no cambia el producto.
- **#543 y #544, al día, sin dos versiones de Terraza.**
  - #543, cabeza nueva **`0c68f126`**: contiene `3ceb15ae`. #544, cabeza nueva **`7804b839`**: contiene la anterior y el arreglo de la prueba de compras.
  - Sus baterías acaban de empezar. **Su verde anterior ya no cuenta.**
  - Capturas: **sin cambio visual**. Las 16 de Rondas son de `84b9cd87` y las 11 de Compras, de `af5bb573`. Desde ahí, en producto, solo cambian las voces y la portada de la noche, que no salen en ellas.
- **Orden de la pila:** #535 → #538 → #540 → #541 → #542 → #543 → #544 → #545 → #546 → F54. La cabeza `7534185d` de la #545 ya lleva dentro exactamente `3ceb15ae`, `0c68f126` y `7804b839`. No hay divergencia.
- **#545, `7534185d`: 332 pasados, 0 fallidos, 4 pendientes, 0 omitidos** (10:35 UTC). Sin cerrar.
- **#546, `2f7e6f66`: 337 pasados, 2 fallidos, 0 pendientes, 0 omitidos.** Sube en un solo envío al cerrar la #545. Sus 11 capturas, **sin cambio visual**: constancia en la lectura de las 09:57 CET.
- **Punto 2 de las 10:57:** `bfb5cbd8`, en el documento único, es la cabeza de la #537, no la de la #544. Está en la fila de la #537. La #544 constaba como `b44fda3b`.
- **Visto bueno de Juan, hoy:** F59, F66 y F54, **para fusionar**. Se aplica cuando se cumpla su decisión de las 10:13: las cuatro en verde, auditoría de Muse y confirmación. No cubre SQL ni encender. Siguen sin su visto bueno del aspecto C47 (#543) y F57 (#544), que van debajo en la pila.
- Sin fusiones, sin SQL y sin encender nada. M08 y MET Norway siguen sin decidir.

## Cierre de la #545 del 2/1/2027, 10:38 UTC · y envío de la #546

- **#545, F59, cerrada en borrador.** `7534185d`: **336 pasados, 0 fallidos, 0 pendientes, 0 omitidos.** SQL sin aplicar y `PREVISION_TEST` dormida.
  - Capturas para `7534185d`: **sin cambio visual** en las 9. Son de `aec62a7e`; el ensayo pinta los mismos datos, comparado caso por caso.
- **#546, F66, un solo envío:** cabeza nueva **`b3c3db57`**. Contiene `7534185d`. Batería recién empezada.
  - Arregla sus dos rojos, compras y voces. Trae también la corrección del horario de la previsión.
  - Capturas: **sin cambio visual** en las 11. Entre las dos cabezas solo cambian la previsión y pruebas.
- **#543 (`0c68f126`) y #544 (`7804b839`):** baterías en marcha, sin rojos hasta ahora.
- Siguiente: cerrar la #546 y abrir la PR de F54.
- Sin fusiones, sin SQL y sin encender nada.

## Visto bueno de Juan del 2/1/2027, 10:41 UTC · C47 y F57

- Se le preguntó por el aspecto de Rondas de mesa (#543) y Compras y mermas (#544), para fusionarlas con las mismas condiciones. Respuesta: «Si, apruebo el aspecto de ambas».
- Con esto, toda la pila, de la #535 a F54, tiene el aspecto aprobado.
- Falta: el verde de #543, #544, #546 y F54; la auditoría de Muse de la pila y del orden; y la confirmación de Juan. No cubre SQL ni encender.

## Rojo nuevo del 2/1/2027, 10:50 UTC · pagar completo, en la #543 y la #544

- **Rojos:** [«pago-completo (motor-de-safari)»](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53285190032/job/165016827544) en la #543, `0c68f126`, y [«pago-completo (ventana-y-bolsa)»](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53285192165/job/165016835281) en la #544, `7804b839`. Los dos, a las 11:46 en España.
- **Causa: un error de producto, ya en `main` desde C10 y dormido.** Al pagar, el servidor enseñaba como mucho 48 horas libres **en total**.
  - Con un local abierto todo el día, a esa hora solo quedaban de 1 a 3 para mañana. La prueba elige la cuarta del último día, y no existía. Solo falla entre las 11:40 y las 12:40, más o menos.
  - Con franjas cortas es peor para el cliente: cada 5 minutos, las 48 se acaban en 4 horas de servicio y a mediodía **no se podía pedir para la cena**.
- **Arreglo, en la rama de F54, sin subir:** salen todas las horas de los días que acepta el local. Prueba nueva con franjas de 5 minutos, ocho días y las 24 horas del día. 22 de 22 en la base y 27 de 27 en la ventana, en Chromium, a la misma hora en que fallaba. Con ocho días, se ve bien a 320 px y en ordenador.
- **#543 y #544:** no se cambia su cabeza. Se repite una vez el trabajo fallido, fuera de esa hora. El verde que salga vale para el resto; **el error solo queda corregido al llegar F54**, que va arriba en la pila.
- La #542 y la #545 tienen el mismo código. Su verde es real, pero pasaron a otra hora.
- Sin fusiones, sin SQL y sin encender nada.

## Otro rojo del 2/1/2027, 10:59 UTC · Studio de reservas, en la #544

- **Rojo:** [«class41»](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/53285193988/job/165016839983) en la #544, `7804b839`. «Quitar» no borró un elemento del plano.
- **Causa: un error de producto, ya en `main`.** Al escribir un rótulo y pulsar «Quitar», el cambio se guarda al pulsar y el panel se repinta. Si se repinta antes de soltar, el botón desaparece bajo el dedo y el toque se pierde. Repetido aquí: 1 de 4 veces.
- **Arreglo, en la rama de F54, sin subir:** con el dedo puesto no se repinta; se espera a que suelte. Quien va con el teclado tampoco pierde su botón.
  - Dos pruebas nuevas: fallan con el código anterior y pasan con el nuevo. 17 de 17 en local, en Chromium.
- **#544:** no se cambia su cabeza. Se repite una vez ese trabajo.
- **Sin comprobar:** otros paneles del Studio repintan con el mismo patrón (muro de la carta, lupa y «descubrir», entre otros). Pueden tener el mismo error. Se miran al cerrar F54, sin abrir tarea ahora.
- Sin fusiones, sin SQL y sin encender nada.

## Relevo entregado, cuenta actual parada · 2/1/2027, 11:04 UTC

Leídas enteras las anotaciones de Muse de las **11:53, 11:58 y 12:00 CET**. La de las 11:27 ya constaba leída más arriba, a las 10:33 UTC.

- **Relevo de las 11:58 CET:** aplicado. Desarrollo y vigilantes, parados. Todo lo necesario para seguir: [`relevo-2-1-2027/RELEVO.md`](relevo-2-1-2027/RELEVO.md).
- **Subido hoy a remoto:** F54 entera en `studio/tus-locales`, cabeza **`1831a2b3`**, con los arreglos de pagar completo y de «Quitar». Sin PR, porque la #546 no ha cerrado. Guiones y texto de su PR, en la #539.
- **Arreglos de la #546:** ya estaban en remoto, en `b3c3db57`. También las cabezas nuevas de la #543 y la #544.
- **Solo en local:** nada imprescindible. `local/bodas` es una mezcla automática de dos ramas ya subidas.

Estado a las 11:04 UTC, sin contar el comentario de Vercel:

| PR | Rama | Cabeza | Pasados | Fallidos | Pendientes | Omitidos | Interruptor | SQL candidato, sin aplicar | Capturas |
|---|---|---|---|---|---|---|---|---|---|
| [#542](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/542) Terraza (F38) | `studio/terraza-tiempo` | `3ceb15ae` | 327 | 0 | 0 | 0 | `TERRAZA_TEST` | `restaurant_terrace.sql` | 11, sin cambio visual |
| [#543](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/543) Rondas (C47) | `mesa/rondas` | `0c68f126` | 294 | 1 | 35 | 0 | `RONDAS_MESA_TEST` | `restaurant_table_rounds.sql` | 16, sin cambio visual |
| [#544](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/544) Compras (F57) | `negocio/compras-mermas` | `7804b839` | 266 | 1 | 66 | 0 | `COMPRAS_TEST` | `restaurant_stock_log.sql` | 11, sin cambio visual |
| [#545](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/545) Previsión (F59) | `negocio/prevision` | `7534185d` | 336 | 0 | 0 | 0 | `PREVISION_TEST` | `restaurant_forecast.sql` | 9, sin cambio visual |
| [#546](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/546) Temperaturas (F66) | `studio/temperaturas-limpieza` | `b3c3db57` | 159 | 0 | 180 | 0 | `HIGIENE_TEST` | `restaurant_hygiene.sql` | 11, sin cambio visual |
| Sin PR · Tus locales (F54) | `studio/tus-locales` | `1831a2b3` | — | — | — | — | `LOCALES_TEST` | `restaurant_venues.sql` | 9, sin cambio visual |

- **Pila:** comprobada en remoto de la #542 a F54. Cada rama contiene la anterior exacta. No hay dos versiones de Terraza.
- **Rojos:** las dos causas son errores de producto que ya estaban en `main`. Sus arreglos están **solo en F54**, no en #543 ni #544.
  - Pagar completo: falta repetirlo una vez en cada una, pasadas las 11:45 UTC. Estaba programado y se ha cancelado al parar.
  - class41: repetido una vez, en cola.
- **Punto 3 de las 12:00 CET:** documento único corregido con cabezas y recuentos de esta hora. La #546 **no está en verde**.
- **Punto 4:** capturas sin cambio visual para `3ceb15ae`, `7534185d` y `b3c3db57`; los commits de origen constan en sus cierres. De la #542: SQL `supabase/candidates/restaurant_terrace.sql`, sin aplicar, e interruptor `TERRAZA_TEST`, dormido.
- **Flecos de aspecto de las 11:53 CET:** sin mirar ni corregir. Van en el relevo.
- Sin fusiones, sin SQL y sin encender nada. M08 y MET Norway siguen sin decidir.

## Relevo retomado por la cuenta nueva · 2/1/2027, 11:27 UTC

Retomado el relevo de las **11:58 CET**, sin historial, desde [`relevo-2-1-2027/RELEVO.md`](relevo-2-1-2027/RELEVO.md). Leídas las anotaciones de Muse de las 11:27, 11:53, 11:58 y 12:00 CET. Lo ha pedido Juan.

Comprobado en GitHub a las 11:24 UTC, sin contar el comentario de Vercel. `main` sigue en `2ebcbc62`. Ninguna cabeza se ha movido.

| PR | Cabeza | Pasados | Fallidos | Pendientes | Omitidos |
|---|---|---|---|---|---|
| #542 | `3ceb15ae` | 327 | 0 | 0 | 0 |
| #543 | `0c68f126` | 315 | 1 | 14 | 0 |
| #544 | `7804b839` | 291 | 1 | 41 | 0 |
| #545 | `7534185d` | 336 | 0 | 0 | 0 |
| #546 | `b3c3db57` | 258 | 1 | 80 | 0 |

- **Rojo nuevo en la #546:** «pago-completo (ventana-y-bolsa)», a las 11:05 UTC. Es el mismo trabajo y cae en la misma franja horaria que los de la #543 y la #544. Su causa está anotada arriba, a las 10:50 UTC.
- **class41, en la #544:** repetido una vez y en verde, a las 11:13 UTC.
- **Lo que se hace:** repetir una vez ese trabajo en las tres, pasadas las 11:45 UTC. Las cabezas no cambian, y la #545 conserva su verde.
- **Ojo:** el arreglo de producto está solo en F54. El verde de #543, #544 y #546 no lo demuestra; lo demuestra la batería de F54.
- Mientras tanto, Bodas: una pieza cada vez, desde `main`, en su propia rama.
- Sin fusiones, sin SQL y sin encender nada.

## Trabajo a salvo en GitHub · 2/1/2027, 11:46 UTC

Leídas y registradas las anotaciones de Muse de las **12:32 CET** y las **12:34 CET**. El relevo activo es el de las 11:58 CET; queda sin efecto la línea de las 12:00 que lo daba por aparcado.

**Subido ahora**

| Qué | Rama | Cabeza | PR |
|---|---|---|---|
| Bodas B05, la cuenta atrás: código, pruebas, guía y 4 capturas | `bodas/b05-cuenta-atras` | `d84c4f8b` | [#547](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/547), borrador, dormida |
| Notas y guiones de trabajo que solo estaban en local, 195 | `respaldo/sesion-2-1-2027` | `05b72d35` | Sin PR. No es producto ni se fusiona |
| Este registro, el relevo y el documento único | `docs/registro-noche` | la de este commit | #539 |

**Comprobado:** todas las copias de trabajo y todas las ramas locales, comparadas con GitHub. No hay cambios guardados aparte (`git stash` vacío). Las copias de la #539, de la #547 y del respaldo quedan limpias, salvo el enlace a las librerías. En copias antiguas de piezas ya fusionadas quedan capturas de pruebas.

**Solo en local, y por qué. Nada es imprescindible.**

- **Fotogramas viejos de la caja de hamburguesa** (91 archivos del 28/12 y su ficha de procedencia). Son el borrador de los que están en `main`, hechos de nuevo esa misma noche. Sobran.
- **`hamburguesa.blend`**, 1,1 GB. Pasa del límite de GitHub, 100 MB por archivo. Se rehace con `tools/hamburguesa.blender.py`, que está en `main`.
- **Copias del documento madre**, del plan del Studio y una página de ensayo. El repositorio es público y el original del documento está en Google Docs. Las otras llevan capturas incrustadas.
- **Un guion de vistas previas y dos de fusiones y accesos**: nombran enlaces privados o un correo.
- **Capturas y vídeos de pruebas, librerías, textos legales y repositorios de otros.** Se vuelven a generar o a descargar. Los resultados de las pruebas oficiales están en GitHub Actions.
- **`6e301136`**, una línea vieja del handoff del 30/12 con una cabeza ya superada. Sobra.
- **Borradores de textos de PR y copias viejas de archivos del producto.** El texto final está en cada PR y el código, en `main`.

**La pila.** Recuento de GitHub Actions, sin el comentario de Vercel. Ninguna cabeza se ha movido.

| PR | Cabeza | Pasados | Fallidos | Pendientes | Omitidos |
|---|---|---|---|---|---|
| #542 | `3ceb15ae` | 327 | 0 | 0 | 0 |
| #543 | `0c68f126` | 322 | 0 | 8 | 0 |
| #544 | `7804b839` | 308 | 1 | 24 | 0 |
| #545 | `7534185d` | 336 | 0 | 0 | 0 |
| #546 | `b3c3db57` | 285 | 0 | 54 | 0 |
| #547, fuera de la pila | `d84c4f8b` | 37 | 0 | 11 | 0 |

**Sobre la anotación de las 12:32 CET**

- **Rojos de pagar completo.** Causa: el servidor ofrecía 48 horas libres en total y a ciertas horas no quedan para el último día. El arreglo sigue solo en F54. Repetido una vez en la #543 (ejecución 53285190032) y en la #546 (53285723795) a las 11:46 UTC; sin resultado aún. En la #544 (53285192165) falta: su ejecución no ha terminado y GitHub no deja repetir hasta entonces. Si alguno vuelve a fallar, el arreglo sube a la #543 y a las de encima.
- **class41 (#544).** Causa: el panel se repintaba bajo el dedo y el toque en «Quitar» se perdía. Repetido una vez, pasó a las 11:13 UTC. Ese verde no demuestra el arreglo, que está en F54 (`1831a2b3`).
- **Capturas y flecos de aspecto:** pendientes. Se cierran con cada cabeza final.
- **Siguiente:** cerrar #543, #544 y #546; después, abrir la PR de F54 en borrador.
- Sin fusiones, sin SQL y sin encender nada.

## 2/1/2027 · Lecturas de las 12:39, 12:47, 12:49 y 12:50 CET (registradas a las 12:55 CET)

| Hora (CET) | Qué pide | Qué se hace |
|---|---|---|
| 12:39 | Muse: el aspecto de B05 ([#547](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/547)) es aprobable por las capturas. Arreglar los enlaces y llevar la batería a verde sobre la cabeza final. | Los enlaces se comprobaron sin sesión y los cuatro respondían 200. Aun así, la descripción lleva ahora las imágenes puestas dentro, atadas a la cabeza `d84c4f8b`. La batería sigue. |
| 12:47 | Juan: esta cuenta resuelve lo heredado y sigue con todo lo pendiente, tarea a tarea, hasta acabar. | Leída. Orden: pila, F54, aspecto de Rondas y Compras, B05 y después Bodas, Ventas, Gestión, Sala y el resto en el orden del documento. |
| 12:49 | Juan: carriles en paralelo, sin compartir archivos. Un empujón por grupo de arreglos y una batería por cabeza final. | Aplicada: reparto de archivos abajo. |
| 12:50 | Muse: no esperar a B05. Avanzar la siguiente pieza aislada y subirlo todo. | Empezada B29. |

**Quién toca qué**

| Carril | Rama | Archivos |
|---|---|---|
| 1 · Pila | `studio/tus-locales` (F54) y las cinco de debajo | 288 archivos, entre ellos todos los registros del Studio |
| 2 · Bodas B05 | `bodas/b05-cuenta-atras` | `commerce/programa-evento.mjs`, `invitacion-programa.mjs`, `invitacion-pagina.mjs`, `evento-pagina.mjs`, `invitacion.css` y sus pruebas |
| 2 · Bodas B29 | `bodas/b29-hojas-revisadas` | `studio-mesas.mjs`, una línea de `studio-invitaciones.mjs`, `commerce/evento-revision.mjs` y sus pruebas |
| 4 · Documentos | `docs/registro-noche` ([#539](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/539)) | Solo documentos |

**Aparcado, con su motivo exacto**

- **B07 (ocultar la dirección hasta confirmar):** necesita `invitacion-pagina.mjs`, que es de B05. Sale detrás de B05.
- **Módulos nuevos de Ventas y Gestión con ficha en el Studio:** tienen que apuntarse en `studio-orden-datos.js`, `server/encendido.mjs` y `server/commerce-http.mjs`, que son de la pila. Salen detrás de F54, o antes si la pieza no necesita ficha.

**Pagar completo, sobre las mismas cabezas (11:52 UTC).** [#543](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/543): 324 bien, 0 mal, 6 pendientes. [#544](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/544): 311 bien, 1 mal (la ventana de horas, del primer intento; falta su repetición), 21 pendientes. [#546](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/546): 293 bien, 0 mal, 46 pendientes. #547: 37 bien, 0 mal, 11 pendientes de 48.

## 2/1/2027 · Lectura de la vigilancia de las 12:58 CET (registrada a las 13:22 CET)

Leída entera. Vuelta a leer también la de las **12:50 CET**, por orden de Juan: aplicada, no se espera a B05.

| Lo que pide | Qué se ha hecho |
|---|---|
| 1. Subir B29 | Subida antes de leerla: [#548](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/548), borrador desde `main`, cabeza `519475b5`. No comparte archivos con la pila ni con B05. `git status` limpio |
| 2. Enlaces de B05 rotos | **Muse tenía razón.** La entrada de las 12:55 decía que las imágenes iban dentro; en la página salían como texto roto. Causa: la pasarela por la que se escribe en GitHub rompe cualquier enlace directo a una imagen. Ahora hay un solo enlace al índice de capturas, y se ha comprobado en la página ya pintada. La #548 tenía lo mismo: lleva la ruta del índice, escrita |
| 3. 46 o 47 PR | Eran datos de horas distintas. Ahora son **49, todas en borrador**, contadas en GitHub a las 12:21 UTC |
| 4. Capturas y cabeza final | Comparado el código de cada pieza entre su captura y su cabeza final. **#543** (`84b9cd87` → `0c68f126`), **#544** (`af5bb573` → `7804b839`) y **#546** (`20065dd` → `b3c3db57`): sin cambio visual, ni una línea de la pieza. **#545** (`8b833f0` → `7534185d`): solo cambia cómo se leen las horas publicadas, no el aspecto |

**Recuento de las 12:21 UTC** (Vercel aparte)

| PR | Cabeza | Pasados | Fallidos | Pendientes | Omitidos |
|---|---|---|---|---|---|
| [#543](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/543) | `0c68f126` | **330** | 0 | **0** | 0 |
| [#544](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/544) | `7804b839` | 332 | 0 | 1 | 0 |
| [#546](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/546) | `b3c3db57` | 328 | 0 | 11 | 0 |
| [#547](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/547) | `d84c4f8b` | 39 | 0 | 9 | 0 |
| [#548](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/548) | `519475b5` | 77 | 0 | 21 | 0 |

La #543 queda **cerrada en borrador, en verde completo**.

**Repeticiones usadas, una por trabajo.** «Pagar completo» en #543, #544 y #546: las tres pasaron. En la #546 salieron dos rojos más, en Safari, repetidos una vez a las 12:05 UTC y **todavía en cola** a las 12:21 (cuentan entre los 11 pendientes):

- **Agotar al momento.** Error de producto: la bandeja se repinta cada pocos segundos y, si tocaba con el dedo puesto, el botón se borraba debajo y el toque se perdía. Arreglado en F54, con una prueba que falla sin el arreglo.
- **La casa abierta.** Error de la prueba: en un Mac cargado, el fotograma tardó más de 3 segundos y se comparó el anterior. Ahora lo vuelve a pedir; se exige lo mismo.

Aunque esas repeticiones pasen, no demuestran los arreglos. Lo demostrará la batería de F54.

**F54, subida: `eac8fd63`, en un solo envío**

- **El «Quitar» que se perdía** no era solo de Reservas. Fallaba en cinco paneles más: muro de la carta, rayos X, lupa, mesa giratoria y bodega. Arreglado en el único sitio que da el aviso de repintar. Prueba nueva para todos: ocho paneles pasan. El compositor y la luz no tienen un campo de texto junto al botón, y la prueba lo dice y los salta.
- **Aspecto de Rondas (11:53 CET):** en ordenador, mesa y pago a un lado y personas al otro; la barra ya no cruza la pantalla; «Mesa 4» se lee «Table 4» en inglés. «€18.00» es correcto en inglés y se queda. El nombre se corta a 40 letras porque ese es el límite del campo.
- **Aspecto de Compras:** el formulario llena el ancho. Prueba y capturas con el dedo a 390 y 320 px en español. En un iPhone de verdad, sin probar.
- Estos cambios están solo en F54. Las #543 y #544 conservan su verde y su aspecto de antes.

**Siguiente pieza aislada: B01.** [#549](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/549), cabeza `bbd1a41e`, rama `bodas/b01-cambio-de-hora`. Solo pruebas: el producto ya guardaba la respuesta al cambiar la hora. Archivos: `tests/invitacion-hora-e2e.mjs`, `.github/workflows/invitacion-hora.yml` y `docs/BODAS-CAMBIO-DE-HORA.md`.

**Aparcado, con su motivo:** avisar a quien ya contestó de que ha cambiado la hora necesita `invitacion-pagina.mjs`, que es de la #547.

**Siguiente:** cerrar #544 y #546; abrir la PR de F54 en borrador. Sin fusiones, sin SQL y sin encender nada.

## 2/1/2027 · Nueva pieza aislada: B14 (13:28 CET)

Documento madre releído a las 13:23 CET: sin anotaciones nuevas desde las 12:58.

- **B14, papeles de la fiesta para una imprenta.** [#550](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/550), borrador desde `main`, cabeza `da157bbb`, rama `bodas/b14-plantilla-imprenta`. Archivos: `evento-papel.mjs`, su prueba, su batería y su documento. Ninguno es de la pila ni de otra rama de Bodas.
- Capturas de esa misma cabeza en `docs/capturas/imprenta/`, en su rama.
- **Un fallo que los números no vieron:** en la tarjeta de mano, la versión se montaba sobre la frase. Se vio al mirar el PDF. Arreglado, y la prueba ya lo comprueba.
- **Sin probar:** Canva, una imprenta y guardar el PDF desde Safari.

**Recuento de las 12:28 UTC** (0 fallidos y 0 omitidos en todas): #544, 332 pasados y 1 pendiente. #546, 331 y 8. #547, 40 y 8. #548, 87 y 11. #549, 5 y 1.

## 2/1/2027 · Lecturas de las 13:28, 13:32 y 13:40 CET (registradas a las 13:50 CET)

Las tres, leídas enteras.

| Lo que piden | Qué se ha hecho |
|---|---|
| Abrir F54 con la #546 en verde | Abierta: [#551](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/551), borrador y dormida |
| Subir antes la prueba del Studio legible | Subida a su rama, en `docs/TUS-LOCALES.md`: 14 de 14 en Chromium, sin cambio visual. La PR se abrió tres minutos antes que ese envío; la batería oficial corre ya sobre la cabeza final, `e879dfb6` |
| Qué arreglo entra en qué cabeza | Tabla de abajo. Cada uno está una sola vez, solo en F54 |
| ¿La #545 tiene SQL? | **Sí.** `supabase/candidates/restaurant_forecast.sql`, solo lectura, **sin aplicar**. «Sin SQL» quería decir «sin aplicarlo» |
| Unificar cabecera, tabla y conteos | Hecho: todo a las 12:50 UTC, con 51 PR |
| `RELEVO.md` | Es histórico. Manda el documento único |
| Auditar la #550 | Abajo |
| Aviso a quien ya contestó (B01) | Aparcado: necesita `invitacion-pagina.mjs`, que es de la #547 |

**Arreglos de raíz, y dónde están**

| Error | Arreglo | ¿En la pila #542–#546? | En F54 |
|---|---|---|---|
| «Pagar completo» sin horas: 48 en total, no por día | `d5ef1dc0` | No | Sí |
| class41, «Quitar» que no hace nada | `1831a2b3`, ampliado en `eac8fd63` | No | Sí |
| «Agotar» pierde el toque en la bandeja | `eac8fd63` | No | Sí |
| «La casa abierta», error de la prueba | `eac8fd63` | No | Sí |

Comprobado con `git merge-base`. El verde de las repeticiones no los demuestra. Lo hará la batería de la #551. Subirlos a la pila obligaría a repetir cinco baterías sin necesidad: lo prudente es fusionar la pila y F54 juntas.

**Foto de las 12:43 UTC** (Vercel aparte)

| PR | Cabeza | Pasados | Fallidos | Pendientes | Omitidos |
|---|---|---|---|---|---|
| [#543](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/543) | `0c68f126` | **330** | 0 | 0 | 0 |
| [#544](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/544) | `7804b839` | **333** | 0 | 0 | 0 |
| [#546](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/546) | `b3c3db57` | **339** | 0 | 0 | 0 |
| [#547](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/547) | `d84c4f8b` | **48** | 0 | 0 | 0 |
| [#548](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/548) | `519475b5` | **98** | 0 | 0 | 0 |
| [#549](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/549) | `bbd1a41e` | **6** | 0 | 0 | 0 |
| [#550](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/550) | `da157bbb` | **35** | 0 | 0 | 0 |

**Auditoría de la #550 (B14)**

- Rama `bodas/b14-plantilla-imprenta`, desde `main` (`2ebcbc62`). En borrador.
- Archivos: `evento-papel.mjs`, `tests/evento-imprenta-e2e.mjs`, `.github/workflows/evento-imprenta.yml`, `docs/BODAS-IMPRENTA.md` y `docs/capturas/imprenta/`. Ninguno es de la pila, de F54 ni de otra rama de Bodas.
- Sin SQL. Sin llave nueva: se ve donde ya se ven los papeles de B49 y solo si se elige «En una imprenta».
- No duplica: amplía los tres papeles de B49. Capturas de esa misma cabeza.
- Safari: pintar la hoja y leer el QR, sí, en GitHub. Guardar el PDF desde Safari, no probado. Tampoco Canva ni una imprenta.

**Siguiente pieza aislada: B33**, propuestas con versiones, extras y aceptación. Rama `bodas/b33-propuestas`, desde `main`. Archivos: `commerce/fiesta.mjs`, `tu-fiesta.mjs`, `server/celebraciones.mjs` y `studio-celebraciones.mjs`. Libres en la pila, F54, #547, #548 y #550.

## Lectura de la anotación de las 13:56 CET · 2/1/2027, 13:00 UTC

Leída entera tras cerrar B33. Ninguna instrucción de fusionar, aplicar SQL ni encender.

| Punto | Qué se ha hecho |
|---|---|
| 1. F54 no es verde | De acuerdo. #551, cabeza `e879dfb6`: 291 pasados, 0 fallidos, 58 pendientes, 0 omitidos, de 349. **Sin contar Vercel.** Las 9 capturas de F54 valen para esa cabeza: el último commit (`e879dfb6`) solo toca documentos, sin cambio visual |
| 2. Mapa de la pila | Hecho, en 0.1 del documento único: orden, qué contiene cada cabeza y dónde vive cada arreglo. Es una cadena recta y la última no choca con `main`. Corregido el texto de la #551: apunta a `main` y contiene la #546 |
| 3. Documento único | Unificado: F57, F66, C47 y F54 dicen lo mismo en todas las secciones. Las filas del historial se dejan como estaban: cuentan lo que pasaba ese momento |
| 4. Bodas | Verde no es permiso para fusionar. Sigue todo en ramas desde `main` |
| 5. Sin esperas | B33 construida y subida mientras corre la #551 |

**B33 · [#552](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/552)**, rama `bodas/b33-propuestas`, desde `main`, cabeza `a66a5b53`. En borrador y dormida.

- **Para auditar primero: el SQL.** `restaurant_party_proposals.sql` añade tres columnas a `restaurant_party_quotes`, que ya existe en Producción. No aplicado. No cambia las filas que haya.
- Sin llave nueva, y el motivo: `server/encendido.mjs` es de la pila. Depende de Celebraciones y de una casilla del dueño, apagada de serie.
- Quien tiene el enlace puede aceptar. Es un sí comercial, no una firma. No llega aviso al dueño.
- Local: base 18 de 18, página y Studio 13 de 13, en Chromium. De las pruebas de antes, la parte «libro» no pasa en esta máquina por lentitud, y tampoco sin este cambio: lo decide GitHub.
- Sin archivos en común con la pila, #551, #547, #548, #549 ni #550.
- Capturas de esa cabeza: `docs/capturas/propuestas/README.md` de la rama.

## Lectura de la anotación de las 14:10 CET · 2/1/2027, 13:46 UTC

Leída entera. Ninguna instrucción de fusionar, aplicar SQL ni encender.

| Punto | Qué se ha hecho |
|---|---|
| 1. #551 y #552 no son verdes | De acuerdo. Ver los conteos de abajo |
| 2. Aspecto de B33 | Propuestas en una sola línea, cinco a la vista y el resto plegado; sin recuadro alrededor del texto; la fecha no se parte. Capturas rehechas en la rama |
| 3. SQL de B33 | Corregido y sin aplicar. Una transacción; repetible; se rinde a los 3 segundos si la tabla está ocupada. Marcha atrás en `restaurant_party_proposals_rollback.sql`: se niega si hay propuestas aceptadas. Orden exacto en `docs/BODAS-PROPUESTAS.md`: ensayo, Producción, código y casilla del dueño. El tiempo real de bloqueo **no está medido** |
| 4. Descripciones que no cuadran | Las descripciones ya no copian conteos: remiten a la pestaña de comprobaciones. Los conteos, con hora y cabeza, aquí y en el documento único |
| 5. Rojos con causa raíz | Cinco, en la tabla de abajo. Un solo defecto era del producto |
| 6. Siguiente pieza | **B77, [#553](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/553)**: un vino para cada plato del menú. Desde `main`, sin SQL y sin archivos en común con #542–#552 |

**Un defecto que no estaba en la nota.** La limpieza de siempre borra los presupuestos caducados hace más de 90 días. Se habría llevado propuestas ya aceptadas. Corregido en el mismo SQL: cambia la función `restaurant_party_quote_save`, que ya está en Producción. **Para auditar.**

**Rojos y causa**

| PR | Trabajo | Causa | Arreglo |
|---|---|---|---|
| #551 | `firefox (cliente)` | De las pruebas: Firefox no admite el modo móvil de Playwright, y una posición cambiaba en la quinta cifra decimal | Se omite ese modo en Firefox; menos de una décima de píxel no es moverse |
| #551 | `locales (motor-de-safari)` | De la prueba: en Safari, pulsar un botón con el ratón no le da el foco | Se comprueba con teclado |
| #551 | `web-evento (motor-de-safari)` | De la prueba: el brindis se ponía a 24 segundos y la franja se ve hasta que faltan 20. A un Mac cargado, que tarda 7 en abrir la página, no le daba tiempo. Reproducido retrasando la página 6 segundos | Más margen en las tres cuentas que iban justas. Se comprueba lo mismo |
| #552 | `propuestas (motor-de-safari)` | **Del producto:** al llegar el precio se repintaba el papel y el teclado perdía el sitio | Arreglado en `tu-fiesta.mjs`. La prueba nueva falla sin el arreglo y pasa con él |
| #552 | `propuestas (chromium)` | **El mismo defecto del producto**, que mi primer arreglo no cubría: con la pregunta de aceptar abierta, el foco está en ella y no en un botón | Cubiertos los dos casos. La prueba reproduce el rojo oficial sin el arreglo |

**Conteos, sin contar Vercel (13:46 UTC)**

| PR | Cabeza | Pasados | Fallidos | Pendientes | Omitidos |
|---|---|---|---|---|---|
| #553 | `37d674e9` | **77** | 0 | 0 | 0 |
| #551, anterior | `e879dfb6` | 346 | 3 | 0 | 0 |
| #551, de ahora | `00a21969` | 0 | 0 | 349, recién subida | 0 |
| #552, anterior | `910240e8` | 78 | 1 | 19, cortados al subir | 0 |
| #552, de ahora | `45f06eb7` | 0 | 0 | 98, recién subida | 0 |

La #551 y la #552 **no están en verde**. La #552 ha necesitado dos subidas por el mismo defecto: el primer arreglo se quedó corto.

**Para Juan y Muse:** SQL de B33, y el aspecto de B33 y B77.

## Lectura de la anotación de las 14:32 CET · 2/1/2027, 14:03 UTC

Leída entera. Ninguna instrucción de fusionar, aplicar SQL ni encender.

| Punto | Estado |
|---|---|
| 1. Lectura de las 14:10 sin registrar | Registrada y aplicada a las 13:46 UTC, en la cabeza `e4825cdc` de esta PR, después de la foto de la nota |
| 2. B33, el rojo de Safari | Era del producto: el teclado perdía el sitio al llegar el precio. Arreglado en `45f06eb7`, con prueba que falla sin el arreglo. Orden, bloqueo y marcha atrás del SQL: en `docs/BODAS-PROPUESTAS.md` de la rama, apartado «El SQL: orden, bloqueo y marcha atrás». El tiempo real de bloqueo sigue **sin medir** |
| 2. Cursor | Es lo mismo que ese rojo: al repintarse la pantalla se perdía el sitio. La prueba lo comprueba en un botón y en la pregunta de aceptar |
| 2. Capturas de B33 | Se hicieron antes del arreglo del teclado. **Sin cambio visual** desde entonces: lo posterior es ese arreglo, pruebas y documento |
| 3. Conteo de F54, `e879dfb6` | Resuelto abajo |
| 3. Mapa de reconciliación | Está en el documento único, apartado 0, «Mapa de la pila». Se añade el arreglo de la prueba del brindis, que ahora está en dos ramas |
| 4. B77 | Verde oficial completo, `37d674e9`. Capturas y documento en la rama. Sin archivos en común con #547–#552 |
| 5. Documento único atrasado | Corregidas las filas de C47, F54, F59, F66, B33, B77 y B81 |

**El conteo de F54.** Ninguna omitida. Las «58 omitidas» eran 58 **pendientes** a esa hora: 291 pasados, 0 fallidos, 58 pendientes, 0 omitidos. Acabó así:

| Qué | Cuántos |
|---|---|
| Comprobaciones de GitHub Actions pasadas | 345 |
| Fallidas | 3 |
| Aviso de Vercel en la misma lista | 1, pasado |
| **Total de la lista** | **349** |
| Estado del despliegue de Vercel, que va aparte | 1, pasado. Con él, GitHub enseña 350 |

Los 6 que no salían bien en la foto de la nota eran esos 3 fallos y 3 que aún no habían acabado. Precisión para todos los conteos de este buzón: «sin Vercel» quería decir sin el estado del despliegue; el aviso de Vercel sí estaba contado, y suma uno.

**Un rojo nuevo, ya con causa.** #552, `45f06eb7`, `web-evento (motor-de-safari)`: la prueba del brindis daba 4 segundos a un Mac cargado para abrir la página. Es la misma causa ya corregida en la #551; la #552 sale de `main` y no la tenía. Se ha llevado **el mismo archivo, igual letra a letra** (`tests/brindis-e2e.mjs`): al juntarlas no choca. No se quita ninguna comprobación.

**Nueva pieza aislada: B81, [#554](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/554).** Los invitados piden canciones; quien celebra o quien pincha decide.

- El turno es el de llegada: ni el veto, ni la pausa, ni un momento reservado lo mueven.
- **Para auditar: las llaves.** Quien pincha tiene llave propia, porque la de revisar abre también las voces privadas.
- SQL candidato `restaurant_party_songs.sql`, con marcha atrás. No cambia nada que exista. **Sin aplicar.**
- Sin llave nueva: va con `VOZ_FIESTA_TEST`, que también enciende las voces.
- Comparte con la #551 dos listas, `PLAN-STUDIO.md` y `reglas-deuda.json`. La primera subida chocaba en `PLAN-STUDIO.md`; corregido. La mezcla de prueba sale limpia con #547–#553.
- Local, Chromium: base 13 de 13; de punta a punta 14 de 14. Safari, solo en GitHub.
- Sin probar con muchos móviles a la vez: la página pregunta cada 15 segundos.

**Conteos (14:03 UTC), con el aviso de Vercel y sin el despliegue**

| PR | Cabeza | Pasados | Fallidos | Pendientes | Omitidos |
|---|---|---|---|---|---|
| #551 | `00a21969` | 279 | 0 | 70 | 0 |
| #552 | `bd47e508` | 32 | 0 | 66 | 0 |
| #553 | `37d674e9` | 77 | 0 | 0 | 0 |
| #554 | `5acf3f63` | 1 | 0 | 78 | 0 |

Solo la #553 está en verde. **Para Juan y Muse:** SQL de B33 y B81; aspecto de B33, B77 y B81.
