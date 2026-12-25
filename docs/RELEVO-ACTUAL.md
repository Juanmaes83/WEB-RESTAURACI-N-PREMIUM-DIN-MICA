> **21/12 · PR #257**. `main` fusionado (conflicto resuelto en `restaurant-cloud-preview.js`: conserva el aviso de plantilla y el panel de permisos), CI 23/23 y PR limpia. Ficha 02: migración revisada de permisos e historial **probada en PGlite** (`supabase/candidates/restaurant_project_roles_reviewed.{up,down}.sql`, `tests/restaurant-roles-migration-pg.mjs`). **Aplicada al sandbox el 21/12 y probada con sesiones reales (44/44), sin datos de prueba.** Siguiente paso: probar la interfaz de Equipo y permisos desplegada en Preview. Estado de todo el piloto en `docs/ESTADO-2026-12-21.md` (rama `claude/busy-wright-gfpgjx`, pendiente de llevar a `main`).

> **17/12 · PR #257**. [Auditoría vigente](AUDITORIA-PILOTO.md). Ficha 02 en Proyecto → Equipo y permisos para el propietario. Probar con dos cuentas y un tercero ajeno antes de aceptar. Candidatos SQL sin aplicar. 06 pasa 68/68 dos veces. Siguiente paso independiente en 05, verificar publicación y reversión con visitante anónimo. Revisar #196 antes de editar.

> **17/12/2026 · [Auditoría de 70 fichas y piloto](AUDITORIA-PILOTO.md)**. Prevalece sobre las notas históricas. Acceso al sandbox recuperado. Restauración aislada repetida en 5 ms. Falta copia autorizada del piloto. No duplicar #255, #256 ni zernflow #8.

# Continuar desde aquí · 15 de diciembre de 2026 (tarde)

> **20/12/2026 · Empieza aquí:** los objetivos están unificados en [`docs/PLAN-UNIFICADO.md`](PLAN-UNIFICADO.md) y el único prompt para otra IA es [`docs/PROMPT-CONTINUAR-CLAUDE-2026-12-20.md`](PROMPT-CONTINUAR-CLAUDE-2026-12-20.md). Food Studio FS01–FS19 ya está en `main`: no se vuelve a empezar por FS01.

> **Prueba local con red:** `variant-order-pizza-e2e` a veces agota el tiempo al arrancar Pizza Slice Orbit (línea 49), también en main sin cambios. Es del entorno local, no del CI.

**Fuente de verdad: `main` y las PR abiertas.** La rama `integracion/piloto-privado` (3a59874) queda como histórico. Su contenido está repartido en main (#176–#180) y en la PR de las fichas 07–25. El repositorio es público: solo datos ficticios, sin credenciales ni datos de clientes.

## Food Studio (FS01–FS19) · 16/12/2026

Guía: `docs/FOOD-STUDIO.md` (en `main` desde el 20/12; antes, en la PR #199). Todo va tras `?tienda=ensayo`: sin cobros, sin pedidos reales y sin cambios en producción. Ficha 05 sigue siendo requisito de publicación; 55 aplazada.

| Ficha | Estado | PR | Notas |
|---|---|---|---|
| FS01 · Carta comercial | **En main** (`228141a`) | #200 | `commerce/catalog.mjs`, `commerce/storefront.mjs`. Doc: `docs/FS01-CARTA-COMERCIAL.md` |
| FS02 · Catálogo administrable | **En main** (`1b09a37`) | #201 | Bloque en Studio → Pedido. Conflicto solo entre pestañas; entre dispositivos necesita el servidor de 05. Doc: `docs/FS02-CATALOGO-ADMINISTRABLE.md` |
| FS03 · Portada modular | **En main** (`116d674`) | #202 | Bloques ordenables en Studio → Pedido → «Portada de la tienda». Sin lista = tienda de FS01. Doc: `docs/FS03-PORTADA-MODULAR.md` |
| FS04 · Ficha comprable | En main (`e2ac898`, #203) | | Pestañas Ingredientes/Alérgenos (alérgenos solo con revisión de cocina vigente), variante obligatoria, extra agotado, instrucciones por línea (200). Opiniones esperan a FS17; la revisión de cocina entre dispositivos espera a 05. Doc: `docs/FS04-FICHA-COMPRABLE.md` |
| FS05 · Menú combinado | En main (`7da3d12`, #204) | | Ofertas de precio fijo (`modules.composer.combo`). Constructor accesible: un fieldset por grupo, total anunciado y ahorro solo frente al precio por separado. Una bebida que no llega exige aceptar el cambio. El menú entra en el pedido como una línea tipada y se edita o quita entero; si un componente deja de poder pedirse, sale entero. Fuera del ensayo, una línea de menú guardada se conserva sin cobrarse. Modelo 10/10, e2e 13/13 con red y local; regresión en verde. |
| FS06 · Móvil, temas e idiomas | **En main** (`ccb3afa`) | #205 | Tema de marca (claro/oscuro/auto, acento, radio) con contraste AA; barra móvil Inicio/Carta/Pedido/Reservar/Visita; idiomas es/en y árabe de demostración (RTL) con `?tiendalang=ar`. Corregido el doble cierre de la ficha en `class6-product.js` (prueba `tests/fs06-doble-cierre-e2e.mjs`). Doc: `docs/FS06-MOVIL-TEMAS-IDIOMAS.md` |
| FS07 · Bolsa, promociones y sugerencias | **En main** (`bd527a7`) | #206 | Recogida/entrega, código promocional (caducidad, mínimo, un uso, no acumulable), desglose con IVA incluido, «Total a pagar», sugerencias sin alérgenos. 4179/3880 comprobado en el cajón. Canje real = FS10 (servidor). Doc: `docs/FS07-BOLSA-PROMOCIONES.md` |
| FS08 · Identidad y equipo | **En main** (`3b9bc8c`). Contrato; **servidor bloqueado por la ficha 05 (Codex)** | #207 | `commerce/access.mjs` + `tests/fs08-access.mjs` 11/11 y workflow `food-studio-fs08.yml`. No lo carga la web: sin pantalla de equipo hasta que exista el servidor (sin él sería seguridad aparente). Doc: `docs/FS08-IDENTIDAD-EQUIPO.md` |
| FS09 · Localizador y capacidad | **En main** (`44322c3`) | #208 | Sedes con huso IANA, horario, festivos, franjas y aforo; búsqueda por código postal, recogida y reparto separados; nunca promete reparto sin zona, tarifa y franja; ubicación solo al pulsar; aviso antes de cambiar de sede. Modelo 13/13, e2e 14/14 con red y local (CI con red real en verde). **Bloqueos:** ocupación real de franjas = servidor (05, 21, 39); conservar líneas al cambiar de sede = bolsa por sede en el motor. Doc: `docs/FS09-LOCALIZADOR-CAPACIDAD.md` |
| FS10 · Resumen y presupuesto | **En main** (#209). Contrato; **servidor bloqueado por 05** (y 21/22, 41) | #209 | `commerce/quote.mjs` + `tests/fs10-quote.mjs` 10/10: precios y tarifas solo del catálogo, contacto mínimo, dirección solo con reparto, 409 con diferencias, 410, 422, cupón y franja en una operación e idempotente. No lo carga la web. Doc: `docs/FS10-RESUMEN-PRESUPUESTO.md` |
| FS11 · Pago y alta de la orden | **En main** (#210). Contrato; **bloqueado por 05 y 41** (y 45, 56, 60). Sin dinero real | #210 | `commerce/orders.mjs` + `tests/fs11-orders.mjs` 10/10: Idempotency-Key, avisos firmados (HMAC, ±5 min, cuenta, sin duplicar), la página de éxito no acredita el pago, un solo evento a cocina, cobro sin plaza a conciliación, devoluciones. No lo carga la web. Doc: `docs/FS11-PAGO-ORDEN.md` |
| FS12 · Bandeja de pedidos | **En main** (#211). Contrato; **bloqueado por 05 y FS08 (servidor)**, 39, 45, 56 | #211 | `commerce/kitchen-board.mjs` + `tests/fs12-kitchen-board.mjs` 9/9: versión y 409, transiciones por modalidad, cocina sin datos personales ni cancelación, menús desglosados, fecha comercial con corte, retraso, recuperación tras corte, TPV con cola sin doble venta. No lo carga la web. Doc: `docs/FS12-BANDEJA-PEDIDOS.md` |
| FS13 · Seguimiento del cliente | **En main** (#212). Contrato; **bloqueado por 05** (y FS12 en servidor; canales 46/47/50, clientes 48) | #212 | `commerce/tracking.mjs` + `tests/fs13-tracking.mjs` 7/7: progreso sin retroceder, recogida sin reparto, copia histórica, invitado con token firmado, caducable y revocable, 404 igual para ajeno o inexistente, avisos con consentimiento, última vista sin conexión. No lo carga la web. Doc: `docs/FS13-SEGUIMIENTO-CLIENTE.md` |
| FS14 · Perfil, guardados y clientes | **En main** (#213). Contrato; **bloqueado por 05 y 48** | #213 | `commerce/profile.mjs` + `tests/fs14-profile.mjs` 7/7: favoritos locales por sede con borrado, vincular con consentimiento, repetir pedido con confirmación, cierre de sesión limpio, acceso/rectificación/retirada/borrado, operativo separado de marketing, sin perfiles de salud, búsqueda y exportación por permiso. No lo carga la web. Doc: `docs/FS14-PERFIL-CLIENTES.md` |
| FS15 · Club y recompensas | **En main** (#214). Modelo; **bloqueado por 05, 48 y 52** | #214 | `commerce/rewards.mjs` + `tests/fs15-rewards.mjs` 6/6: reglas versionadas, libro con alta/canje/caducidad/compensación, una entrada por evento, saldo desde el libro, canjes concurrentes sin negativo, paneles coincidentes. No lo carga la web. Doc: `docs/FS15-CLUB-RECOMPENSAS.md` |
| FS16 · Panel del propietario | **En main** (#216). Modelo sobre el libro de 56; **panel visible bloqueado por datos reales (05, 56)** | #216 | `commerce/owner-summary.mjs` + `tests/fs16-owner-summary.mjs` 6/6: neto 4500 y media 2250 del caso de la guía, devoluciones aparte, sin doble conteo proveedor/TPV, «sin datos» ≠ 0, interacciones aparte, mezcla y tabla accesible. **Observado:** `reconcile()` de 56 lista productos sin mapear de todas las sedes del día. Doc: `docs/FS16-PANEL-PROPIETARIO.md` |
| FS17 · Contacto y reputación | **En main** (#217). Formulario de ensayo **sin envío**; envío real **bloqueado por 05 y canales 46/47/50** | #217 | `commerce/contact-form.mjs` + `commerce/reputation.mjs`: errores accesibles, nunca «Enviado», texto literal, reseñas pendientes fuera de la media, insignia solo con compra. Modelo 5/5, e2e 9/9 con red y local. **Corregido:** choque de clase `.fs-contact` con FS03. Doc: `docs/FS17-CONTACTO-REPUTACION.md` |
| FS18 · Estudio de imágenes | **En main** (#218). Modelo; comparador visual pendiente sobre el editor de la ficha 33; proveedor externo **no autorizado** (servidor, 05) | #218 | `commerce/image-studio.mjs` + `tests/fs18-image-studio.mjs` 6/6: original intacto (huella), derivado en borrador con autor, licencia, fecha y versión, proveedor con cuota, tamaño, coste y metadatos reducidos, sin personas sin base, publicar tras revisión de cocina. Doc: `docs/FS18-ESTUDIO-IMAGENES.md` |
| FS19 · Asistente del equipo | **En main** (#219). Contrato sin IA; **espera permisos y límites (FS08 en servidor, 05)** | ver PR | `commerce/assistant.mjs` + `tests/fs19-assistant.mjs` 6/6: solo borradores y explicaciones, propuesta con diferencias, aplicar con aprobación, revisión vigente y permiso, texto del plato como dato (no ordena), sin otra sede, información alimentaria solo con revisión de cocina vigente. Doc: `docs/FS19-ASISTENTE-EQUIPO.md` |

**Aviso (16/12):** `tests/variant-order-pizza-e2e.mjs` falla de forma intermitente también sobre `main` (en local: 3/3 bien y luego 3/3 mal con el mismo código). Al poner `motion.orbitalStyle='pizza-slice-orbit'`, a veces el motor sigue en `elegant`, sin errores. No lo causa Food Studio. Queda pendiente revisar el cambio de estilo orbital en `class4-runtime-guard.js`.

**Cierre FS01–FS19 (16/12, tarde).** FS01–FS18 en main y FS19 en su PR. Regresión final en serie y en local: modelos FS01–FS19, e2e FS01–FS17 con red y `FSNN_MODE=local`, `class32-order-e2e` 68/68, `pr-smoke` 5/0 y `reading-menu-e2e`, todo en verde. Estado, problemas y prompt de continuidad: `docs/FOOD-STUDIO-CONTINUIDAD.md`. **Volver a poner el repositorio en privado.**

**Problemas abiertos (16/12, noche).**
- **Resuelto (16/12, mañana)** · PR #205, «Cannot read properties of null (reading 'next')». **Observado:** traza `closeOwnedDetail` en `class6-product.js:159`; se reproduce con dos Escape seguidos en menos de 0,62 s. **Causa:** `Flip.getState()` completa al instante un Flip en curso sobre el mismo plato; si era el cierre anterior, su `done` ponía `ownedDetailSource=null` antes de leer `record`. **Corrección:** guarda aditiva (se toma `record` antes de `getState` y se sale si el cierre anterior ya terminó). La prueba nueva falla con el código anterior y pasa con el corregido. CI de #205 en verde (11/11) y fusionada. **Inferido, sin confirmar:** `app-v4.js` (`closeDetail`) tiene el mismo patrón; allí el error sería «reading 'parent'». No se ha visto en CI.
- PR #206: un job `class36` falló al instalar Chromium (`apt`: 403 de packages.microsoft.com en el runner). Es infraestructura, no código; se relanza con el siguiente commit, sin lanzar Actions a mano.
- `fs05-combo-e2e` (modo local) volvió a fallar en CI de #206 con «Execution context was destroyed», aun con el reintento. En local no se reproduce (5/5, una sola navegación por página). La prueba reintenta ahora hasta tres veces y escribe «· navegación inesperada: URL» si el documento se sustituye: **si vuelve a salir, mirar esa línea en el log**. Causa sin confirmar.
- `variant-order-pizza-e2e` intermitente también en main (arriba).
- Pendientes de prueba real: teclado virtual en un móvil físico; textos internos del diálogo de menú combinado solo en español.

**Cómo seguir.** Una rama `claude/fsNN-…` y una PR por ficha, en orden. Pruebas en serie con red y con `FSNN_MODE=local`. Capturas fuera de Git (`QA_DIR`).

**Bloqueos previstos (de la guía).**
- FS10, FS11 y FS13: requieren el servidor y los pagos (fichas 05, 21, 22 y 41).
- FS14 y FS15: requieren clientes y consentimiento (48 y 52).
- FS17: requiere los canales reales (46, 47 y 50).
- FS19: espera permisos y límites.

En estas fichas solo se avanzan contratos y adaptadores de prueba.

## Qué hay en main (15/12/2026, tarde)

| PR | Ficha | Nota |
|---|---|---|
| #176 | 01 · Conflictos de edición en Preview | Prueba física en dos ordenadores comunicada por el usuario |
| #179 | 02 · Auditoría y roles | SQL **candidato**, sin aplicar en ninguna base |
| #178 | 03 · Restauración aislada | Script y prueba con datos ficticios |
| #177 | 04 · Privacidad y servicios externos | Maps con rechazo y retirada |
| #180 | 06 · Agotado en un toque | Platos y vinos |
| #183 | 26 · Maridaje desde la Bodega | Apagado por defecto (Studio → Bodega) |
| #181 | 29 · Respuestas a reseñas | Borrador en el Studio; nunca publica |
| #184 | 32 · Productores y procedencia | Ubicación exacta solo si está autorizada |
| #186 | 37 · Apertura, cierre y averías | Panel privado «Turnos» |
| #187 | 56 · Interfaz con TPV | **Contrato y libro puro, sin servidor ni TPV** |
| #185 | 33 · Fotografías desde el móvil | Falta la prueba física con dos equipos |
| #182 | 07, 10, 11, 13, 16–18, 21–25 (piloto) | Tras parámetros de ensayo en la URL; reservas solo en laboratorio |
| #194 | Arreglo del Pedido | El Studio ya no redibuja mientras se edita una variante (el precio volvía a 1 €) |

## PR abiertas


- **#189–#193 (Codex)**: refuerzos de 02, 03 y 04 (sesiones, restauración, mapa, redes, WhatsApp). Son de Codex; no tocarlas sin coordinar.
- **#188 · 61 · Ambiente sonoro, en BORRADOR.** La ola 5 es «bajo demanda»: no se fusiona sin un cliente piloto y un responsable.

## Cómo se integra una ficha que toca `class4-runtime-guard.js`

Cada panel nuevo del Studio añade su cargador antes de `loadStudioCapabilities` y lo mete en `Promise.all([loadStudioCore(), …])`. Dos PR así chocan siempre en esas líneas. Al integrar main: conservar el bloque de main, añadir el de la rama y poner los dos cargadores en el `Promise.all`. No reescribir el de otra ficha.

## Bloqueos (siguen sin resolverse)

| Ficha | Bloqueo | Quién lo desbloquea |
|---|---|---|
| 05 | **AUTORIZADA por el usuario el 15/12** (tocar Supabase y Vercel). Pendiente: el conector de Supabase solo ve `rubik-preview` y `rubik-funding-os-preview`, que **no se usan**. Hace falta el proyecto Supabase de Restauración (el de la prueba de 01) o crear uno. Vercel: firewall solo por defecto, sin límites ni alertas. El segundo factor lo activa el usuario en sus cuentas | Usuario: indicar o conectar el proyecto Supabase |
| 08, 09, 12, 14, 15 | Dependen de 05 o de la aprobación de cocina (11) | 05 y cocina |
| 11 | Revisión de cocina aplazada por el usuario | Cocina del local piloto |
| 19, 20 | Aplazadas expresamente | Usuario |
| 21–25 | Solo laboratorio; sin proveedor de reservas ni de correo | Proveedor autorizado |
| 27, 28, 30, 31, 34, 35, 36, 38, 39, 40 | Tras 09, 23, 08, 05, 31, 11, 11, 24, 21/24 y 13/24 respectivamente | Las anteriores |
| 41–45 | Señal o garantía con pagos reales, y sus dependientes | Proveedor de pagos y autorización |
| 46, 48–53 | Proveedor de WhatsApp o reservas reales (23) | Proveedor |
| 47 | Tras 31 | 05 |
| 54 | Tras 21 | Proveedor de reservas |
| 55 | **Aplazada por el usuario el 15/12.** No se trabaja hasta que lo reabra | Usuario |
| 57–60 | Tras 56 con un TPV real | Proveedor de TPV |
| 61–65 | Ola 5 «bajo demanda» | Cliente piloto y responsable |
| 66, 67 | APPCC con especialista; priorizar la herramienta que ya use el local | Especialista |
| 68 | Herramienta laboral del local | Local |
| 69 | Tras 45 | 41 |
| 70 | Fuera del producto por decisión del plan | — |

## Siguiente paso

1. Revisar las PR de Codex #189–#193.
2. Prueba física de 33: dos equipos con la Preview en la nube (`?cloud=1`).
3. Revisión de sala o del local de 26, 29, 32 y 37 en Preview, y medir 4 semanas (ola 3).
4. Ejecutar 05 (autorizada) en cuanto haya proyecto Supabase de Restauración; eso abre 08 → 09 → 27, 14, 31 y, con proveedor, la ola 4.

## Estado y orden de trabajo

| Ficha | Estado | Siguiente comprobación |
|---|---|---|
|01 #176 ✅ main|El responsable comunicó que realizó la prueba en dos ordenadores físicos. El asistente volvió a probar el protocolo simulado.|Registrar el resultado concreto de conflicto, precio, copia e imagen si se necesita la aceptación formal.|
|02 #179 ✅ main|Auditoría y roles en bases desechables.|Validar permisos por local, conservación y gestión de miembros en entorno autorizado.|
|03 #178 ✅ main|Restauración aislada con datos ficticios.|Probar una exportación autorizada y revisar medios y aislamiento.|
|04 #177 ✅ main|Rechazo y retirada de Maps, inventario y foco. CI «integration» en verde tras cerrar el Studio antes del clic y ordenar el CSS generado.|Revisión del inventario por un responsable. Ver PRIVACIDAD-04.md.|
|05|**Bloqueada.** El código de 02–04 está en main, pero 02 necesita aplicar roles en un entorno autorizado y 03 una exportación autorizada. Además pide segundo factor, límites y alertas en Vercel y Supabase.|Requiere autorización del usuario para Supabase y Vercel. No activar publicación pública.|
|06 #180 ✅ main|Control de agotados de platos y vinos; class32 68/68 y vídeo en verde en CI.|Revisión de sala en Preview.|
|07, 10 · PR piloto|Carta navegable y un especial por franja. Ver fichas en docs.|Persistencia real, cambio de hora, revisión de sala.|
|08, 09, 12, 14, 15|Bloqueadas por publicación, impresión o aprobación de cocina.|Revisar dependencias en ese orden.|
|11|Revisión de cocina aplazada por el usuario. Datos por pestaña.|No inferir aptitud. Resolver autenticación y almacenamiento antes de usar datos reales.|
|13|Medición de etapas en memoria.|Sin atribuir ventas ni confirmaciones sin proveedor.|
|16, 17, 18|Voz local simulada, inglés aprobado como idioma, borradores y revalidación por receta, texto ampliado.|Revisión humana de traducciones y accesibilidad real. El idioma aprobado no implica aprobación de los textos.|
|19 y 20|Aplazadas expresamente.|Mantener pendientes.|
|21–25|Laboratorio aislado y pruebas, sin reservas reales. Ver documentos FICHA-21 a FICHA-25.|Esperar 05 y proveedor autorizado. No hay envío de correo, escáner, autorización de sala ni garantía de concurrencia distribuida.|
|26 #183 ✅ main|Implementada: dos bebidas de distinto precio, motivo de sala, copa o botella según el grupo, retirada si se agota y medición local de añadidos. Apagada por defecto.|Revisión de sala de los motivos y de la regla de grupo. Medir 4 semanas.|
|29 #181 ✅ main|Implementada: borrador por tono y temas, avisos que bloquean (firma, datos de contacto, importes) y copia al portapapeles. Nunca publica ni llama a servicios externos.|Revisión del tono por el local. Medir 4 semanas.|
|27, 28|**Bloqueadas.** 27 (grupos y eventos) va tras la 09 (impresión), que va tras 08 y 05. 28 (encuesta) va tras la 23 real (proveedor de reservas).|Desbloquear la 05.|
|30+|Siguientes en orden, a partir de la 30. Comprobar en el plan el «Tras» de cada una antes de empezarla.|Ver el siguiente paso de abajo.|

## Recorridos de prueba

Arrancar el servidor local de pruebas de la aplicación o usar los tests que ya lo arrancan. Abrir en la misma pestaña para conservar los borradores de sesión.

- /?cocina=ensayo&idioma=en&especiales=ensayo → Studio → Pedido. Usar alias ficticios.
- /?carta=lectura&idioma=en&voz=local&recorrido=ensayo → carta, idioma, audio y medición local.
- /?cloud=1 requiere Preview configurada. No hacer cambios en Supabase ni en Vercel para reproducir los tests simulados.

## Evidencia reproducible

Node 24, Playwright 1.55.0, GSAP 3.13.0, Chromium y FFmpeg. Ejecutar en serie cada nombre X con `node tests/X.mjs` y `node --import ./tests/support/local-resources.mjs tests/X.mjs`. QA_DIR fuera del repositorio para las pruebas que generan evidencias. No añadir capturas a Git. La columna de resultados refleja la última ejecución por ficha, no una batería completa sobre el último commit.

| Pruebas | Ordinaria | Recursos locales |
|---|---|---|
|restaurant-cloud-conflict-unit, restaurant-cloud-conflict-e2e, restaurant-cloud-preview-e2e|OK simulado|OK simulado|
|menu-english-e2e|OK tras corregir recarga que sobrescribía la edición|OK tras corregir|
|reading-voice-e2e, reading-menu-e2e|OK con voz simulada|OK con voz simulada|
|booking-cycle-21, avisos-22, llegadas-23, turno-24, espera-25|OK simulación local|OK simulación local|

Consultar RELEVO-PILOTO-11-18.md y RELEVO-OLAS-2026-12-15.md para pruebas anteriores. Los fallos de las ramas originales no quedan resueltos en GitHub por guardar aquí las correcciones. Las PR siguen separadas y main no se ha modificado en esta entrega.

## Actualización 05 · prevalece sobre el estado anterior

Autorizada el 15/12/2026. Base main 3805cfd. #189–#193 cerradas sin fusionar y con ramas conservadas. Se recuperó solo el refuerzo SQL de #189. Quedan fuera mapa (#190), coherencia de restauración (#191), redes (#192 con conflictos) y mensajería (#193).

[Pruebas, intervención, reversión y segundo factor](PUBLICACION-05.md). Tres controles y dos pruebas SQL en PostgreSQL desechable correctos. Restauración con medios ficticios y monitor local correctos en ambos modos. Sin acceso administrativo autenticado a Supabase ni Vercel en esta sesión. Próximo paso, verificar el sandbox de 01 y respaldarlo antes de aplicar nada. Pendientes los ensayos reales, avisos, MFA y aprobación visual. 05 abierta. Mantener bloqueadas 08 → 09 → 27, 14, 15 y 31.

## The Table · primera propuesta de reservas

Rama codex/the-table desde 3805cfd. [Reproducción, evidencias y revisión pendiente](THE-TABLE.md). Separada de la ficha 05. No se ha habilitado la disponibilidad simulada por defecto. En la PR #198 están las cuatro variantes de portada y Visita. Revisar visualmente las cuatro antes de elegir una. La ficha 05 permanece separada.
