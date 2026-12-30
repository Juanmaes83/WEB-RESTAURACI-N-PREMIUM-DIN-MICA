# Acciones en Food Studio · Promociones, sorteos y concursos

[Relevo final](HANDOFF-ACCIONES-FINAL.md) · [Procedimiento de apagado](ACCIONES-APAGADO.md)

**Clientes → Publicar en redes → Acciones** · Auditoría, implementación en ensayo y relevo

En la rama de ensayo, el restaurante puede crear una acción, comprobar un cupón y preparar varias publicaciones con enlaces a las bases. Al abrir cada enlace, el visitante ve la oferta o premio, las condiciones y el plazo en la zona de la sede. El restaurante puede consultar cuántas veces se abrió cada enlace según su origen y finalidad.

**Hasta dónde llega AR20.** Cada local se puede parar por orden. Se cierran páginas públicas, altas y trabajos nuevos, y se siguen entregando los premios. El apagado completo no borra nada.

**Hasta dónde llega AR19.** Quien atiende ve las conversaciones de su sede, responde y las relaciona con una acción. Se puede avisar a quien gana y dejar una promoción en cola solo con permiso. Todo es simulado.

**Hasta dónde llega AR18.** Un anuncio con foto se puede dejar programado para varias cuentas. Cada destino tiene su estado y solo la respuesta de la red lo confirma. No hay reloj real ni redes conectadas.

**Hasta dónde llega AR17.** Quien comenta la palabra elegida recibe un único mensaje con el enlace a las bases. Comentar no inscribe a nadie. Todo es simulado.

**Hasta dónde llega AR16.** Studio puede leer los comentarios de una publicación autorizada, por páginas y reanudando donde se quedó. Hoy solo hay una fuente ficticia conectada.

**Hasta dónde llega AR15.** Un sorteo puede pedir un cuestionario, dar más oportunidades por invitaciones acreditadas o resolver el premio al momento con ruleta o rasca. El resultado siempre se decide y se guarda en el servidor antes de cualquier animación.

**Hasta dónde llega AR14.** Un sorteo puede premiar las invitaciones. Quien participa crea su enlace. Si la persona invitada hace su primera compra cobrada, las dos partes suman una entrada adicional, con un máximo de tres para quien invita. Una devolución total antes del cierre la retira.

**Hasta dónde llega AR13.** Cada acción tiene un apartado «Resultados». Enseña visitas, inscripciones, validadas y premios entregados por origen del enlace. En una promoción añade la venta neta del cupón. Lo que no se mide aparece como «Sin datos».

**Hasta dónde llega AR12.** Un concurso puede pedir una foto en lugar de un texto. Nadie la ve hasta que el equipo comprueba derechos y contenido. El público puede votar una vez por cuenta. Su favorita es una mención aparte y no cambia el fallo del jurado.

**Hasta dónde llega AR11.** Un concurso tiene jurado del propio equipo, criterios con peso y un fallo explicable. Cada persona vota sin ver nombres ni votos ajenos. El responsable solo puede fallar con todos los votos y debe motivar un empate.

**Hasta dónde llega AR10.** El restaurante entrega cada premio con un código de un solo uso, pasa al suplente si alguien renuncia o no lo reclama y prepara el resultado público solo con referencias. El ganador que participó en la web consulta su resultado con su cuenta. No se envía ningún aviso.

**Hasta dónde llega AR09.** El responsable cierra la lista cuando termina el plazo y realiza un único sorteo con ganadores, suplentes y acta privada.

**Hasta dónde llega AR08.** El responsable puede importar un CSV autorizado, revisar formularios y comentarios y justificar decisiones. La ficha admite participación verificada en ensayo, sin suscripción comercial. El fallo del jurado corresponde a AR11. La difusión sigue siendo manual.

> Revisión estática de [main · 67d82a16](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/67d82a167dc423cbfd713cd3befb0781fc1dcae4), tras la [PR #422](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/422). La copia local `work` estaba en `5f662cef`, antes de esa integración. Se contrastó el Markdown «PROMOCIONES Y SORTEOS SOCIAL MEDIA» con el código, las migraciones, los planes y las pruebas escritas. En la auditoría inicial no se ejecutaron el proyecto ni las pruebas. Los ensayos posteriores de AR01 a AR20 se detallan abajo. No se verificaron despliegues, cuentas sociales ni datos reales.

## Empieza aquí

| Necesitas… | Abre |
|---|---|
| Entender qué está construido y dónde se pierde el cupón | [Auditoría](#1-qué-existe-en-publicar-en-redes) y [recorrido de compra](#2-promociones--desde-el-anuncio-hasta-el-cobro) |
| Saber qué aporta cada referencia y qué licencia tiene | [Selección de GitHub](#7-ampliación-de-la-búsqueda-en-github) y [cantera REA y SCULPT](#8-cantera-rea-y-sculpt) |
| Desarrollar una funcionalidad | [Contrato común y orden de entrega](#9-contrato-de-implementación-propuesto), [fichas](#10-fichas-de-trabajo) y [comprobaciones](#11-ensayo-y-entrega) |

**Estado de entrega.** Las veinte fichas (100 %) tienen implementación y pruebas en ensayo. Ninguna está lista para vender ni activada con clientes. Se inspeccionaron 31 de 33 referencias externas. Dos devolvieron 404. No se ha fusionado, desplegado ni activado el módulo.

### Entregas y continuación

| Corte | Dónde está | Qué permite |
|---|---|---|
| [AR01 · PR #425](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/425) | [clientes/acciones-ar01 · c7e174c1](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/tree/c7e174c159b7565ce5bc90f4a17ae1b516f54c9f) sobre main a133b7ba | Entrar en Acciones sin alterar Calendario. El botón de creación de este primer corte queda desactivado. |
| [AR02 · PR #426](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/426) | [clientes/acciones-ar02 · 9deb56c4](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/tree/9deb56c42f54ee7cc2005028e8732fe0f2694636) sobre AR01 | Incluye AR01 y permite crear, guardar, listar, consultar, activar en ensayo, cancelar y archivar. |
| [AR03 · PR #427](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/427) | [clientes/acciones-ar03 · 74c62cc8](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/tree/74c62cc8815ab9d647118c02ca2e4734e3d08b63) sobre AR02 | Editor C25, comprobación y reserva de un código por restaurante. |
| [AR04 · PR #428](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/428) | [clientes/acciones-ar04 · f6722c2b](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/tree/f6722c2bee53c849927abf28274b64fe95ba3fc8) sobre AR03 | Un cupón por presupuesto, rechazo y nueva aceptación al cambiar el total. |
| [AR05 · PR #429](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/429) | [clientes/acciones-ar05 · 5bcb79f8](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/tree/5bcb79f836d35c237a2ec9ac3516ddcb80f1e831) sobre AR04 | Anuncio y recordatorio vinculados. Difusión manual con revisión. |
| [AR06 · PR #430](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/430) | [clientes/acciones-ar06 · 6641d42e](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/tree/6641d42e73878dbec1cc085ca9edd819f1d9c01b) sobre AR05 | Página de bases, enlace de anuncio o aviso, visitas por origen y QR opcional por mesa. |
| [AR07 · PR #431](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/431) | [clientes/acciones-ar07](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/a3a41d23cd5e5f9d9d0218fee15b104f1a862724) | Participación verificada, justificante y reintento sin alta comercial |
| [AR08 · PR #432](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/432) | [clientes/acciones-ar08 · 0991e947](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/0991e947accaf519eb7e7576f88c38a4c3ebed18) | Importación, revisión e historial por sede. |
| [AR09 · PR #434](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/434) | [clientes/acciones-ar09 · 5e238dbb](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/5e238dbbcfbd4c80ac4d79a3817b33fc2fcb905b) | Cierre definitivo, sorteo único y acta. |
| [AR10 · PR #435](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/435) | [clientes/acciones-ar10 · 961793a5](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/961793a53a47c685087298bb6825d1587795ffea) | Entrega con código de un uso, suplentes y resultado público. |
| [AR11 · PR #436](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/436) | [clientes/acciones-ar11 · 097c3a3d](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4) | Jurado, voto único por candidatura y fallo sin azar. |
| [AR12 · PR #437](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/437) | [clientes/acciones-ar12 · ac89443c](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/ac89443c3daaafd3f258bd859d4638e6934c6087) | Concurso de fotos, revisión de derechos, voto por cuenta y retirada. |
| [AR13 · PR #438](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/438) | [clientes/acciones-ar13 · ae9c2730](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/ae9c2730e0693faabcfd5adf382ca6c53a3990bf) | Resultados por origen y venta neta del cupón. |
| [AR14 · PR #440](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/440) | [clientes/acciones-ar14 · a69d5d04](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/a69d5d044229120f3ea50e350d41e0da19f207d4) | Invitaciones acreditadas con una compra cobrada y reversión única. |
| [AR15 · PR #442](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/442) | [clientes/acciones-ar15 · 1856c1c2](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/1856c1c29f2846ff734efe44b14c3773063f60d4) | Cuestionario, sorteo ponderado y premio inmediato con existencias limitadas. |
| [AR16 · PR #443](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/443) | [clientes/acciones-ar16 · 5b56576c](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/5b56576cf691a64345bf32013fff44ca4afaf7e6) | Lectura de comentarios por páginas, con reanudación y sin perder ni repetir. |
| [AR17 · PR #444](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/444) | [clientes/acciones-ar17 · 018843e6](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/018843e666fd7aacd856d6f6bf09466359209af4) | Una respuesta por comentario, con palabra completa y estado real de cada envío. |
| [AR18 · PR #445](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/445) | [clientes/acciones-ar18 · e8ac8a77](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/e8ac8a77dde51f559db6a347a1557974d12f6cb9) | Cola de anuncios por cuenta, con confirmación de la red y reintento por destino. |
| [AR19 · PR #446](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/446) | [clientes/acciones-ar19 · c2a29be8](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/c2a29be84c34463051a83de1a3aa356892956837) | Conversaciones por sede, aviso de premio y baja comercial efectiva. |
| [AR20 · PR #447](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/447) | [clientes/acciones-ar20 · f2c2b562](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25) | Parada por local, lista de premios pendientes y apagado sin pérdida. |

**Siguiente trabajo.** [Relevo final](HANDOFF-ACCIONES-FINAL.md): integrar `main`, revisar el conjunto y resolver las decisiones pendientes. Revisar #425 a #447 antes de abrir otra rama.

**Ficha pública en Chromium** · [320 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ficha-320.png) · [390 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ficha-390.png) · [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ficha-1200.png). Son ejemplos ficticios. El idioma cambia la interfaz y las fechas. Los textos del organizador se conservan en su idioma original.

**Capturas del recorrido** · [Cupón pendiente de publicación](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/cupon-320.png) · [Total de prueba](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/bolsa-320.png) · [Recordatorio en el editor](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/aviso-320.png). Las tres son de Chromium a 320 px. En la segunda, la bolsa de demostración y los precios del servidor simulado son distintos a propósito. Se acepta el desglose revisado en el diálogo.

[Captura móvil de 320 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/acciones-320.png) · [Borrador de escritorio](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/acciones-borrador.png) · Datos ficticios de la prueba con Chromium.

**Actualización de la base.** Durante la ampliación se incorporó [la PR #423](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/423) en `main` (`a133b7ba`). Los ocho archivos de Food Studio analizados con REA son idénticos en ambas revisiones. Para implementar, seguir [la navegación C23](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a133b7ba18dfb48da951261730ba17fe75f93138/studio-orden.js#L61-L68), [la apertura de ficha](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a133b7ba18dfb48da951261730ba17fe75f93138/studio-orden.js#L175-L180) y [la prueba de cambio de pestaña](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a133b7ba18dfb48da951261730ba17fe75f93138/tests/studio-orden-e2e.mjs#L94-L112). En el servidor, [redes-status](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a133b7ba18dfb48da951261730ba17fe75f93138/server/commerce-http.mjs#L172-L173), [la salida de presupuestos](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a133b7ba18dfb48da951261730ba17fe75f93138/server/commerce-http.mjs#L189-L192) y [el control del equipo](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a133b7ba18dfb48da951261730ba17fe75f93138/server/commerce-http.mjs#L210-L230) se desplazaron dos líneas. Los enlaces relativos anteriores a ese cambio describen la base de la auditoría.

**Límite actual de acceso.** [C23 documenta que solo el dueño abre Studio en ordenador](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a133b7ba18dfb48da951261730ba17fe75f93138/docs/STUDIO-ORDEN.md#L49-L63). Ensayar los demás papeles con actores ficticios en las pruebas del servidor. No abrir el proyecto de escritorio al equipo. Para un piloto con jurado, usar una superficie autorizada aparte o esperar la habilitación revisada de esos perfiles.

## 1. Qué existe en «Publicar en redes»

> Los apartados 1 a 6 describen la auditoría inicial de la rama principal. Las fichas de §10 describen los cambios de las ramas de ensayo. El flujo de cupones de AR03 y AR04 aún no está integrado en `main`.

El [plan de Food Studio](DOCUMENTO-UNICO.md#L104-L106) identifica como C26 las piezas de material, difusión y calendario. Están integradas y desactivadas por defecto. La disponibilidad de cada local depende de su configuración.

| Parte | Comportamiento que recoge el código | Dónde comprobarlo |
|---|---|---|
| Entrada | En el Studio por zonas, «Clientes» reúne «Calendario», «Vídeos con tus fotos» y «Vídeos pintados» según los módulos disponibles. Sin el de redes, los vídeos conservan su sección. «Promoción» ya sirve para buscar la sección. El botón superior «Publicar mi web» tiene otra función. | [studio-orden-datos.js](../studio-orden-datos.js#L34-L36), [studio-orden.js](../studio-orden.js#L56-L57) y [barra superior](../studio-orden.js#L154) |
| Activación | Al abrir Studio se consulta `POST /api/quotes` con `action: 'redes-status'` y el restaurante. Si se habilita, carga los motores de vídeo y redes y registra el panel. Fuera de producción admite `PUBLICAR_REDES_TEST=1`. En producción exige `publicar-redes` en la lista del local de `MODULES_BY_RESTAURANT`. La carga se omite en `localhost` y `file:`. | [class4-runtime-guard.js](../class4-runtime-guard.js#L866-L876), [server/commerce-http.mjs](../server/commerce-http.mjs#L170-L171) y [server/encendido.mjs](../server/encendido.mjs#L39-L43) |
| Calendario | Mes, semana, lista, arrastre entre días, piezas sin fecha, pendientes de hoy y atrasadas, ideas de platos y fechas señaladas. El aviso es un archivo de agenda con alarma que el dueño descarga. | [publicar-redes-studio.js](../publicar-redes-studio.js#L79-L110), [recuerda](../publicar-redes-studio.js#L149) y [publicar-redes.js · cita](../publicar-redes.js#L45-L54) |
| Preparar | Admite foto o vídeo propio, biblioteca y platos de la carta. Permite encuadre, texto superpuesto, firma, descripción, enlace a la web, recorte de vídeo y vista previa. Identifica las imágenes orientativas. Exporta JPEG o MP4 de hasta 60 segundos según el navegador. | [Editor](../publicar-redes-studio.js#L113-L155), [escena, pinta y haz](../publicar-redes.js#L108-L149), [video-platos.js](../video-platos.js#L297-L302) y [video-platos-sonido.js](../video-platos-sonido.js) |
| Compartir | Ocho destinos con formatos propios. Instagram, Historias, Facebook, TikTok, ficha de Google, YouTube Shorts, Estado de WhatsApp y WhatsApp individual. En móvil compatible usa el menú Compartir. También permite descargar, copiar y abrir la red. En WhatsApp el dueño elige al destinatario. | [REDES, sirve y formato](../publicar-redes.js#L18-L30) y [publicar y una](../publicar-redes-studio.js#L160-L187) |
| Guardar | IndexedDB `food-studio-redes` separa las fichas y los archivos. La lista se filtra por local. Una copia temporal en `localStorage` permite recuperar la escritura pendiente. Las publicaciones se quedan en ese navegador, fuera del proyecto público y sin sincronización entre dispositivos. | [Persistencia y modelo de publicación](../publicar-redes.js#L56-L76) y [guardado del editor](../publicar-redes-studio.js#L70-L76) |

**Qué acredita una marca de publicación.** El dueño marca o desmarca cada destino en `hecha[red]`. La aplicación calcula lo pendiente a partir de esas marcas. Abrir la red, descargar un vídeo o llegar a la fecha del calendario no prueba que se haya publicado. Tampoco aporta comentarios, seguidores, alcance ni participantes. La publicación automática (C26 D) y el envío masivo por WhatsApp están pendientes en el [plan de Studio](PLAN-STUDIO.md#L224-L245).

## 2. Promociones · desde el anuncio hasta el cobro

Supongamos que el local quiere anunciar «10 % en recogida con MESA10, desde 30 €, hasta el domingo». Antes de ofrecerlo conviene comprobar cada condición. El motor actual contempla sede y fechas por día, pero carece de una regla específica para limitar un código a recogida. Habría que quitar esa restricción del anuncio o implementarla también en el servidor.

| Paso | Qué se puede aprovechar | Qué falta |
|---|---|---|
| Crear el cupón | [commerce/promotions.mjs](../commerce/promotions.mjs#L11-L74) normaliza el código y calcula importe fijo o porcentaje. Admite fechas inclusivas, sede, mínimo, exclusiones, límite de usos y reglas de acumulación. [commerce/combo-studio.mjs](../commerce/combo-studio.mjs#L1-L12) ofrece un ejemplo de edición de otra clase de oferta. | La pantalla de cupones está pendiente como [C25](DOCUMENTO-UNICO.md#L104). Crear o seleccionar el código, validar los campos, guardar y publicar la configuración. Distinguir borrador y versión vigente. |
| Introducir el código | La [bolsa de ensayo](../commerce/bag-extras.mjs#L71-L81) muestra el campo si hay promociones configuradas. Guarda los códigos en la sesión y contabiliza usos en el navegador. | La bolsa usa un identificador derivado de la marca y la zona de la tienda. [Revisar el contexto](../commerce/bag-extras.mjs#L13-L34) para usar la sede seleccionada y su hora. El contador local solo sirve de referencia. |
| Pedir presupuesto | [server/quotes.mjs](../server/quotes.mjs#L21-L42) lee `modules.storefront.checkout.promos` de la versión publicada. [commerce/quote.mjs](../commerce/quote.mjs#L99-L104) acepta un único `coupon`, valida con la fecha de la sede y devuelve el motivo de rechazo. | **El código se pierde en el paso al pago online.** [class32-order-engine.js](../class32-order-engine.js#L413-L416) pasa restaurante, líneas y sede. [online-checkout.mjs](../online-checkout.mjs#L63-L86) muestra descuentos si llegan, pero omite `coupon` al crear el presupuesto. Transmitir un código y explicar cualquier rechazo antes de cobrar. |
| Confirmar y medir | [El servidor recalcula](../server/quotes.mjs#L84-L102). La función [quotes_confirm](../supabase/migrations/20261216170000_quotes_fs10.sql#L80-L112) evita repetir la confirmación, bloquea el canje por restaurante y código y registra `coupon_redemptions` con el presupuesto. | El canje se registra **antes del pago**. Relacionarlo con el pedido pagado para medir ventas y definir qué sucede con el cupo si se abandona o devuelve la compra. El límite global tampoco impone un uso por cliente. |

**Primera entrega propuesta.** Dar de alta un cupón sencillo o elegir uno ya publicado. Generar el anuncio desde sus condiciones vigentes y advertir si el cupón cambia, caduca o se agota. No ofrecer varios códigos por pedido ni franjas horarias sin ampliar la validación. Para medir una acción, reservarle un código propio o guardar el vínculo con el presupuesto. Un código compartido entre canales no distingue qué red aportó la venta.

## 3. Cómo incorporar «Acciones»

### Recorrido del restaurante

1. **Elegir el objetivo.** En «Acciones → Nueva acción», elegir promoción, sorteo o concurso. Definir qué se quiere medir, quién responde y en qué restaurante y sede se aplica.
2. **Configurar y revisar.** Indicar fechas, hora y zona, requisitos, bases, cupón o premio, unidades, método de resolución, plazo para reclamar y condiciones de entrega. Mostrar al responsable la misma ficha que verá el cliente.
3. **Preparar la difusión.** Crear desde esa ficha borradores de anuncio, recordatorio y cierre. Llevar título, condiciones esenciales, enlace y fecha al editor. En Historias y Estado de WhatsApp, incluir lo esencial en la imagen porque están marcados como `sinTexto`. Mantener la publicación manual.
4. **Supervisar.** Mostrar vigencia, canjes o inscripciones, motivos de rechazo y casos que necesitan revisión. Al cerrar, impedir nuevas entradas y conservar las reglas aplicadas.
5. **Resolver y entregar.** Comunicar el resultado según las bases, verificar al beneficiario en privado, registrar entrega, sustitución o caducidad y archivar el balance.

### Dónde encaja en el código

| Componente actual | Adaptación propuesta |
|---|---|
| [Navegación por familias](../studio-orden.js#L56-L57) y [registro del panel](../publicar-redes-studio.js#L197-L207) | Registrar «Acciones» en la familia de `redes`, con interruptor por local. Mantener el calendario, los vídeos y sus accesos al desactivarla. |
| [PublicarRedes.nueva](../publicar-redes.js#L74-L76) y [empieza](../publicar-redes-studio.js#L113-L115) | Ampliar `empieza`, que hoy recibe día, plato y nombre. Pasar texto y una referencia opcional `accionId` con la versión y finalidad de la pieza. Las publicaciones antiguas seguirían sin vínculo. Mover el recordatorio no cambia el cierre y borrar el borrador no cancela la acción. |
| [server/customers.mjs](../server/customers.mjs#L91-L114), [studio-customers.mjs](../studio-customers.mjs#L41-L57) y [registro de consentimientos](../supabase/migrations/20261217110000_customers_fs14.sql#L24-L32) | Aprovechar el patrón de alta y consentimiento explícito. Registrar aparte la aceptación de bases y cada permiso comercial. Participar no implica entrar en el club o recibir publicidad. Respetar las bajas por canal. |
| [server/qr.mjs](../server/qr.mjs#L7-L23) y [studio-qr.mjs](../studio-qr.mjs#L12) | Los destinos dinámicos previstos son carta, opinión, cuenta y mesa. Empezar con un enlace propio. Para usar estos QR, ampliar selector, validación, almacenamiento y resolución con una acción del mismo local. Un escaneo cuenta como visita. |
| [commerce/access.mjs](../commerce/access.mjs#L8-L28), [server/sellos.mjs](../server/sellos.mjs#L57-L92) y [libro de puntos](../supabase/migrations/20261217120000_rewards_fs15.sql) | Seguir el patrón de autorización y canje único con código temporal. Definir permisos específicos para editar, activar, moderar, resolver, exportar y entregar. Mantener separados puntos, participaciones y premios. |

### Qué datos faltan

Se propone conservar en el navegador los originales y borradores del editor. En el servidor, separar por restaurante los siguientes registros. Publicar solo una vista limitada con las condiciones, las bases y el resultado autorizado.

- **Acción y versión.** Tipo, sede, responsable, vigencia, zona horaria, reglas y referencia al cupón o premio. Estados propuestos de borrador, programada, activa, cerrada y archivada, con cancelación motivada. Programar la vigencia no programa mensajes.
- **Participación.** Identificador estable, origen, fecha de servidor, versión aceptada, referencia privada de contacto y decisión con motivo. Separar las candidaturas y sus archivos de la biblioteca pública del restaurante.
- **Resolución y entrega.** Lista válida cerrada, método, evaluaciones o selección, ganadores y suplentes, responsable, fecha y registro de cambios. Reservar cada unidad una vez y registrar su entrega de forma que repetir la petición no la duplique.

Comprobar restaurante, sede, papel del usuario y estado de la acción en el servidor en cada operación. La consulta `redes-status` solo controla disponibilidad. Evitar datos personales en las publicaciones, los enlaces públicos y las actas compartidas. Definir conservación, retirada y borrado antes de captar inscripciones.

## 4. Sorteos y concursos · dos maneras de resolver

No se ha localizado en la revisión un flujo que registre participantes, cierre la lista y adjudique premios, ni uno de candidaturas con jurado. El [plan C6](DOCUMENTO-UNICO.md#L87) deja sorteo, ruleta y rasca y gana sin empezar y pendientes de revisión con la gestoría antes de activarlos.

### Sorteo de una cena para dos

- **Inscripción propia.** El cliente abre el enlace del local, consulta las bases y confirma un medio de contacto. Si las bases permiten una entrada por contacto verificado, aplicar ese límite en el servidor. No prometer identificación de personas únicas por alias o dirección IP.
- **Validación.** Comprobar plazo y requisitos antes de eliminar duplicados. Así, una primera respuesta inválida no descarta una segunda válida si se admiten correcciones. Conservar motivos de exclusión. Limitar intentos y revisar anomalías teniendo en cuenta que varios comensales pueden compartir la wifi.
- **Cierre y selección.** Fijar la lista válida, la versión de reglas y el número de premios y suplentes. Si faltan candidatos, aplicar la previsión de las bases. Seleccionar en el servidor con aleatoriedad segura, sin repetir ganadores. Guardar una única resolución por acción y devolverla ante reintentos, incluso simultáneos. Una animación solo revela lo guardado.
- **Acta y entrega.** Conservar fecha, recuentos, método, resultado y sustituciones. Si el ganador no responde, pasar al suplente según el orden previsto. Un acta interna permite revisar la decisión. Para prometer verificación pública harían falta un método reproducible, compromisos previos y una forma de comprobarlo sin exponer los contactos. Un PDF o una huella de la lista por sí solos no lo demuestran.

### Concurso «Pon nombre al postre»

Empezar con propuestas de texto. Publicar antes los criterios, la escala, la ponderación y el desempate. Por ejemplo, puntuar de 0 a 10 la originalidad (60 %) y la relación con el plato (40 %). Usar el promedio del jurado y, en caso de empate, priorizar la originalidad y después un fallo motivado previsto en las bases.

Registrar cada candidatura, moderación, motivo de rechazo, evaluación y fallo. Permitir puntuar solo al jurado asignado. Para fotos o vídeos habría que añadir carga privada, revisión previa, derechos de uso y retirada. Una galería con voto popular requeriría además autenticar votantes, limitar votos y definir su peso frente al jurado.

## 5. Qué conservar del estudio de plataformas

El adjunto aporta ideas de producto. Las tarifas, permisos, licencias y prestaciones de terceros requieren comprobación antes de contratar o incorporar código. Los ejemplos siguientes son referencias del estudio, sin integración verificada con Food Studio.

| Referencia o mecánica del documento original | Decisión propuesta |
|---|---|
| Easypromos, Woobox, ShortStack y Cool Tabs | Tomar como referencia el recorrido de configuración, bases, participación, resolución e informe. Si se contrata un proveedor, validar identidad, permisos, tratamiento de datos y avisos de resultados duplicados. |
| Sorteos de comentarios y varias redes, como en Comment Picker o AppSorteos | Priorizar formulario propio. Si las bases admiten comentarios, valorar primero CSV autorizado con origen y revisión de integridad. Después, adaptadores oficiales por red con permisos, paginación, límites y reintentos. Bloquear el sorteo ante una importación parcial. No dar por verificables los seguidores o «me gusta» a partir de una URL o captura. |
| Gleam, SweepWidget y Blitz Rocket | Aplazar referidos, clasificaciones, entradas recurrentes y pesos. Exigen atribución fiable, evitar autorreferidos y acreditar una sola vez cada recompensa. |
| Cuestionarios, ruleta y rasca y gana | Separar las respuestas puntuables del azar. Para premio inmediato, el servidor valida intentos y reserva existencias en la misma operación antes de mostrar la animación. |
| Proyectos de sorteos del adjunto | [Ver el registro completo de R01 a R15](#piedras-del-adjunto), incluidas las dos referencias sin acceso y la restricción comercial de Tómbola. |

## 6. Orden de entrega y comprobaciones pendientes

| Entrega | Criterio para darla por terminada | Indicador útil |
|---|---|---|
| 1. Promoción con cupón | El código llega desde la bolsa al presupuesto y el total refleja el descuento. Probar sede incorrecta, exclusiones, último día, cambio de condiciones, dos solicitudes para el último uso y pago abandonado. | Canjes confirmados y pedidos pagados con código, por separado. |
| 2. Sorteo con formulario | Probar alta repetida, corrección válida, cierre con cambio de hora, lista vacía, doble resolución, suplencia y doble intento de entrega. Revisar las bases y el requisito de gestoría de C6 antes de activar. | Entradas válidas y rechazadas por motivo, premios reclamados y entregados. |
| 3. Concurso con jurado | Probar moderación, evaluación sin permiso, empate, cierre de puntuaciones y publicación del fallo sin datos privados. | Candidaturas admitidas, evaluadas y pendientes de fallo. |

En las tres entregas, comprobar aislamiento entre restaurantes, permisos, interfaz móvil, teclado, idiomas, publicaciones anteriores y funcionamiento con «Acciones» desactivado. Revisar con el responsable legal el ámbito territorial, edad, compra previa, fiscalidad de premios, privacidad, derechos de imagen y condiciones de cada red según la mecánica elegida.

Se revisaron por lectura las pruebas de [Publicar en redes](../tests/publicar-redes-e2e.mjs), [reglas de promociones](../tests/fs07-promotions.mjs), [presupuestos y canjes](../tests/fs10-quote-pg.mjs#L115-L129) y [sellos](../tests/sellos.mjs). El caso de presupuestos proporciona el cupón directamente al servicio. Queda por cubrir el recorrido completo desde la bolsa hasta el pago online.

## 7. Ampliación de la búsqueda en GitHub

**18 repositorios adicionales para «Acciones» y gestión de redes.** Para la primera entrega estudiaría OfferKit y Formbricks. Para el sorteo añadiría Nihawi y las pruebas de Giveaway Picker de Faijas. Para el concurso empezaría por Montage. Las integraciones con redes pueden llegar después, sin retrasar la inscripción por enlace propio.

### Cómo se hizo la selección

Se buscaron proyectos públicos de cupones, referidos, sorteos por comentarios, importación de listas, concursos de fotos, evaluación por jurado, publicación multicanal y medición de campañas. Se excluyeron los repositorios ya citados en el Markdown original, las herramientas para enviar menciones masivas y las propuestas que dependen de extraer datos sin autorización.

En la consulta, GitHub no marcaba ninguno de los 18 como archivado. El nombre abre el proyecto y el enlace de evidencia lleva a las líneas revisadas de una versión concreta. Se leyeron documentos, código y casos de prueba según se indica en cada fila. Las referencias de producto se revisaron sin instalar sus aplicaciones ni probar sus servicios. Las ideas de la última columna son propuestas para Food Studio.

### Promociones, referidos y formularios

| Proyecto y licencia | Qué aporta y dónde verlo | Aplicación en Food Studio |
|---|---|---|
| [OfferKit](https://github.com/offerkit/offerkit) · [MIT](https://github.com/offerkit/offerkit/blob/bdd7ad257d1a9692803636c53ea17ec5bdf58388/LICENSE) | Comprueba el límite por cliente, bloquea la ficha del cliente durante el canje y guarda el motivo de rechazo. [Código](https://github.com/offerkit/offerkit/blob/bdd7ad257d1a9692803636c53ea17ec5bdf58388/packages/core/src/redemption/redeem.ts#L155-L182) | Añadir a C25 «un uso por cliente» solo cuando el comprador tenga una identidad comprobable. Mantener el límite global independiente. |
| [RefRef](https://github.com/amicalhq/refref) · [AGPL-3.0](https://github.com/amicalhq/refref/blob/3ea17bf7766e6e3a34aa70f9742c40ba4bc64827/LICENSE) | Cuando se devuelve el importe completo de una compra, contempla retirar una recompensa no monetaria ya entregada. [Código](https://github.com/amicalhq/refref/blob/3ea17bf7766e6e3a34aa70f9742c40ba4bc64827/packages/referral/src/adjustments.ts#L459-L470) | Para «Trae a un amigo», conceder el beneficio al confirmar la compra y decidir qué ocurre si se devuelve. Evitar recompensar el simple clic. |
| [Formbricks](https://github.com/formbricks/formbricks) · [AGPL-3.0, partes MIT y edición empresarial aparte](https://github.com/formbricks/formbricks/blob/e196a11b375dcd02761a77b5ccdad6ba52e6197a/LICENSE) | Permite preparar cuestionarios y distribuirlos por enlace. [README](https://github.com/formbricks/formbricks/blob/e196a11b375dcd02761a77b5ccdad6ba52e6197a/README.md#L82-L90) | Diseñar un formulario breve por acción. El restaurante pide la respuesta, el medio de contacto y la aceptación de bases. Food Studio se encargaría de validar y cerrar las inscripciones. |

### Sorteos de comentarios y comunicación del resultado

| Proyecto y licencia | Qué aporta y dónde verlo | Aplicación en Food Studio |
|---|---|---|
| [Nihawi](https://github.com/josephrltpa/nihawi) · [MIT según README](https://github.com/josephrltpa/nihawi/blob/7fb54005f43090a15fe910992b56229833282883/README.md#L156-L159) | Importa comentarios de Instagram por CSV o JSON y permite revisar menciones, exclusiones y comprobaciones pendientes. [Código](https://github.com/josephrltpa/nihawi/blob/7fb54005f43090a15fe910992b56229833282883/src/utils/eligibilityEngine.ts#L80-L125) | Mostrar tres listas al responsable con el motivo de cada decisión. «Válidas», «Pendientes» y «Excluidas» permiten revisar el recuento antes de cerrar. Importar un archivo no acredita que alguien siga la cuenta. |
| [Sorteo de YouTube](https://github.com/camammoli/sorteo) · [MIT](https://github.com/camammoli/sorteo/blob/53d755a5b0b42367d7839563241be58dc4d39c6c/LICENSE) | Combina vídeos, filtra comentarios, admite suplentes y muestra un historial de sorteos. [README](https://github.com/camammoli/sorteo/blob/53d755a5b0b42367d7839563241be58dc4d39c6c/README.md#L13-L34) | Tomar el orden de suplencia y el historial. Su documentación indica que usa `shuffle()` de PHP. Para C6 usaría un generador seguro en el servidor y el cierre único. |
| [Giveaway Picker de Faijas](https://github.com/itsmefaijas/giveaway-picker) · [MIT](https://github.com/itsmefaijas/giveaway-picker/blob/11cf340e5eb3095bf07704acb35619902e3f2a8b/LICENSE) | Sus pruebas cubren duplicados, cuentas excluidas y ganadores distintos de los suplentes. También contempla participaciones ponderadas. [Pruebas](https://github.com/itsmefaijas/giveaway-picker/blob/11cf340e5eb3095bf07704acb35619902e3f2a8b/test/picker.test.js#L5-L20) | Convertir esos casos en pruebas de aceptación. Mantener una oportunidad por inscripción válida en la primera versión. |
| [Giveaway Picker de Julio Rocha](https://github.com/juliowriter/giveaway-picker) · [AGPL-3.0](https://github.com/juliowriter/giveaway-picker/blob/c10e415ec5eba206738d7d2fcd96f9d2314bb076/LICENSE) | Admite listas en varios formatos, revelación en pantalla completa y ocultación parcial de datos en el resultado. [README](https://github.com/juliowriter/giveaway-picker/blob/c10e415ec5eba206738d7d2fcd96f9d2314bb076/README.md#L33-L41) | Preparar una imagen de resultado desde el editor actual con el alias autorizado. La animación lee el resultado ya guardado. |

### Concursos, galerías y jurado

| Proyecto y licencia | Qué aporta y dónde verlo | Aplicación en Food Studio |
|---|---|---|
| [Montage](https://github.com/hatnote/montage) · [BSD-3-Clause](https://github.com/hatnote/montage/blob/4dd6821fde3f024e01938525c91241e7fdc3411f/LICENSE) | Organiza concursos fotográficos por rondas con instrucciones al jurado, fechas, método de voto y mínimo de evaluaciones. [Código](https://github.com/hatnote/montage/blob/4dd6821fde3f024e01938525c91241e7fdc3411f/montage/rdb.py#L302-L321) | Para «La mejor foto de nuestra tapa», separar admisión, preselección y final. Avisar si falta la valoración de un miembro del jurado. |
| [Gavel](https://github.com/HackMIT/gavel) · [AGPL-3.0](https://github.com/HackMIT/gavel/blob/b60fab2e9c7aaac8bc082ad9ab8ba773182f234a/LICENSE.txt) | Asigna propuestas al jurado y genera una clasificación mediante comparaciones por parejas. [README](https://github.com/HackMIT/gavel/blob/b60fab2e9c7aaac8bc082ad9ab8ba773182f234a/README.md#L21-L26) | Si llegan cientos de ideas, estudiar una preselección de dos en dos. Mantener criterios y desempate explícitos en el fallo final. |
| [Simple Photos Contest](https://github.com/Dric/simple-photos-contest) · [MIT en README](https://github.com/Dric/simple-photos-contest/blob/b96785218a77a567000c2ad55293d2c3ac92f937/README.md#L130-L146) | Galería de fotos con reglas de voto por concurso o por imagen. [Código](https://github.com/Dric/simple-photos-contest/blob/b96785218a77a567000c2ad55293d2c3ac92f937/ajax_love.php#L6-L20) | Referencia de interfaz. Evitar identificar a un votante por su conexión porque varios clientes comparten la wifi. Exigir moderación y permiso de publicación. |

### Publicación, mensajes y atención en redes

| Proyecto y licencia | Qué aporta y dónde verlo | Aplicación en Food Studio |
|---|---|---|
| [Postiz](https://github.com/gitroomhq/postiz-app) · [AGPL-3.0](https://github.com/gitroomhq/postiz-app/blob/98ecd968a473e115efb10d8a50e6c1e87008d327/LICENSE) | En su conexión con Instagram distingue permisos de publicación, comentarios, estadísticas y mensajes. [Código](https://github.com/gitroomhq/postiz-app/blob/98ecd968a473e115efb10d8a50e6c1e87008d327/libraries/nestjs-libraries/src/integrations/social/instagram.standalone.provider.ts#L44-L51) | Para C26 D, mostrar por cuenta qué está autorizado. Poder publicar una foto no implica poder leer los comentarios del sorteo. |
| [Mixpost Lite](https://github.com/inovector/mixpost) · [AGPL-3.0](https://github.com/inovector/mixpost/blob/f045f78ef1b9a48c9322b56eecbbe4d9e947c71c/LICENSE.md) | Crea una tarea por cuenta y comprueba fallos al terminar el conjunto. La edición Lite incluye Facebook y otras redes. El proyecto sitúa Instagram y TikTok en Pro. [Código](https://github.com/inovector/mixpost/blob/f045f78ef1b9a48c9322b56eecbbe4d9e947c71c/src/Actions/PublishPost.php#L12-L38) | Guardar el resultado por destino. Si falla una red, permitir reintentar solo esa para evitar duplicados en las demás. |
| [CampaignCue](https://github.com/im-anishraj/instagram-comment-to-dm) · [MIT en el núcleo](https://github.com/im-anishraj/instagram-comment-to-dm/blob/7db1374e118fd13aae069f06eb9bb17d005665c6/LICENSE) | Comprueba si ya respondió a un comentario de Instagram y busca palabras clave antes de enviar un mensaje privado. [Código](https://github.com/im-anishraj/instagram-comment-to-dm/blob/7db1374e118fd13aae069f06eb9bb17d005665c6/lib/queue/dm-worker.ts#L61-L78) | En una fase posterior, «Comenta CENA y recibe el enlace». La participación se confirma en el formulario. Exigir permisos y evitar otra respuesta si Meta repite el aviso. |
| [TikTok AutoUploader](https://github.com/Aarif5856/TikTok-AutoUploader) · [MIT](https://github.com/Aarif5856/TikTok-AutoUploader/blob/5695f8f76f09dbf8473671cd4514c3cf23b38c32/LICENSE) | Su guía diferencia los permisos para subir vídeo y publicar. El README describe borradores y publicación directa. [Guía](https://github.com/Aarif5856/TikTok-AutoUploader/blob/5695f8f76f09dbf8473671cd4514c3cf23b38c32/docs/API_USAGE_GUIDE.md#L65-L70) | Conservar el MP4 y la entrega manual como alternativa. Antes de automatizar, validar requisitos actuales, aprobación de la aplicación y confirmación de publicación. |
| [Ejemplos de WhatsApp de Meta](https://github.com/fbsamples/whatsapp-api-examples) · [Condiciones de Meta para sus servicios y API](https://github.com/fbsamples/whatsapp-api-examples/blob/de70ee908a67026e642aaee3703d20464e2a9466/LICENSE) | Incluye ejemplos de plantillas, archivos y recepción de avisos de WhatsApp Business mediante webhook. [Código](https://github.com/fbsamples/whatsapp-api-examples/blob/de70ee908a67026e642aaee3703d20464e2a9466/receive-webhook-js/handler.js#L16-L35) | Estudiar la comunicación privada de un premio. Distinguir el aviso al ganador de las campañas comerciales y comprobar permisos, plantillas y bajas. |
| [Chatwoot](https://github.com/chatwoot/chatwoot) · [MIT salvo Enterprise y terceros](https://github.com/chatwoot/chatwoot/blob/efb09ab1ba693857a2554e0f107ae08e8dcfff38/LICENSE) | Centraliza conversaciones y procesa eventos de Instagram por cuenta y contacto. [Código](https://github.com/chatwoot/chatwoot/blob/efb09ab1ba693857a2554e0f107ae08e8dcfff38/app/jobs/webhooks/instagram_events_job.rb#L13-L26) | Enlazar consultas de una acción con «Mensajes y opiniones» y asignarlas al equipo. Un mensaje de atención no debe crear una participación automáticamente. |

### Enlaces y resultados por canal

| Proyecto y licencia | Qué aporta y dónde verlo | Aplicación en Food Studio |
|---|---|---|
| [Sink](https://github.com/miantiao-me/Sink) · [AGPL-3.0](https://github.com/miantiao-me/Sink/blob/20e35de935f1db6a208b4f5460849bf2ac42ad7e/LICENSE) | Crea enlaces cortos y QR con parámetros de campaña, origen y contenido. [Código](https://github.com/miantiao-me/Sink/blob/20e35de935f1db6a208b4f5460849bf2ac42ad7e/app/src/lib/links/url-params.ts#L1-L8) | Distinguir el anuncio de Instagram, el recordatorio por WhatsApp y el QR de mesa aunque remitan a la misma acción. Evitar datos personales en la URL. |
| [Umami](https://github.com/umami-software/umami) · [MIT](https://github.com/umami-software/umami/blob/71b7be542490e6b7b342e4cf6873af592fbc1833/LICENSE) | Registra eventos con nombre y campos de atribución de campaña. [Código](https://github.com/umami-software/umami/blob/71b7be542490e6b7b342e4cf6873af592fbc1833/src/queries/sql/events/saveEvent.ts#L39-L48) | Medir visitas, formularios completados y canjes por separado. Conciliar las ventas con pedidos pagados del servidor. |

### Ejemplo de campaña · «Gana una cena para dos»

1. **El local define la acción.** Un premio, dos suplentes, una entrada por contacto verificado, bases y fecha de cierre. Crea un anuncio y dos recordatorios en [el calendario actual](../publicar-redes-studio.js#L79-L110).
2. **Cada canal tiene su enlace.** Los tres llevan al mismo formulario. Se conserva `utm_campaign=cena_dos` y se cambia `utm_source` entre `instagram`, `whatsapp` y `mesa`. El campo `utm_content` distingue el anuncio del recordatorio. El QR de mesa requiere la ampliación descrita en la sección 3.
3. **El cliente confirma la inscripción.** En la primera versión abre el enlace directamente. Más adelante, si la cuenta y los permisos lo permiten, comentar «CENA» podría generar una respuesta privada con ese enlace. Tanto el comentario como el clic quedan fuera del recuento de inscritos hasta validar el formulario.
4. **El local revisa y cierra.** El servidor congela las entradas válidas, elige al ganador y los dos suplentes una sola vez y registra la entrega. El editor prepara el anuncio del resultado con los datos que las bases permitan difundir.

**Ejemplo de lectura del informe con cifras ficticias**

| Origen atribuido | Visitas | Formularios recibidos | Entradas válidas | Entradas válidas por cada 100 visitas |
|---|---:|---:|---:|---:|
| Instagram | 200 | 60 | 50 | 25 |
| WhatsApp | 80 | 40 | 32 | 40 |
| QR de mesa | 40 | 24 | 20 | 50 |
| **Total** | **320** | **124** | **102** | **31,9** |

Instagram aporta más entradas válidas en términos absolutos. El QR de mesa obtiene la mayor proporción por visita, aunque parte de una muestra más pequeña. Las 22 solicitudes restantes deben poder explicarse por motivo. Para evitar contar a una persona en dos canales, se atribuye la entrada al enlace de su primera inscripción válida según el identificador definido en las bases. Si falta el origen, se registra como desconocido. Una visita puede repetirse y un enlace se puede reenviar.

### Qué reutilizar y qué revisar antes de integrar

- **Diseño propio.** Mantener [el editor](../publicar-redes-studio.js#L113-L155), [las reglas de cupones](../commerce/promotions.mjs#L43-L58) y [el control del canje](../server/quotes.mjs#L96-L102). Usar las referencias para diseñar pantallas y casos de prueba. La implementación se hará en los módulos de Food Studio.
- **Licencias.** MIT y BSD exigen conservar los avisos que correspondan. Revisar las obligaciones de AGPL, incluida la oferta del código fuente correspondiente cuando se presta por red una versión modificada. Formbricks y Chatwoot distinguen componentes con condiciones diferentes. En Nihawi la indicación MIT procede del README. Confirmar el alcance de cada licencia antes de copiar o distribuir código.
- **Permisos externos.** Los ejemplos describen lo que implementa o documenta cada proyecto. Antes de conectar cuentas reales, comprobar en la documentación oficial qué permite cada red para ese tipo de cuenta, las autorizaciones, los límites y la conservación de datos. No se ha conectado ninguna cuenta ni se ha importado información de participantes.

## 8. Cantera REA y SCULPT

Una **piedra** es una decisión de diseño que podemos extraer de una referencia, contrastar con Food Studio y convertir en una tarea comprobable. Una ficha puede combinar varias piedras. **AR01 a AR20 son identificadores de esta guía**. No sustituyen C25 (cupones), C26 (redes), C6 (azar) ni C5 (sellos).

**Método aplicado.** [Reglas de la casa](PROMPT-MAESTRO-28-12.md#L494-L510), [ejemplo M13](M13-CONFIGURADOR.md#L5-L13) y [criterios de entrega](DOCUMENTO-UNICO.md#L211-L223). Primero identificar entrada, transformación, salida y errores de la referencia. Después localizar su equivalente en el producto. Conservar solo la idea útil, diseñarla con los contratos propios y escribir la prueba que detectaría el fallo. No trasladar marcas, medios, textos, dependencias o código externo. No se necesitaron forks.

**Alcance comprobado el 29 de diciembre de 2026.** De 33 repositorios distintos, se pudieron abrir 31. Los enlaces fijan propietario, archivo, líneas y revisión. La fecha es la del commit en UTC. El autor del commit puede ser un bot y no equivale al titular de los derechos. Las licencias de A01–A18 están enlazadas en el apartado 7. «Sin verificar» impide tratar una obra como reutilizable. Se analizó la pieza seleccionada de cada referencia, sin certificar el producto entero.

### Qué encontró REA

Se compiló por separado [Juanmaes83/rea 7.1.0 · 3a98825](https://github.com/Juanmaes83/rea/tree/3a988251f6f92fd6f87d9b0bb06a7e2b7df9d7ea) y se usó su [analizador estático](https://github.com/Juanmaes83/rea/blob/3a988251f6f92fd6f87d9b0bb06a7e2b7df9d7ea/docs/getting-started/cli.md#L19-L39) sobre tres carpetas aisladas. Los nombres de las funciones aparecen en el grafo semántico. La lectura de los argumentos, las condiciones y las consultas SQL permite interpretar su efecto.

| Lote | Archivos analizados | Hallazgo y comprobación manual |
|---|---|---|
| Food Studio · `ev_18fc9184d1a8…` | 8 | `checkPromo` aparece en [bag-extras.mjs:119](../commerce/bag-extras.mjs#L119), `openCheckout` en [class32-order-engine.js:415](../class32-order-engine.js#L415-L416) y `priceQuote` en [server/quotes.mjs:76](../server/quotes.mjs#L76). Seguir los argumentos hasta [online-checkout.mjs:63](../online-checkout.mjs#L63) muestra dónde se pierde el cupón. AR04 cubre ese salto. |
| Adjunto · `ev_7984de0dd347…` | 7 | R11 separa `filterAndBuildEntries` y R15 separa `computeEntries` de `drawWinners`. Aplicar primero los requisitos, después contar personas y por último resolver evita descartar una segunda respuesta válida. |
| Ampliación · `ev_201751752439…` | 11 | A01 identifica el control por cliente, A17 llama a `matchKeywords` y A16 transporta `utmSource`. De ahí salen tres operaciones diferentes con pruebas distintas, canjear, responder y atribuir. |

Los 26 archivos se procesaron sin errores de análisis sintáctico. REA no reconstruyó automáticamente las rutas HTTP de estos recortes. Se siguieron manualmente los adaptadores y las llamadas. Los recuentos no certifican el funcionamiento, la cobertura de pruebas o las autorizaciones externas.

<details>
<summary>Reproducir la lectura estática sin arrancar el producto</summary>

En una carpeta temporal ajena al producto, obtener los archivos con `git show REVISION:ruta` o desde los enlaces fijados. Usar REA compilado en su directorio independiente. En la raíz de REA, para cada lote con directorio absoluto y nombre distinto, ejecutar `node scripts/rea.mjs analyze-javascript-application "$LOTE" --detail summary --evidence_output "$SALIDA" --json`. La salida se escribe fuera del lote. Revisar `records[0].normalized_result.semantic_graph.nodes` y la ubicación de cada símbolo. Los identificadores anteriores son referencias de esta sesión, no rutas que necesite el implementador.

- **Food Studio.** Conservar en el lote la estructura de `publicar-redes.js`, `publicar-redes-studio.js`, `class32-order-engine.js`, `online-checkout.mjs`, `commerce/bag-extras.mjs`, `commerce/promotions.mjs`, `commerce/quote.mjs` y `server/quotes.mjs` de la base indicada en el encabezado.
- **Adjunto.** Archivos enlazados en R02, R04, R07, R11, R14 y R15, más [src/draws.js de Tómbola](https://github.com/RamiroAbadie/tombola/blob/0f49e7beac44b83c935601c230e10808f712ec7f/src/draws.js#L38-L59). Se usaron los alias locales o1, o3, o6, o10, o13, o14 y o3b con sus extensiones originales.
- **Ampliación.** Fuentes de A01, A02, A03, A04, A07, A11, A13, A15, A16, A17 y A18 con el identificador sin cero inicial y extensión original. Las demás referencias se revisaron por lectura, incluidas las piezas en Python, PHP, Java y Ruby.

</details>

### Piedras del adjunto

| ID y fuente | Fecha, autor de revisión y licencia | Qué conservar y qué evitar | Ficha |
|---|---|---|---|
| R01 · [Coho04/DC-Giveaway](https://github.com/Coho04/DC-Giveaway/blob/02cfff9be08b2e76df8c51a29b4888059aaa5d28/src/main/java/io/github/coho04/giveaway/discord/commands/Giveaway.java#L48-L74) | 2026-11-09 · dependabot[bot] · [02cfff9b](https://github.com/Coho04/DC-Giveaway/commit/02cfff9be08b2e76df8c51a29b4888059aaa5d28) · [MIT](https://github.com/Coho04/DC-Giveaway/blob/02cfff9be08b2e76df8c51a29b4888059aaa5d28/LICENSE) | Separar crear y finalizar con permiso explícito. Comprobar la sede además del rol. | [AR01](#ar01-abrir-acciones-sin-alterar-el-calendario), [AR02](#ar02-guardar-una-acción-y-aislar-cada-restaurante) |
| R02 · [Noobkiller89/fairdraw](https://github.com/Noobkiller89/fairdraw/blob/3d856321f9010b4ef7ae22738daf1b10de2e48d7/functions/src/handlers/draws.js#L169-L205) | 2026-12-03 · Votix AI · [3d856321](https://github.com/Noobkiller89/fairdraw/commit/3d856321f9010b4ef7ae22738daf1b10de2e48d7) · Sin verificar | Asociar la operación a un identificador y a su dueño. Este manejador recibe un nombre del cliente. El acta propia solo admitirá ganadores decididos por el servidor. | [AR09](#ar09-cerrar-la-lista-y-sortear-una-sola-vez) |
| R03 · [OMGeeky/comment-raffle](https://github.com/OMGeeky/comment-raffle/blob/746a57cbb91380da74e2fae83c35f4ef134bdf82/backend/main.py#L148-L176) | 2026-05-26 · Frederik · [746a57cb](https://github.com/OMGeeky/comment-raffle/commit/746a57cbb91380da74e2fae83c35f4ef134bdf82) · Sin verificar | Modo de demostración con datos ficticios. Aislar el ensayo para que nunca alimente una selección real. | [AR01](#ar01-abrir-acciones-sin-alterar-el-calendario), [AR08](#ar08-revisar-entradas-e-importar-sin-perder-participantes) |
| R04 · [RamiroAbadie/tombola](https://github.com/RamiroAbadie/tombola/blob/0f49e7beac44b83c935601c230e10808f712ec7f/src/eligibility.js#L25-L80) | 2026-12-09 · RamiroAbadie · [0f49e7be](https://github.com/RamiroAbadie/tombola/commit/0f49e7beac44b83c935601c230e10808f712ec7f) · [PolyForm Noncommercial 1.0.0](https://github.com/RamiroAbadie/tombola/blob/0f49e7beac44b83c935601c230e10808f712ec7f/LICENSE.md) | Previsualizar elegibles y explicar descartes. Diseñar la solución propia sin incorporar su implementación a un producto comercial. | [AR08](#ar08-revisar-entradas-e-importar-sin-perder-participantes), [AR09](#ar09-cerrar-la-lista-y-sortear-una-sola-vez) |
| R05 · `ainatechnologies/lotly` | GitHub 404 · sin licencia verificable | Solo citado en el adjunto. Para listas y presentación se usan A06 y A07. Sin dependencia de este repositorio. | En espera |
| R06 · [andresayac/instapick](https://github.com/andresayac/instapick/blob/c89ce99756f06948465163727c23fedae7bbb2a2/README.md#L92-L100) | 2026-04-17 · andresayac · [c89ce997](https://github.com/andresayac/instapick/commit/c89ce99756f06948465163727c23fedae7bbb2a2) · [MIT declarado en README](https://github.com/andresayac/instapick/blob/c89ce99756f06948465163727c23fedae7bbb2a2/README.md) | Una captura parcial altera las probabilidades. Exigir constancia de integridad y descartar la extracción no autorizada. | [AR08](#ar08-revisar-entradas-e-importar-sin-perder-participantes), [AR16](#ar16-importar-comentarios-mediante-canales-autorizados) |
| R07 · [barbaraborges/ig-winner-picker](https://github.com/barbaraborges/ig-winner-picker/blob/158ed03961f000844167ff41257b8faf35ae9e00/src/draw.ts#L70-L103) | 2026-12-09 · barbaraborges · [158ed039](https://github.com/barbaraborges/ig-winner-picker/commit/158ed03961f000844167ff41257b8faf35ae9e00) · [MIT](https://github.com/barbaraborges/ig-winner-picker/blob/158ed03961f000844167ff41257b8faf35ae9e00/LICENSE) | Cruzar candidatos con registros verificados y excluir ganadores previos cuando las bases lo indican. Un alias por sí solo no prueba identidad. | [AR07](#ar07-registrar-una-entrada-verificada-sin-alta-comercial), [AR09](#ar09-cerrar-la-lista-y-sortear-una-sola-vez) |
| R08 · `hemant2ai/FairDrop` | GitHub 404 · sin licencia verificable | Solo citado en el adjunto. Para listas cerradas y comprobación se usa R14. Sin dependencia de este repositorio. | En espera |
| R09 · [megoRU/GiveawayDiscordBot](https://github.com/megoRU/GiveawayDiscordBot/blob/7e857a73a03c004973abe339bebb5cac607828c6/src/main/java/main/giveaway/GiveawayUserHandler.java#L20-L41) | 2026-12-17 · megoRU · [7e857a73](https://github.com/megoRU/GiveawayDiscordBot/commit/7e857a73a03c004973abe339bebb5cac607828c6) · [GPL-3.0](https://github.com/megoRU/GiveawayDiscordBot/blob/7e857a73a03c004973abe339bebb5cac607828c6/LICENSE) | Evitar repetir un participante al actualizar la lista. Añadir una restricción en la base para altas simultáneas. | [AR07](#ar07-registrar-una-entrada-verificada-sin-alta-comercial) |
| R10 · [saidbengana/concours](https://github.com/saidbengana/concours/blob/1eadbbde338099c470ef762c0f214cc342b3f179/giveaway_comments.py#L61-L71) | 2026-11-05 · claude · [1eadbbde](https://github.com/saidbengana/concours/commit/1eadbbde338099c470ef762c0f214cc342b3f179) · Sin verificar | Recorrer todas las páginas y separar recopilar de sortear. Ante interrupción, conservar el cursor y bloquear el cierre. | [AR08](#ar08-revisar-entradas-e-importar-sin-perder-participantes), [AR16](#ar16-importar-comentarios-mediante-canales-autorizados) |
| R11 · [sammy-master/Insta-Winner-Picker](https://github.com/sammy-master/Insta-Winner-Picker/blob/2d35b5a3477824f00716cfed3494be210f295458/src/parser.js#L375-L414) | 2026-11-16 · sammy-master · [2d35b5a3](https://github.com/sammy-master/Insta-Winner-Picker/commit/2d35b5a3477824f00716cfed3494be210f295458) · Sin verificar | Filtrar antes de deduplicar. No tomar como válida la primera respuesta por el mero orden de llegada. | [AR08](#ar08-revisar-entradas-e-importar-sin-perder-participantes) |
| R12 · [schuman94/sorteos](https://github.com/schuman94/sorteos/blob/01ee74f66063486a095d7865d90f2f6c978c1684/app/Http/Controllers/RascaController.php#L48-L95) | 2025-06-09 · schuman94 · [01ee74f6](https://github.com/schuman94/sorteos/commit/01ee74f66063486a095d7865d90f2f6c978c1684) · [GPL-3.0](https://github.com/schuman94/sorteos/blob/01ee74f66063486a095d7865d90f2f6c978c1684/LICENSE) | Presentar unidades y proporciones del rasca. Cada premio se reserva en servidor antes de mostrarlo. | [AR15](#ar15-cuestionarios-sorteos-ponderados-y-premio-inmediato) |
| R13 · [somyadipghosh/giveaway](https://github.com/somyadipghosh/giveaway/blob/016f21e7582c7529a32a432e958c417f81a7d095/services/verification_service.py#L133-L170) | 2026-08-18 · somyadipghosh · [016f21e7](https://github.com/somyadipghosh/giveaway/commit/016f21e7582c7529a32a432e958c417f81a7d095) · Sin verificar | Comprobar al suplente antes de ascenderlo y conservar el motivo de sustitución. | [AR10](#ar10-entregar-el-premio-o-llamar-al-siguiente-suplente) |
| R14 · [xdapx/sorteo-ig-comentarios](https://github.com/xdapx/sorteo-ig-comentarios/blob/70eab567dc23de66e0cfc41de9b4477f1b56cf41/sorteo-core.js#L53-L74) | 2026-12-24 · xdapx · [70eab567](https://github.com/xdapx/sorteo-ig-comentarios/commit/70eab567dc23de66e0cfc41de9b4477f1b56cf41) · Sin verificar | Fijar orden y comprobar lista vacía o repetida. La lista privada no se publica para justificar el fallo. | [AR09](#ar09-cerrar-la-lista-y-sortear-una-sola-vez) |
| R15 · [yosriHamrouni/gleam-campaign-platform](https://github.com/yosriHamrouni/gleam-campaign-platform/blob/5187d96460f8030369da72d7bbd440fb9c2bfd1d/server/lib/competitionRules.js#L123-L150) | 2026-11-08 · yosriHamrouni · [5187d964](https://github.com/yosriHamrouni/gleam-campaign-platform/commit/5187d96460f8030369da72d7bbd440fb9c2bfd1d) · Sin verificar | Separar acciones acreditadas, puntos y elección sin reemplazo. Un botón pulsado no demuestra que la acción externa se completó. | [AR14](#ar14-acreditar-referidos-y-entradas-adicionales), [AR15](#ar15-cuestionarios-sorteos-ponderados-y-premio-inmediato) |

### Trazabilidad de las 18 incorporaciones

La columna «Pieza» enlaza la implementación elegida. Para la función general, las condiciones de uso y la edición disponible, consultar también el [apartado 7](#7-ampliación-de-la-búsqueda-en-github).

| ID y proyecto | Fecha, autor y revisión | Pieza | Ficha |
|---|---|---|---|
| A01 · offerkit/offerkit | 2026-11-20 · akshitkrnagpal · [bdd7ad25](https://github.com/offerkit/offerkit/commit/bdd7ad257d1a9692803636c53ea17ec5bdf58388) | [Límite por cliente](https://github.com/offerkit/offerkit/blob/bdd7ad257d1a9692803636c53ea17ec5bdf58388/packages/core/src/redemption/redeem.ts#L155-L182) | [AR03](#ar03-crear-y-vincular-el-cupón-c25), [AR04](#ar04-llevar-un-cupón-desde-la-bolsa-hasta-el-pago) |
| A02 · amicalhq/refref | 2026-12-09 · haritabh-z01 · [3ea17bf7](https://github.com/amicalhq/refref/commit/3ea17bf7766e6e3a34aa70f9742c40ba4bc64827) | [Ajuste tras devolución](https://github.com/amicalhq/refref/blob/3ea17bf7766e6e3a34aa70f9742c40ba4bc64827/packages/referral/src/adjustments.ts#L459-L470) | [AR14](#ar14-acreditar-referidos-y-entradas-adicionales) |
| A03 · formbricks/formbricks | 2026-12-29 · formbricks-factory[bot] · [e196a11b](https://github.com/formbricks/formbricks/commit/e196a11b375dcd02761a77b5ccdad6ba52e6197a) | [Verificación para encuestas por enlace](https://github.com/formbricks/formbricks/blob/e196a11b375dcd02761a77b5ccdad6ba52e6197a/apps/web/app/api/internal/link-survey-verification-emails/lib/operations.ts#L17-L42) | [AR07](#ar07-registrar-una-entrada-verificada-sin-alta-comercial), [AR15](#ar15-cuestionarios-sorteos-ponderados-y-premio-inmediato) |
| A04 · josephrltpa/nihawi | 2026-09-30 · josephrltpa · [7fb54005](https://github.com/josephrltpa/nihawi/commit/7fb54005f43090a15fe910992b56229833282883) | [Decisiones y revisión manual](https://github.com/josephrltpa/nihawi/blob/7fb54005f43090a15fe910992b56229833282883/src/utils/eligibilityEngine.ts#L80-L125) | [AR08](#ar08-revisar-entradas-e-importar-sin-perder-participantes) |
| A05 · camammoli/sorteo | 2026-11-12 · Carlos Ariel Mammoli · [53d755a5](https://github.com/camammoli/sorteo/commit/53d755a5b0b42367d7839563241be58dc4d39c6c) | [Cupo de titulares y reservas](https://github.com/camammoli/sorteo/blob/53d755a5b0b42367d7839563241be58dc4d39c6c/web/api.php#L221-L235) | [AR09](#ar09-cerrar-la-lista-y-sortear-una-sola-vez) |
| A06 · juliowriter/giveaway-picker | 2026-12-23 · juliowriter · [c10e415e](https://github.com/juliowriter/giveaway-picker/commit/c10e415ec5eba206738d7d2fcd96f9d2314bb076) | [Ocultar identidad en el anuncio](https://github.com/juliowriter/giveaway-picker/blob/c10e415ec5eba206738d7d2fcd96f9d2314bb076/app/Support/Mask.php#L47-L80) | [AR10](#ar10-entregar-el-premio-o-llamar-al-siguiente-suplente) |
| A07 · itsmefaijas/giveaway-picker | 2026-12-29 · itsmefaijas · [11cf340e](https://github.com/itsmefaijas/giveaway-picker/commit/11cf340e5eb3095bf07704acb35619902e3f2a8b) | [Pruebas de limpieza y suplentes](https://github.com/itsmefaijas/giveaway-picker/blob/11cf340e5eb3095bf07704acb35619902e3f2a8b/test/picker.test.js#L5-L20) | [AR08](#ar08-revisar-entradas-e-importar-sin-perder-participantes), [AR09](#ar09-cerrar-la-lista-y-sortear-una-sola-vez) |
| A08 · hatnote/montage | 2026-12-21 · translatewiki · [4dd6821f](https://github.com/hatnote/montage/commit/4dd6821fde3f024e01938525c91241e7fdc3411f) | [Ronda, plazo y mínimo de votos](https://github.com/hatnote/montage/blob/4dd6821fde3f024e01938525c91241e7fdc3411f/montage/rdb.py#L302-L321) | [AR11](#ar11-resolver-un-concurso-de-texto-con-jurado), [AR12](#ar12-ampliar-a-fotos-y-voto-popular) |
| A09 · Dric/simple-photos-contest | 2015-01-26 · Dric · [b9678521](https://github.com/Dric/simple-photos-contest/commit/b96785218a77a567000c2ad55293d2c3ac92f937) | [Voto por imagen o por concurso](https://github.com/Dric/simple-photos-contest/blob/b96785218a77a567000c2ad55293d2c3ac92f937/ajax_love.php#L6-L20) | [AR12](#ar12-ampliar-a-fotos-y-voto-popular) |
| A10 · hackmit/gavel | 2016-11-20 · anishathalye · [b60fab2e](https://github.com/hackmit/gavel/commit/b60fab2e9c7aaac8bc082ad9ab8ba773182f234a) | [Comparación de dos candidaturas](https://github.com/hackmit/gavel/blob/b60fab2e9c7aaac8bc082ad9ab8ba773182f234a/gavel/controllers/judge.py#L74-L94) | [AR11](#ar11-resolver-un-concurso-de-texto-con-jurado) |
| A11 · gitroomhq/postiz-app | 2026-12-29 · giladresisi · [98ecd968](https://github.com/gitroomhq/postiz-app/commit/98ecd968a473e115efb10d8a50e6c1e87008d327) | [Permisos separados en Instagram](https://github.com/gitroomhq/postiz-app/blob/98ecd968a473e115efb10d8a50e6c1e87008d327/libraries/nestjs-libraries/src/integrations/social/instagram.standalone.provider.ts#L44-L51) | [AR16](#ar16-importar-comentarios-mediante-canales-autorizados), [AR17](#ar17-responder-a-cena-en-instagram), [AR18](#ar18-programar-publicaciones-por-cuenta-c26-d) |
| A12 · inovector/mixpost | 2026-12-28 · lao9s · [f045f78e](https://github.com/inovector/mixpost/commit/f045f78ef1b9a48c9322b56eecbbe4d9e947c71c) | [Trabajo por cuenta y control de fallos](https://github.com/inovector/mixpost/blob/f045f78ef1b9a48c9322b56eecbbe4d9e947c71c/src/Actions/PublishPost.php#L12-L38) | [AR18](#ar18-programar-publicaciones-por-cuenta-c26-d) |
| A13 · fbsamples/whatsapp-api-examples | 2023-06-07 · dmitryvinn-fb · [de70ee90](https://github.com/fbsamples/whatsapp-api-examples/commit/de70ee908a67026e642aaee3703d20464e2a9466) | [Recepción de avisos de WhatsApp](https://github.com/fbsamples/whatsapp-api-examples/blob/de70ee908a67026e642aaee3703d20464e2a9466/receive-webhook-js/handler.js#L16-L35) | [AR19](#ar19-atender-consultas-y-notificar-premios) |
| A14 · chatwoot/chatwoot | 2026-12-29 · aakashb95 · [efb09ab1](https://github.com/chatwoot/chatwoot/commit/efb09ab1ba693857a2554e0f107ae08e8dcfff38) | [Eventos por cuenta y contacto](https://github.com/chatwoot/chatwoot/blob/efb09ab1ba693857a2554e0f107ae08e8dcfff38/app/jobs/webhooks/instagram_events_job.rb#L13-L26) | [AR19](#ar19-atender-consultas-y-notificar-premios) |
| A15 · miantiao-me/Sink | 2026-12-29 · miantiao-me · [20e35de9](https://github.com/miantiao-me/Sink/commit/20e35de935f1db6a208b4f5460849bf2ac42ad7e) | [Etiquetas UTM](https://github.com/miantiao-me/Sink/blob/20e35de935f1db6a208b4f5460849bf2ac42ad7e/app/src/lib/links/url-params.ts#L1-L8) | [AR06](#ar06-mostrar-bases-y-medir-el-origen-del-enlace), [AR13](#ar13-atribuir-visitas-participaciones-y-ventas) |
| A16 · umami-software/umami | 2026-12-03 · mikecao · [71b7be54](https://github.com/umami-software/umami/commit/71b7be542490e6b7b342e4cf6873af592fbc1833) | [Eventos con procedencia](https://github.com/umami-software/umami/blob/71b7be542490e6b7b342e4cf6873af592fbc1833/src/queries/sql/events/saveEvent.ts#L39-L48) | [AR13](#ar13-atribuir-visitas-participaciones-y-ventas) |
| A17 · im-anishraj/instagram-comment-to-dm | 2026-12-17 · im-anishraj · [7db1374e](https://github.com/im-anishraj/instagram-comment-to-dm/commit/7db1374e118fd13aae069f06eb9bb17d005665c6) | [Respuesta única por comentario](https://github.com/im-anishraj/instagram-comment-to-dm/blob/7db1374e118fd13aae069f06eb9bb17d005665c6/lib/queue/dm-worker.ts#L61-L78) | [AR17](#ar17-responder-a-cena-en-instagram) |
| A18 · Aarif5856/TikTok-AutoUploader | 2025-09-23 · h15629526027 · [5695f8f7](https://github.com/Aarif5856/TikTok-AutoUploader/commit/5695f8f76f09dbf8473671cd4514c3cf23b38c32) | [Permisos de carga y publicación](https://github.com/Aarif5856/TikTok-AutoUploader/blob/5695f8f76f09dbf8473671cd4514c3cf23b38c32/backend/src/services/TikTokAPIService.ts#L54-L67) | [AR18](#ar18-programar-publicaciones-por-cuenta-c26-d) |

## 9. Contrato de implementación propuesto

**Cómo usar esta guía.** Los enlaces relativos de auditoría describen la base histórica. Los enlaces de AR01 a AR09 apuntan al código exacto de desarrollo. Las rutas de las demás fichas son propuestas salvo que se identifiquen como existentes.

| Si te encargan… | Orden de lectura y trabajo | Resultado de ensayo |
|---|---|---|
| Primera promoción | AR01 → AR02 → AR03 → AR04 → AR05 → AR13 → AR20 | El local guarda el cupón, lo anuncia y verifica el total del pedido. |
| Sorteo sin API social | AR01–02 → AR05–10 → AR13 → AR20 | Inscripción por enlace, cierre único, suplencia y entrega. AR05 y AR13 admiten acciones sin cupón. |
| Concurso de texto | AR01–02 → AR05–08 → AR11 → AR10 → AR13 → AR20 | El jurado puntúa y deja un fallo trazable. AR10 acepta el resultado de AR09 **o** de AR11. |
| Ampliaciones | AR12 o AR14–19 según la ficha → AR20 | Prototipos apagados, cada uno con su adaptador simulado. No bloquean los tres recorridos anteriores. |

### Vocabulario y responsabilidades

- **Restaurante** (`restaurantId`) es el proyecto de un negocio. **Sede** (`locationId`) es un punto de venta suyo. Nunca derivar la sede del nombre de marca. Para la primera versión, una acción pertenece a un restaurante y una sede.
- **Acción** define la oferta o reglas. **Publicación** es el anuncio editable de esa acción. **Entrada** es una inscripción recibida. **Resolución** es el resultado definitivo de un sorteo o concurso. **Entrega** es el registro del premio efectivamente entregado. Un **canje comercial** ocurre al confirmar un presupuesto.
- **Modelo puro** significa que recibe datos y devuelve una decisión sin tocar pantalla, red o reloj global. **RPC** es una función de base de datos invocada por el servidor. **Idempotencia** significa que repetir la misma petición devuelve el mismo resultado sin repetir el efecto.
- **En el navegador** quedan el material y la publicación. **En el proyecto publicado** solo las condiciones comerciales que ya consume el presupuesto. **En servidor** las operaciones privadas, las versiones de bases, los participantes, los resultados y el historial. Ninguna lista de clientes se añade al proyecto público.

### Modelo mínimo y estados

AR02 incluye `commerce/acciones.mjs` para reglas puras, `server/acciones.mjs` para coordinación y `supabase/candidates/acciones.sql` como **propuesta** de tablas y funciones. Implementar cada grupo de filas con la ficha que lo necesita. Usar UUID para identificadores internos, `timestamptz` para instantes, importes enteros en céntimos y horas UTC con zona IANA de la sede para mostrar. En cada tabla hija exigir clave externa compuesta por restaurante y acción. Para referencias de una entrada o premio exigir también la misma acción.

| Registro nuevo | Campos mínimos y restricciones |
|---|---|
| `acciones` · AR02 | `restaurant_id, id, location_id, slug, tipo, titulo, estado, revision, zona, inicio, fin, owner_id, created_at`. Clave por restaurante e ID. Enlace opaco único por restaurante. Tipo inicial `promo`, `sorteo` o `concurso`. Fin posterior al inicio. |
| `accion_versiones` · AR02 | Una fila por acción y versión con bases, reglas, plazo de reclamación, premio, unidades, número de suplentes o referencia al cupón y versión de carta. Inmutable una vez activada. No incluir credenciales. |
| `accion_entradas` · AR07–08 | ID, versión aceptada, referencia privada de identidad, origen, clave de envío, fecha de aceptación, respuesta, estado y motivo. Un envío lógico por clave. Índice único parcial por identidad y acción para la entrada válida en el modo simple. Permitir intentos rechazados y correcciones. |
| `accion_cierres`, `accion_resoluciones` · AR09 y AR11 | Una fila de cada clase por acción. Cierre con versión, fecha, lista ordenada de IDs elegibles y recuentos. Resolución con método, versión del algoritmo, orden de titulares y reservas o fallo, fecha y actor. No permitir sobrescritura. |
| `accion_entregas` · AR10 | Una fila por plaza de premio con entrada adjudicada, estado, fecha límite, identificador de canje de un uso y responsable. No almacenar el código de canje en claro. Historial de sustituciones en eventos. |
| `accion_evaluaciones` · AR11 | Ronda, entrada, jurado, puntuaciones, motivo, fecha. Un voto por jurado, entrada y ronda. Impedir cambios tras el fallo. |
| `accion_eventos`, `accion_operaciones` · AR02 | Evento con actor, instante, operación, entidad y motivo sin datos de contacto. Para operaciones, clave única por restaurante, actor, operación y clave de petición, huella de la carga normalizada y referencia al resultado. Misma clave con otra carga devuelve conflicto. |
| `accion_cupones` · AR03 | Restaurante, acción, código normalizado, revisión comercial y fechas. Un código reservado para una sola acción por restaurante. Usa el registro comercial ya publicado. No duplicar descuentos ni los movimientos de `coupon_redemptions`. |

**Transiciones.** Guardar crea `borrador`. Activar fija una versión y pasa a `programada` si falta tiempo o a `activa` si ya empezó. Calcular el estado efectivo con el reloj de servidor en cada consulta y escritura. Desde el inicio incluido hasta el fin excluido se admite participación. Al llegar al fin, cerrar admisión incluso si nadie abrió Studio. El cierre materializa la lista una vez. Una acción `cerrada` puede resolverse y después archivarse cuando no queden premios pendientes. Permitir cancelación motivada antes del fallo, conservar el historial y cerrar nuevas altas. Cancelar un anuncio no desactiva un cupón publicado. En promociones mostrar la vigencia comercial efectiva hasta que se retire de la carta publicada.

Para fechas de cupón respetar los días inclusivos de [checkPromo](../commerce/promotions.mjs#L43-L58). El último día se completa en la zona de la sede. Convertir el fin exclusivo a la medianoche local siguiente, sin sumar 24 horas fijas. Para sorteos y concursos pedir hora y zona, rechazar horas inexistentes y exigir desplazamiento explícito si una hora se repite. Reutilizar [validTimezone y localParts](../commerce/locations.mjs#L51-L62) para comprobar el resultado.

### Contratos HTTP por fase

AR01 entrega `acciones-status` y AR02 entrega `acciones-studio`. AR06 entrega la lectura pública `acciones-ficha`. AR07 incorpora la inscripción verificada con `acciones-participar` en ensayo. AR08 incorpora `entradas`, `importar` y `moderar` en `acciones-studio`. AR09 incorpora `cerrar` y `resolver`, y `ver` devuelve el acta a quien gestiona.

Conservar [api/quotes.js](../api/quotes.js) y [api/orders.js](../api/orders.js). Ambas rutas usan POST y JSON. En [server/commerce-http.mjs](../server/commerce-http.mjs#L34-L60) se exige compra habilitada, restaurante permitido, almacenamiento y cuerpo de hasta 32 KiB. Despachar el prefijo reservado **antes** de [crear presupuestos por defecto](../server/commerce-http.mjs#L189-L190) y [crear pedidos](../server/commerce-http.mjs#L208-L250). Una operación desconocida del prefijo devuelve 422 sin tocar pedidos. No subir archivos ni listas grandes en ese cuerpo.

| Ruta y `action` nuevos | Quién y entrada adicional | Salida mínima |
|---|---|---|
| `/api/quotes` · `acciones-status` | `restaurantId` | 200 con `ok, enabled, tipos`. Sin configuración privada. Apagado devuelve `enabled:false` si superó los controles comunes. |
| `/api/quotes` · `acciones-ficha` | Público con `restaurantId, slug, origen`. | 200 con `ficha, origen, ahora`. 404 común para enlace privado, retirado, inexistente, de otro restaurante o con el módulo apagado. Sin lista de participantes ni resultados privados. |
| `/api/orders` · `acciones-participar` | Sesión verificada de participante, `restaurantId, slug, version, aceptaBases, respuesta, origen, clave` | 201 con `entradaId, estado, fecha` sin revelar quién más participa. Misma petición devuelve 200 con el mismo recibo. |
| `/api/orders` · `acciones-studio` | Sesión de equipo, `restaurantId, op, accionId, revision, datos, clave`. Omitir ID al crear y clave al leer. | 201 al crear, 200 al consultar o modificar con `ok, accionId, revision, resultado`. Listas paginadas devuelven `items, cursor`. |

**Sesión y permisos.** Seguir [userResolver y staff_actor](../server/commerce-http.mjs#L211-L228) y ampliar [authorize](../commerce/access.mjs#L43-L50). El servidor obtiene usuario, rol y sede. Nunca aceptar esos privilegios del cuerpo. Para una acción existente cargar primero el registro por restaurante y después autorizar sobre su sede real. Para crear, validar la sede contra el contexto de la carta. Propuesta de permisos mínimos para el ensayo:

| Permiso propuesto | Operaciones `op` | Perfil |
|---|---|---|
| `acciones.read`, `acciones.edit` | `listar, ver, crear, guardar, comprobarCupon` | Dueño, encargado y editor de esa sede. Sin contactos en el listado. |
| `acciones.manage` | `activar, cancelar, moderar, importar, cerrar, resolver, sustituir, archivar, informe` | Dueño o encargado. Registrar motivos en cancelación, exclusión y sustitución. |
| `acciones.score` | `evaluar` | Solo miembros habilitados y asignados al jurado de esa acción. Sin acceso a contactos. |
| `acciones.deliver` | `entregar` | Dueño, encargado o atención de esa sede. Devolver únicamente estado y premio. |
| `acciones.export` | `exportar` | Solo dueño con segundo factor reciente. Exportación desactivada hasta definir ámbito y conservación. |

**Contenido de `datos` por operación.** En AR02 la sede determina la zona, los privilegios del cuerpo se ignoran y una versión activada queda congelada. El resto del cuadro anticipa las ampliaciones.

| Operación | Datos para el ensayo | Comprobación decisiva |
|---|---|---|
| `crear`, `guardar` | `tipo, titulo, locationId, zona, inicio, fin, bases, reglas`. Para promoción añadir `codigo`. Para premios añadir `premio, unidades, suplentes, plazoHoras`. En concursos añadir `criterios`. | La creación devuelve ID y revisión. Una edición requiere la revisión leída. Borrador incompleto permitido, activación incompleta rechazada. |
| `comprobarCupon`, `activar` | Código normalizado y revisión publicada cuando proceda. La versión de las bases la fija el servidor al activar. | El cupón debe pertenecer a la carta de ese local y seguir vigente durante todo el periodo anunciado. |
| `importar`, `moderar` | `loteId, pagina, filas, ultima` o `entradaId, decision, motivo`. | No duplicar páginas. Comprobar continuidad, total y ausencia de errores antes de marcar completo. El operador no altera el contenido original de la entrada. |
| `cerrar`, `resolver` | Sin lista ni ganador en la solicitud. Para un empate de jurado solo se admite el desempate motivado y restringido a las candidaturas empatadas. | La hora de base de datos cierra las altas. Si quedan revisiones, denegar la congelación hasta resolverlas. Reservar `cerrar` y `resolver` a sus transacciones, sin editar después la lista. |
| `evaluar` | `entradaId, ronda, originalidad, relacion, motivo`. | El servidor identifica al evaluador y exige asignación a la acción. |
| `sustituir`, `entregar` | `plaza, motivo` o `plaza, codigoTemporal`. | El suplente se toma del orden persistido. El código de entrega se distingue del código de descuento. |
| `cancelar`, `archivar`, `informe` | Motivo de cancelación, archivo sin parámetros o intervalo para el informe. | Conservar el acta. La exportación de contactos se mantiene deshabilitada. |

**Errores.** Devolver `{ok:false, reason}` y estado HTTP. 401 para sesión ausente, 403 para permiso insuficiente, 404 para recurso invisible, 409 para revisión obsoleta, cierre, duplicado o conflicto de clave, 413 para exceso de tamaño, 422 para datos inválidos, 429 para exceso de intentos y 503 para servicio indisponible. En 409 de edición ofrecer recargar y mantener la copia del usuario. En 503 conservar el borrador y reintentar con la misma clave. El servidor autoriza antes de recuperar una respuesta anterior.

### Datos de ensayo comunes

Usar los restaurantes ficticios de [tests/fs10-quote-pg.mjs](../tests/fs10-quote-pg.mjs#L16-L43). El restaurante R1 tiene una sede `local-a` y una segunda sede para probar restricciones. R2 es otro negocio. Reloj fijo de ejemplo en Madrid, 5 de enero de 2027 a mediodía. Ampliar la muestra de CONFIG con los platos `comida` a 30,00 € y `bebida` a 5,00 €, y añadir el cupón del ejemplo a `checkout.promos`. Probar una unidad de cada plato, franja libre y contacto ficticio. En producción no se crean estas muestras.

```json
{
  "code": "MESA10",
  "kind": "percent",
  "percent": 10,
  "locationId": "local-a",
  "from": "2027-01-04",
  "until": "2027-01-10",
  "minSubtotalMinor": 3000,
  "excludeIds": ["bebida"],
  "maxUses": 1,
  "stackable": false
}
```

Con 3.000 céntimos de comida y 500 de bebida excluida, recogida sin gastos, el subtotal es 3.500, la base descontable 3.000, el descuento 300 y el total 3.200. El mínimo se evalúa sobre el subtotal según FS07. El siguiente ejemplo muestra la forma de una solicitud nueva de participación. El servidor de prueba debe asociar el enlace, la sesión ficticia y la versión antes de enviarla.

```json
{
  "action": "acciones-participar",
  "restaurantId": "11111111-2222-4333-8444-555555555555",
  "slug": "cena-ensayo-7kf4",
  "version": 1,
  "aceptaBases": true,
  "respuesta": "CENA",
  "origen": {"source": "instagram", "content": "anuncio"},
  "clave": "test-inscripcion-001"
}
```

Respuesta esperada de ejemplo con la sesión verificada, requisitos cumplidos y periodo abierto:

```json
{"ok":true,"entradaId":"11111111-aaaa-4bbb-8ccc-000000000001","estado":"valida","fecha":"2027-01-05T11:00:00Z"}
```

## 10. Fichas de trabajo

Cada ficha comparte los contratos y límites del apartado 9 y las pruebas del apartado 11. Las referencias R proceden del adjunto y las A de la ampliación. En la tercera columna figuran los pasos previos y después las referencias. Si una ficha se encarga por separado, preparar la entrada de sus dependencias con datos de ensayo. Mantener la función apagada cuando falte un permiso externo. La autorización se comprueba por operación en servidor, también al llamar directamente a la API. Si se apaga Acciones, respetar los cupones comerciales ya publicados y no modificar el total del pedido por el estado de la pestaña.

| Ficha | Objetivo | Dependencias y origen |
|---|---|---|
| [AR01](#ar01-abrir-acciones-sin-alterar-el-calendario) | Abrir Acciones sin alterar el calendario | Inicio · R01 |
| [AR02](#ar02-guardar-una-acción-y-aislar-cada-restaurante) | Guardar una acción y aislar cada restaurante | AR01 · R01, R02 |
| [AR03](#ar03-crear-y-vincular-el-cupón-c25) | Crear y vincular el cupón C25 | AR02 · A01 |
| [AR04](#ar04-llevar-un-cupón-desde-la-bolsa-hasta-el-pago) | Llevar un cupón desde la bolsa hasta el pago | AR03 · A01 |
| [AR05](#ar05-crear-anuncio-recordatorio-y-cierre-desde-la-ficha) | Crear anuncio, recordatorio y cierre desde la ficha | AR02 y AR03 si hay cupón · A12 |
| [AR06](#ar06-mostrar-bases-y-medir-el-origen-del-enlace) | Mostrar bases y medir el origen del enlace | AR02 · A03, A15 |
| [AR07](#ar07-registrar-una-entrada-verificada-sin-alta-comercial) | Registrar una entrada verificada sin alta comercial | AR06 · A03, R07, R09 |
| [AR08](#ar08-revisar-entradas-e-importar-sin-perder-participantes) | Revisar entradas e importar sin perder participantes | AR07 · R03, R04, R06, R10, R11, A04, A07 |
| [AR09](#ar09-cerrar-la-lista-y-sortear-una-sola-vez) | Cerrar la lista y sortear una sola vez | AR08 · R02, R14, A05, A07 |
| [AR10](#ar10-entregar-el-premio-o-llamar-al-siguiente-suplente) | Entregar el premio o llamar al siguiente suplente | AR09 o AR11 · R13, A06 |
| [AR11](#ar11-resolver-un-concurso-de-texto-con-jurado) | Resolver un concurso de texto con jurado | AR08 · A08, A10 |
| [AR12](#ar12-ampliar-a-fotos-y-voto-popular) | Ampliar a fotos y voto popular | AR11 · A08, A09 |
| [AR13](#ar13-atribuir-visitas-participaciones-y-ventas) | Atribuir visitas, participaciones y ventas | AR02 más las fuentes disponibles · A15, A16 |
| [AR14](#ar14-acreditar-referidos-y-entradas-adicionales) | Acreditar referidos y entradas adicionales | AR07, AR13 · R15, A02 |
| [AR15](#ar15-cuestionarios-sorteos-ponderados-y-premio-inmediato) | Cuestionarios, sorteos ponderados y premio inmediato | AR07–10, AR14 solo para referidos · R12, R15 |
| [AR16](#ar16-importar-comentarios-mediante-canales-autorizados) | Importar comentarios mediante canales autorizados | AR08 · R03, R06, R10, A11 |
| [AR17](#ar17-responder-a-cena-en-instagram) | Responder a «CENA» en Instagram | AR06, AR16 · A11, A17 |
| [AR18](#ar18-programar-publicaciones-por-cuenta-c26-d) | Programar publicaciones por cuenta, C26 D | AR05 · A11, A12, A18 |
| [AR19](#ar19-atender-consultas-y-notificar-premios) | Atender consultas y notificar premios | AR10 para premios, AR06 para consultas · A13, A14 |
| [AR20](#ar20-cerrar-la-entrega-y-poder-apagarla) | Cerrar la entrega y poder apagarla | Cada recorrido anterior · todos los orígenes aplicables |

### AR01 Abrir Acciones sin alterar el calendario

**Implementada y ensayada en [#425](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/425).** De R01 (MIT) conservamos la separación entre abrir una herramienta y autorizar las operaciones. Código propio. La puerta de entrada y la gestión de permisos se comprueban por separado.

1. [El cargador de redes](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c7e174c159b7565ce5bc90f4a17ae1b516f54c9f/class4-runtime-guard.js#L866-L876) ya pide el estado al abrir Studio. Se mantiene intacto. [El calendario](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c7e174c159b7565ce5bc90f4a17ae1b516f54c9f/publicar-redes-studio.js#L197-L210) emite `restaurant:redes-lista` cuando el panel existe. Así se cubre también la instalación diferida.
2. [La vista privada](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c7e174c159b7565ce5bc90f4a17ae1b516f54c9f/restaurant-cloud-preview.js#L431-L444) comprueba si el panel ya está listo o escucha el evento una vez. Pasa `token` y `projectId` a [mount](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c7e174c159b7565ce5bc90f4a17ae1b516f54c9f/studio-acciones.mjs). No se escribe la sesión en la página.
3. [Encendido](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c7e174c159b7565ce5bc90f4a17ae1b516f54c9f/server/encendido.mjs) y [HTTP](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c7e174c159b7565ce5bc90f4a17ae1b516f54c9f/server/commerce-http.mjs#L72-L88) exigen redes y acciones en el mismo restaurante. [El catálogo](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c7e174c159b7565ce5bc90f4a17ae1b516f54c9f/studio-orden-datos.js#L34-L37) agrupa Acciones con Calendario mediante `con:'redes'`. [La navegación clásica](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c7e174c159b7565ce5bc90f4a17ae1b516f54c9f/class51-studio-nav-groups.js#L26) también la reconoce.
4. [Prueba del panel](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c7e174c159b7565ce5bc90f4a17ae1b516f54c9f/tests/acciones-e2e.mjs) y [prueba del servidor](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c7e174c159b7565ce5bc90f4a17ae1b516f54c9f/tests/encendido-por-local.mjs) cubren fallo, apagado, sesión ausente, doble montaje y prefijo desconocido. Con AR02 además se exige una primera lectura autorizada. Si falla, la pestaña queda oculta.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR02 Guardar una acción y aislar cada restaurante

**Implementada y ensayada en [#426](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/426).** R01 separa permisos y R02 asocia una acción a su responsable. R02 tiene licencia sin verificar. Se reimplementó la idea sin incorporar código externo. La identidad procede de la sesión verificada.

| Paso | Archivo | Qué ocurre |
|---|---|---|
| 1. Abrir y editar | [studio-acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/9deb56c42f54ee7cc2005028e8732fe0f2694636/studio-acciones.mjs) | `mount` pide la primera página. `editor` muestra lista y formulario en español e inglés. Seleccionar sede y tipo, escribir título y guardar. Los cambios sin guardar sobreviven al cambio de pestaña dentro de la página. |
| 2. Enviar | [acciones-api.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/9deb56c42f54ee7cc2005028e8732fe0f2694636/acciones-api.mjs) | POST privado con Bearer. La misma operación pendiente conserva la clave en memoria al reintentar sin cambios. Si hay un 503, reintentar antes de recargar. Si ya se cerró la página, consultar la lista antes de crear otra vez. |
| 3. Autorizar | [HTTP](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/9deb56c42f54ee7cc2005028e8732fe0f2694636/server/commerce-http.mjs#L217-L231), [permisos](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/9deb56c42f54ee7cc2005028e8732fe0f2694636/commerce/access.mjs#L8-L16) y [servicio](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/9deb56c42f54ee7cc2005028e8732fe0f2694636/server/acciones.mjs) | `staff_actor` determina roles. `quotes_context` aporta carta y sedes. Editor lee y guarda. Dueño y encargado también activan, cancelan y archivan. Para editar se recupera la sede guardada. No se permite mover la acción. |
| 4. Validar | [Modelo](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/9deb56c42f54ee7cc2005028e8732fe0f2694636/commerce/acciones.mjs) | Al activar se relee el borrador. Inicio incluido y fin excluido con desplazamiento de la sede. Se exigen bases y reglas. Promoción necesita código único en la carta publicada y fechas compatibles. Premios requieren 1–1000 unidades, 0–1000 suplentes, 1–8760 horas de reclamación y descripción. Concurso exige criterios. |
| 5. Confirmar | [SQL candidato](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/9deb56c42f54ee7cc2005028e8732fe0f2694636/supabase/candidates/acciones.sql) | `acciones_studio` limita la consulta por restaurante y sede. Bloquea la clave de escritura y después la fila. Repetir la misma petición recupera la respuesta. Otra carga con esa clave o una revisión obsoleta devuelve 409. Registra eventos, operaciones y la versión de activación. RLS habilitada y ejecución reservada al servicio. |

**Ejemplo reproducible.** En el entorno ficticio, enviar este cuerpo a `POST /api/orders` con sesión del dueño. Para usarlo dentro de [la prueba](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/9deb56c42f54ee7cc2005028e8732fe0f2694636/tests/acciones-pg.mjs) basta llamar a `post('crear',{datos,clave})` con los valores del ejemplo.

```json
{
  "action": "acciones-studio",
  "restaurantId": "11111111-2222-4333-8444-555555555555",
  "op": "crear",
  "clave": "ensayo-cena-001",
  "datos": {
    "locationId": "local-a", "tipo": "sorteo", "titulo": "Cena para dos",
    "inicio": "2098-01-01T10:00+01:00", "fin": "2098-01-02T10:00+01:00",
    "bases": "Mayores de edad", "reglas": "Una entrada por persona",
    "premio": "Cena", "unidades": 1, "suplentes": 0, "plazoHoras": 48
  }
}
```

- **Crear y guardar.** Esperar 201 y conservar `accionId` y `revision:1`. Repetir sin cambios devuelve 200 y el mismo ID. Enviar `guardar` con ID, revisión 1, nueva clave y todos los datos editados. Esperar revisión 2. Otra escritura con revisión 1 y otra clave devuelve 409. Copiar el texto local antes de recargar la versión guardada.
- **Consultar.** Usar `ver` con ID o `listar` sin ID. Cada página devuelve hasta 20 elementos. Reenviar `cursor` hasta recibir null. El mismo ID consultado en R2 devuelve 404.
- **Gestionar.** Para `activar` enviar ID, revisión 2 y clave nueva. Esperar versión 3 y estado programada. Para `cancelar` enviar revisión 3 y `datos.motivo`. Para `archivar` usar revisión 4 tras cancelar. Usar una clave distinta por operación. Cada respuesta devuelve la revisión siguiente.
- **Límite.** Activar en ensayo no publica anuncios, crea descuentos, recoge entradas ni elige ganadores. AR07 protege el archivo con entradas pendientes. AR10 debe incluir las entregas. No aplicar el SQL a una base compartida.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR03 Crear y vincular el cupón C25

**Implementada en [PR #427](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/427).** Desde Clientes → Publicar en redes → Acciones, crea una promoción y elige una sede. Puedes elegir un código publicado o escribir uno y abrir «Crear cupón».

1. [`commerce/cupones-studio.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/74c62cc8815ab9d647118c02ca2e4734e3d08b63/commerce/cupones-studio.mjs) valida el código normalizado, fechas reales y ordenadas, importe positivo entero en céntimos o porcentaje entero de 1 a 100, mínimo y usos enteros no negativos. Cero usos como límite significa sin límite. Las exclusiones son identificadores separados por comas. Los códigos nuevos llevan `stackable:false`.
2. «Añadir al borrador de la web» modifica únicamente `modules.storefront.checkout.promos`. Conserva las demás ofertas y el IVA. El mensaje «Pendiente de publicar en la web» se refiere a la carta. «Guardar borrador» en [`studio-acciones.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/74c62cc8815ab9d647118c02ca2e4734e3d08b63/studio-acciones.mjs) guarda por separado la acción privada con su título, sede y condiciones. Publicar la carta exige el flujo habitual y permisos. En estas pruebas se simuló la carta publicada.
3. Tras publicar, vuelve a la lista, actualiza y abre la acción. «Comprobar cupón» utiliza [`acciones-api.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/74c62cc8815ab9d647118c02ca2e4734e3d08b63/acciones-api.mjs) con `op: "comprobarCupon"`, `accionId` y `revision`. Es una lectura privada. [`server/acciones.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/74c62cc8815ab9d647118c02ca2e4734e3d08b63/server/acciones.mjs) compara la copia de las condiciones con el cupón vigente de la sede, comprueba los días incluidos, la zona y el cupo. Completa bases, reglas y fechas para pasar la comprobación. Si guardaste solo un código todavía inexistente, vuelve a guardar el borrador una vez publicada la oferta.
4. «Activar en ensayo» vuelve a comprobar los datos. El [`supabase/candidates/acciones.sql`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/74c62cc8815ab9d647118c02ca2e4734e3d08b63/supabase/candidates/acciones.sql) reserva el código de forma atómica en `accion_cupones` junto a la versión. Una segunda acción recibe `409 reservado`. La reserva histórica se conserva al cancelar. No se publica ni se retira la oferta desde aquí.

**Caso de fallo.** «mesa 10» y «MESA10» colisionan. Si las condiciones cambian, se agotan los usos o se retira el cupón, se bloquea el anuncio. Si cambia un cupón ya activado, mantén la versión histórica y crea otra oferta con otro código. Un cupo global no identifica a una persona.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR04 Llevar un cupón desde la bolsa hasta el pago

**Implementada en [PR #428](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/428).** El código comercial funciona independientemente del interruptor de Acciones. Solo se muestra el campo desde la bolsa online si hay promociones configuradas o códigos aplicados.

1. [`commerce/bag-extras.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f6722c2bee53c849927abf28274b64fe95ba3fc8/commerce/bag-extras.mjs) usa la sede elegida y su zona. Con varias sedes pide elegir una. Aísla la sesión por restaurante y sede y expone una copia mediante `RestaurantOrderExtras.codes()`.
2. El botón online de [`class32-order-engine.js`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f6722c2bee53c849927abf28274b64fe95ba3fc8/class32-order-engine.js) pasa los códigos y las sedes a [`online-checkout.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f6722c2bee53c849927abf28274b64fe95ba3fc8/online-checkout.mjs). Si no se cargó la bolsa de ensayo, el cliente puede escribir el código. Si llegan varios, debe elegir uno o ninguno. Se aplica `codeOf` y se omite el campo vacío.
3. El servidor recibe `action: "create"`, sede, líneas sin precios, contacto y, en el ejemplo, `coupon: "MESA10"`. La prueba pasa por el botón real. Tres unidades de comida a 10 € y una bebida excluida a 5 € dan **35 € − 3 € = 32 €** en el presupuesto simulado.
4. Ante 422 se explica el motivo de `detail.reason`. Un 409 con presupuesto cambiado sustituye el desglose y requiere otra pulsación para aceptar el nuevo `digest`. Un 410 devuelve al formulario. No se crea un pedido si falla la confirmación.

**Límite comercial.** FS10 consume el cupón en la confirmación aunque se abandone el pago. No se cambió esa política. AR13 conciliará pagos y devoluciones. El ensayo no abrió una pasarela real.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR05 Crear anuncio, recordatorio y cierre desde la ficha

**Implementada en [PR #429](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/429) para anuncio y recordatorio.** Abre una acción activa o programada. Elige la finalidad y pulsa «Preparar publicación». El resultado permanece bloqueado hasta que AR09 o AR11 devuelvan una resolución autorizada.

1. [`studio-acciones.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5bcb79f836d35c237a2ec9ac3516ddcb80f1e831/studio-acciones.mjs) consulta la versión, abre `RestaurantStudioOrden.va('redes')` y después llama a `RestaurantPublicarStudio.ui.empieza`. [`commerce/acciones-redes.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5bcb79f836d35c237a2ec9ac3516ddcb80f1e831/commerce/acciones-redes.mjs) prepara únicamente `accionId, accionVersion, finalidad, dia, nombre, titular, texto`. El recordatorio usa el último día local incluido. Revisa el texto, las exclusiones y la imagen antes de compartir.
2. [`publicar-redes-studio.js`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5bcb79f836d35c237a2ec9ac3516ddcb80f1e831/publicar-redes-studio.js) guarda la pieza local incluso antes de elegir la foto. Moverla modifica el calendario editorial. Borrarla conserva la acción. Los borradores antiguos sin vínculo mantienen el flujo anterior.
3. Al abrir la vista de publicación y al intentar compartir, copiar, abrir o descargar, se consulta de nuevo la acción. Las promociones también pasan por `comprobarCupon`. Ante cambio, cierre, cancelación, falta de acceso o fallo de red, se conserva la edición. Tras una comprobación válida, vuelve a pulsar el mismo botón en cinco segundos. Este segundo gesto permite abrir la hoja nativa del móvil.
4. El dueño marca manualmente cada destino. No se comprueba lo que se escribe a mano ni se puede retirar una copia ya descargada. El texto generado no incluye las bases privadas, listas ni datos de los participantes. AR06 añade el enlace cuando el responsable habilita una ficha pública.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR06 Mostrar bases y medir el origen del enlace

**Implementada en la [PR #430](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/430).** El [primer cambio](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/d4709036) incluye el enlace directo y el [segundo](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/6641d42e73878dbec1cc085ca9edd819f1d9c01b) añade el QR por mesa. Una visita indica que se abrió una ficha. La inscripción, aceptación de bases e identificación de participantes llegan en AR07.

#### Recorrido del restaurante

1. En Clientes → Publicar en redes → Acciones, abre un borrador. En «Ficha pública» elige «Publicar al activar». La opción inicial es «Mantener privada». Las versiones activadas antes de AR06 siguen siendo privadas.
2. Revisa el título, las reglas, las bases y el premio o descuento. Para concursos añade criterios. Completa organizador, territorio, edad y requisitos, tratamiento de datos, contacto público sin correo, método de resolución y comunicación o condiciones del descuento, y cómo reclamar. El formulario rechaza `@` en los textos públicos. Revisa manualmente que no queden datos personales ni notas internas.
3. Guarda el borrador y activa en ensayo con permisos de gestión. El servidor fija la versión. Elige el origen y la finalidad. «Copiar enlace» copia la URL. «Preparar publicación» la añade al texto de AR05. Genera una pieza por origen si quieres distinguir canales. En formatos que omiten el texto, añade el enlace manualmente donde la red lo admita.
4. Abre de nuevo la acción o recarga su versión guardada para ver «Visitas por enlace». Las cifras agrupan aperturas por origen y contenido. Reenviar el mismo enlace mantiene sus etiquetas. Recargar vuelve a contar. Cambiar de idioma dentro de la página conserva la misma lectura.
5. Cuando termina el plazo, la ficha directa muestra «Finalizada» y permite consultar las bases. Una cancelación o archivo la retira. Los QR de mesa vuelven a la carta. Una página que ya estaba abierta actualiza las fechas por reloj y comprueba cambios del servidor al recargar.

#### Del enlace al registro de visitas

| Entrada | Archivo | Responsabilidad |
|---|---|---|
| Borrador | [`studio-acciones.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/studio-acciones.mjs) y [`studio-acciones-ficha.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/studio-acciones-ficha.mjs) | Preparar los campos opcionales, el enlace y los recuentos de la consulta privada `ver`. |
| Contrato | [`commerce/acciones.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/commerce/acciones.mjs) y [`commerce/acciones-ficha.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/commerce/acciones-ficha.mjs) | Validar textos, filtrar origen y contenido, leer y construir la URL con los identificadores del restaurante y de la acción. |
| Anuncio | [`commerce/acciones-redes.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/commerce/acciones-redes.mjs) | Incluir el enlace en la pieza y bloquear su difusión si se apaga la ficha. |
| Página | [`accion.html`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/accion.html) y [`accion.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/accion.mjs) | Consultar la página sin credenciales ni referente. Mostrar vigencia, sede, zona, beneficio o premio, bases y contacto. Sin formulario que aparente una inscripción. |
| API | [`server/commerce-http.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/server/commerce-http.mjs), [`server/encendido.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/server/encendido.mjs) y [`server/acciones.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/server/acciones.mjs) | Validar los interruptores del mismo restaurante, leer la versión activada por restaurante y slug, contrastar sede y condiciones del cupón con la carta publicada y devolver solo los campos públicos. |
| Base candidata | [`supabase/candidates/acciones.sql`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/supabase/candidates/acciones.sql) | `acciones_ficha` recupera la versión. `acciones_visita` incrementa atómicamente `accion_visitas` por acción, versión, día local, origen y contenido. Acceso reservado al servicio. |

Ejemplo de enlace ficticio para una publicación de Instagram.

```text
/accion.html?r=11111111-2222-4333-8444-555555555555&a=33333333-4444-4555-8666-777777777777&utm_source=instagram&utm_content=anuncio
```

El navegador envía a `POST /api/quotes` el siguiente cuerpo. Para una prueba real en memoria sustituye el segundo UUID por `resultado.slug` de la activación del ensayo.

```json
{"action":"acciones-ficha","restaurantId":"11111111-2222-4333-8444-555555555555","slug":"33333333-4444-4555-8666-777777777777","origen":{"source":"instagram","content":"anuncio"}}
```

Fuentes admitidas — `instagram`, `facebook`, `whatsapp`, `tiktok`, `google`, `youtube`, `mesa` y `web`. Contenidos — `anuncio`, `aviso`, `recordatorio`, `resultado` y `qr`. Valores ausentes, repetidos o desconocidos pasan a `desconocido`. El servidor vuelve a filtrar ambos campos. La tabla de medición no conserva URL, IP, correo ni identificador de visitante. Las etiquetas pueden editarse o reenviarse. Estos recuentos no miden personas únicas ni ventas. Si falla la escritura de métricas, la lectura de las bases sigue disponible y puede haber infrarregistro.

#### QR dinámico opcional

Con M03 y la ficha activos, en QR de mesa elige una acción como destino de **una mesa**. El destino general del local se conserva. [`studio-qr.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/studio-qr.mjs) solicita las opciones del dueño y guarda `accion:<slug>`. [`supabase/candidates/acciones_qr.sql`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/supabase/candidates/acciones_qr.sql) comprueba en la escritura que la ficha pertenece al restaurante. [`server/qr.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/server/qr.mjs) valida su disponibilidad sin incrementar visitas. [`qr-landing.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/qr-landing.mjs) solo acepta la ruta local exacta para ese restaurante. La página recibe `mesa` y `qr`. La visita se suma al abrir la ficha. Los escaneos M03 se contabilizan aparte. Si se retira la mesa, se cancela la acción, se cierra el plazo o se apaga el módulo, el papel sigue llevando a la carta.

**Referencia aplicada.** El Markdown «PROMOCIONES Y SORTEOS SOCIAL MEDIA», apartados 4 y 5, orientó los campos de elegibilidad, bases, comunicación, reclamación y protección de datos. Estos textos necesitan revisión del organizador antes de su uso real. Las referencias de implementación están en §8. De A03 se conservó una respuesta uniforme para enlaces no disponibles. De A15 se tomaron etiquetas de campaña con una lista limitada. Se revisaron las licencias de Formbricks y Sink, AGPL-3.0 para los archivos estudiados. Implementación propia.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR07 Registrar una entrada verificada sin alta comercial

**Implementada en ensayo.** [PR #431](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/431) sobre AR06, [revisión a3a41d23](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/a3a41d23cd5e5f9d9d0218fee15b104f1a862724). [Ejecución automática](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52609314046). No integrada ni autorizada para producción.

**Recorrido.** Se mantienen públicas las bases. La ficha solo ofrece participar en sorteos y concursos habilitados. La cuenta existente debe volver en la misma pestaña con el estado del enlace coincidente. Se limpia el fragmento de acceso y se usa la sesión de Mi cuenta. Ninguna apertura, identificación ni aceptación por separado crea una entrada. Se exige respuesta de 1 a 500 caracteres después de normalizar y quitar espacios exteriores. Los requisitos libres de las bases requieren revisión humana cuando corresponda. La interfaz se traduce, los textos del restaurante conservan su idioma.

**Datos y seguridad.** La ruta de pedidos comprueba el identificador de sesión y el correo verificado sin abrir un perfil. La ficha obtiene sede y zona de la carta publicada. El servidor filtra origen y contenido. La función SQL bloquea la acción igual que la cancelación, contrasta restaurante, versión de carta, sede, zona, versión de bases y estado antes de escribir. Usa el reloj de la base con inicio incluido y fin excluido. Solo almacena decisiones válidas del formulario, sin correos ni enlaces de autenticación. La restricción única parcial impide dos entradas válidas por cuenta y acción. Una repetición idéntica puede recuperar el recibo después del fin mientras la ficha siga pública. Una cancelación conserva el historial, retira las entradas y oculta la acción. El archivo queda bloqueado mientras haya entradas válidas o en revisión. AR09 y AR10 deberán incorporar cierre y premios.

**REA y SCULPT.** Referencias completas en §8. A03 Formbricks (e196a11b, AGPL-3.0 con partes MIT y comerciales) separa acceso por enlace y verificación. Se aprovecha ese flujo, sin copiar el envío ni sus dependencias. R07 barbaraborges (158ed039, MIT) distingue candidato y registro verificado. La identidad aquí es la cuenta, nunca el alias o la IP. R09 megoRU (7e857a73, GPL-3.0) evita repetir usuarios. Aquí la base arbitra las peticiones simultáneas. Código propio sin reutilizar fuentes, marcas ni recursos de terceros.

**Rutas cambiadas.** [accion.html](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a3a41d23cd5e5f9d9d0218fee15b104f1a862724/accion.html) · [accion.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a3a41d23cd5e5f9d9d0218fee15b104f1a862724/accion.mjs) · [accion-participar.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a3a41d23cd5e5f9d9d0218fee15b104f1a862724/accion-participar.mjs) · [server/acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a3a41d23cd5e5f9d9d0218fee15b104f1a862724/server/acciones.mjs) · [server/commerce-http.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a3a41d23cd5e5f9d9d0218fee15b104f1a862724/server/commerce-http.mjs) · [server/encendido.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a3a41d23cd5e5f9d9d0218fee15b104f1a862724/server/encendido.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a3a41d23cd5e5f9d9d0218fee15b104f1a862724/supabase/candidates/acciones.sql) · [tests/acciones-concurrencia.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a3a41d23cd5e5f9d9d0218fee15b104f1a862724/tests/acciones-concurrencia.mjs) · [tests/acciones-participar.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a3a41d23cd5e5f9d9d0218fee15b104f1a862724/tests/acciones-participar.mjs) · [tests/acciones-participar-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a3a41d23cd5e5f9d9d0218fee15b104f1a862724/tests/acciones-participar-ui.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a3a41d23cd5e5f9d9d0218fee15b104f1a862724/.github/workflows/acciones.yml).

**Ensayo y apagado.** Aplicar solo al proceso aislado las opciones de AR06 más ACCIONES_PARTICIPAR_TEST=1 o, para restringir, MODULES_BY_RESTAURANT con el identificador del restaurante seguido de :acciones-participar y sin la opción global. Retirar ambas formas de habilitación para apagar la inscripción conservando la lectura. La ruta excluye VERCEL_ENV=production. No instalar el SQL candidato en una base compartida.

**Resultados del 29/12/2026.** El primer intento sin sesión reprodujo 422. Después del cambio devuelve 401. Verificados 403, 404, 409, 422, alta 201 y repetición 200. Las pruebas locales se ejecutaron con PGlite y Chromium aislados. El ejecutable de sistema y el temporal predeterminado no estaban disponibles. Se utilizó un navegador local de la zona de trabajo con temporal propio. La prueba intercepta configuración, correo, sesión y transporte. La pérdida de la primera respuesta conserva la clave en la pestaña. A 320, 390 y 1200 px se verificaron teclado, aceptación sin premarcar, justificante, tres altas y cero filas en clientes, consentimientos y movimientos de puntos. En GitHub pasó el [workflow de Acciones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52609314046) con PostgreSQL de dos conexiones y los recorridos de ficha e inscripción en Chromium y WebKit a los tres anchos. Pasaron modelo, C25, calendario, AR02, QR, Studio y bolsa. El PostgreSQL de dos conexiones, WebKit y la aplicación completa se comprobaron en CI porque la copia local era parcial y no tenía esos motores y dependencias. [Artefacto temporal de CI](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52609314046/artifacts/18183055196).

[Formulario a 320 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar07/form-320.png) · [Escritorio](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar07/form-1200.png) · [Justificante en inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar07/receipt-390.png) · [Vídeo del reintento a velocidad reducida](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar07/participacion.webm)

**Revisión visual.** En ebd29d0d WebKit a 320 px estrechaba la etiqueta de aceptación hasta mostrar una letra por línea. En a3a41d23 se limita la casilla a 24 px y Playwright comprueba también la anchura de la casilla y el alto de la etiqueta. [Captura corregida en WebKit](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar07/webkit-320.png). Las capturas y el vídeo de Chromium anteriores corresponden al primer corte. La ejecución general de pedidos anterior quedó cancelada al actualizar la rama.

**Pendientes.** Sin envíos reales, cobros, redes, migraciones compartidas ni fusión. Antes de activar, revisar con Juanma la información de privacidad, requisitos, retención y bases. Probar el retorno del correo en dispositivos físicos y la caducidad de sesión. El justificante en pantalla y la clave de reintento no sobreviven a recargar la página. AR08 incorpora revisión e importación, sin sorteo ni jurado.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR08 Revisar entradas e importar sin perder participantes

**Implementada en ensayo.** [PR #432](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/432) sobre AR07 a3a41d23. [Código 0991e947](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/0991e947accaf519eb7e7576f88c38a4c3ebed18) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52612146139). Sin fusión ni migración compartida.

**Cómo probar.** En Clientes → Publicar en redes → Acciones, abrir un sorteo o concurso activado en la sede y pulsar «Revisar participantes». Solo para responsables con `acciones.manage`. Abrir «Importar CSV autorizado». Usar únicamente archivos ficticios UTF-8 de una fuente por archivo, máximo 5000 filas y 5 MB. Se admiten campos entrecomillados. En este ejemplo indicar la palabra «cena», cero menciones y no admitir respuestas. La acción debe cubrir enero de 2025.

```csv
source,postId,commentId,authorId,occurredAt,text,alias,reply
instagram,p,1,1,2025-01-15T12:00Z,Arroz,Ana,0
instagram,p,2,1,2025-01-15T12:01Z,Cena,Ana,0
instagram,p,3,1,2025-01-15T12:02Z,Cena,Ana,0
instagram,p,4,2,2025-01-15T12:03Z,Cena,Luis,0
```

**Reglas.** Las dos últimas columnas son opcionales. Identificar la red en minúsculas y usar la hora ISO con zona. Usar reply=1 para respuestas. La primera página fija por acción y fuente la palabra, el mínimo de menciones distintas, la admisión de respuestas y los ID excluidos. Contrastar con las bases antes de enviar. Los alias no acreditan identidad. Si falta el ID, dejar el campo vacío. Un comentario elegible sin ID queda pendiente y no se puede aprobar solo por su alias. No se agrupa por IP ni se unen redes o formularios. Para revisar, elegir una decisión, explicar el motivo y guardar. Se conservan el original y todos los cambios. La vista muestra diez entradas por página y las diez últimas decisiones por entrada.

**Contrato.** POST /api/orders, acción `acciones-studio`, operaciones `entradas`, `importar` y `moderar`. El servidor valida sesión, sede derivada de la acción, rol, versión y datos. El SQL bloquea la acción. Lotes privados con fecha, autor, reglas, total, contador y huellas de página. Para reanudar, volver a elegir el mismo fichero y opciones. Cada página lleva como máximo 100 filas y el cuerpo debe ocupar menos de 32 KiB. Mismo comentario por red, publicación e ID no suma y un contenido cambiado da conflicto. Si llega una fila anterior se recalcula por fecha, ID de comentario e ID de publicación. La exclusión motivada del primero promueve al siguiente válido. En formularios se mantiene una entrada por identidad aunque se rechace. El historial registra actor, hora, estado anterior, nuevo y motivo. Una decisión obsoleta devuelve 409. La vista privada `accion_revision` reúne las dos fuentes sin crear cuentas. `acciones_revisadas` falla con lotes incompletos o revisiones pendientes. No cierra ni sortea.

**REA y SCULPT.** R03 746a57cb y R06 c89ce997 aportan separación de fuentes y límites de captura. R10 1eadbbde aporta recorrido completo por páginas. R04 0f49e7be y R11 2d35b5a3 inspiran el filtrado antes de agrupar. A04 7fb54005 aporta revisión humana y A07 11cf340e casos de limpieza. Referencias fijadas en §8. R04 es PolyForm Noncommercial, R06 declara MIT en su README. Sin licencia verificada para las otras cinco en esta revisión. Implementación original sin trasladar código, marcas, medios ni dependencias.

**Pruebas locales.** En PGlite las cuatro filas producen dos válidas, un incumplimiento y una duplicada, también con las páginas en orden inverso. La reimportación conserva cuatro entradas. Se comprobaron conflictos de contenido, exclusiones, inicio incluido y fin excluido, CSV con comillas y saltos, bloqueo por revisión, dos restaurantes, dos sedes, editor, cuentas AR07, cancelación y apagado en producción. Se corrigió una ambigüedad SQL en el historial. El primer ensayo HTTP en producción aislada dio 503 por la puerta general. Se comprobó directamente el 404 del servicio. El primer montaje del panel usaba el controlador equivocado para el estado. Se corrigió para usar quotes. Chromium pasó el recorrido ES/EN con el módulo real y la sesión y el transporte interceptados.

**Evidencias locales.** [320 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar08/entradas-320.png) · [390 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar08/entradas-390.png) · [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar08/entradas-1200.png) · [Historial](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar08/historial.png) · [Vídeo ralentizado](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar08/revision.webm).

**CI verificada.** Pasó [Acciones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52612146139), incluidas las regresiones de AR01–07, la apertura desde Studio completo, dos conexiones PostgreSQL (una observación al competir y 200/409 al moderar), Chromium y WebKit. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52612146139/artifacts/18183925918) descargado y comprobado. [Captura WebKit](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar08/webkit-320.png). Las fechas se muestran según el navegador del revisor. La elegibilidad se calcula por instantes con zona. Consultar el [estado general del commit](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/432/checks) antes de integrar.

**Rutas.** [commerce/acciones-reglas.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/0991e947accaf519eb7e7576f88c38a4c3ebed18/commerce/acciones-reglas.mjs) · [studio-acciones-entradas.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/0991e947accaf519eb7e7576f88c38a4c3ebed18/studio-acciones-entradas.mjs) · [tests/acciones-entradas.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/0991e947accaf519eb7e7576f88c38a4c3ebed18/tests/acciones-entradas.mjs) · [tests/acciones-entradas-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/0991e947accaf519eb7e7576f88c38a4c3ebed18/tests/acciones-entradas-ui.mjs) · [studio-acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/0991e947accaf519eb7e7576f88c38a4c3ebed18/studio-acciones.mjs) · [server/acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/0991e947accaf519eb7e7576f88c38a4c3ebed18/server/acciones.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/0991e947accaf519eb7e7576f88c38a4c3ebed18/supabase/candidates/acciones.sql) · [tests/acciones-e2e.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/0991e947accaf519eb7e7576f88c38a4c3ebed18/tests/acciones-e2e.mjs) · [tests/acciones-concurrencia.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/0991e947accaf519eb7e7576f88c38a4c3ebed18/tests/acciones-concurrencia.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/0991e947accaf519eb7e7576f88c38a4c3ebed18/.github/workflows/acciones.yml).

**Límites y apagado.** Candidato SQL solo en bases desechables. Requiere COMMERCE_ENABLED=1, PUBLICAR_REDES_TEST=1 y ACCIONES_TEST=1 fuera de producción. Quitar ACCIONES_TEST para desactivar AR08. Las páginas ya aceptadas persisten si falla la siguiente. No hay descarte de lotes incompletos desde el panel, corrección de identificadores ni conexión a redes. Juanma debe revisar bases, permiso de importación y conservación de originales antes de usar datos reales. No hay ganadores ni notificaciones.

**Dónde intervenir.** Crear `commerce/acciones-reglas.mjs` con `evaluarEntradas` y `studio-acciones-entradas.mjs`. Añadir `moderar` e `importar` a `server/acciones.mjs`.

**Pasos.** Para formulario, validar al recibir. Para CSV autorizado añadir lote privado con fuente, fecha, total, estado y filas por páginas de menos de 32 KiB. Campos mínimos `source, postId, commentId, authorId, occurredAt, text`. Deduplicar la misma observación por fuente, publicación e ID. Ordenar por fecha e ID. Filtrar plazo, respuestas permitidas, palabra completa, menciones distintas sin automención y exclusiones. Solo después agrupar entradas válidas por identidad. Registrar `fuera_plazo`, `requisito`, `duplicada` o `revision`. Tratar un alias ambiguo como pendiente. No unir identidades entre redes sin vínculo verificado.

**Prueba de aceptación.** Ensayar cuatro filas de dos autores. La primera de Ana falla, la segunda cumple, la tercera vuelve a cumplir y la de Luis cumple. Esperar dos válidas, una por requisito y una duplicada. Reimportar no suma. Un lote incompleto o una revisión pendiente bloquean la resolución. Una red wifi común no justifica exclusión.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR09 Cerrar la lista y sortear una sola vez

**Implementada en ensayo.** [PR #434](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/434) sobre AR08 0991e947. [Código 5e238dbb](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/5e238dbbcfbd4c80ac4d79a3817b33fc2fcb905b) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52616044106). Sin fusión ni migración compartida.

**Cómo probar.** En Clientes → Publicar en redes → Acciones, abrir un sorteo cuyo plazo haya terminado. Solo para responsables con `acciones.manage`. Pulsar «Cerrar lista definitivamente», confirmar, pulsar «Realizar el sorteo» y confirmar. El acta aparece en la misma pantalla. Al volver a abrir la acción, en esa sesión o en otra, sale la misma acta.

**Cierre.** Bajo el bloqueo de la acción se comprueban ámbito, rol, versión, carta, estado, fin exclusivo con el reloj de la base y `acciones_revisadas`. En la misma transacción se guardan los ID válidos por orden, los recuentos, la fecha y el responsable. Después se rechazan inscripciones, importaciones y moderaciones, también si alguien moviera la fecha. La lista se puede seguir consultando.

**Sorteo.** El servidor recibe la lista cerrada de la base y elige con `node:crypto.randomInt` y Fisher–Yates parcial. La base comprueba cantidades, pertenencia y ausencia de repetidos antes de guardar. La segunda solicitud, con la misma clave o con otra, recibe la resolución guardada. El navegador no puede enviar lista ni ganadores. La selección que pierde una carrera se descarta y no se muestra ni se registra.

**Contrato.** POST /api/orders, acción `acciones-studio`, operaciones `cerrar` y `resolver` con `accionId`, `revision` y `clave`, sin `datos`. La operación `ver` añade `acta` para propietario y encargado. Quien solo edita no la recibe. Conflictos 409: `plazo`, `importacion`, `pendientes`, `abierta`, `cerrada`, `metodo`, `estado`, `revision` y `cupo_insuficiente`, este último con `disponibles`, `unidades` y `suplentes`.

**Falta de cupo.** Si no hay participantes para todos los premios y suplentes, no se asigna nada. El intento queda en `accion_operaciones` con responsable y fecha. En el ensayo se resuelve con una cancelación motivada, que conserva el cierre. Una lista vacía sigue el mismo camino.

**Auditoría.** `accion_cierres` y `accion_resoluciones` guardan una fila por acción. Un disparador impide modificarlas. No suben la versión de la acción, porque eso retiraría la ficha pública. El acta incluye la huella SHA-256 de los ID cerrados. El archivo descargado lleva identificadores, sin nombres ni respuestas. Tras el sorteo no se puede cancelar ni archivar.

**REA y SCULPT.** Leídos en su revisión fijada. R02 3d856321 vincula la operación a su dueño, pero acepta el nombre del ganador desde el cliente. Aquí el cuerpo con datos se rechaza. R14 70eab567 aporta el orden fijo, la comprobación de lista vacía o repetida y la huella de la lista. Su semilla pública no se adopta. A05 53d755a5 exige cupo para titulares y suplentes. Usa `shuffle()` y borra los ganadores anteriores al repetir. Aquí el resultado es único e inmutable. A07 11cf340e aporta casos de ganadores distintos de los suplentes. Usa una semilla reproducible y recorta los premios si faltan participantes. Aquí se rechaza. Licencias: MIT en A05 y A07. R02 y R14 no incluyen archivo de licencia. Implementación original, sin código, medios ni dependencias ajenas.

**Pruebas.** Antes de editar pasaron las pruebas de AR01–AR08 en PGlite. Después pasaron en local todas las de Acciones, incluidas Studio completo y bolsa. `acciones-sorteo` cubre cinco participantes, un premio y dos suplentes, tres ID distintos, claves repetidas y diferentes, lista vacía e insuficiente, permisos, sedes, restaurantes, RLS y apagado en producción. También comprueba 20 000 selecciones por puesto. La elección determinista solo existe en esa prueba. En PostgreSQL con dos conexiones se comprobó la espera real del bloqueo: un cierre que compite con una moderación, dos cierres y dos sorteos con claves distintas. En Studio se simuló la pérdida de la respuesta del sorteo y se recuperó el acta sin repetirlo.

**Errores encontrados y corregidos.** La pantalla perdía el acta al cancelar después del cierre. Los pasos y las cifras quedaban descuadrados en móvil. La falta de cupo se avisaba dos veces. Una prueba nueva dependía del orden de los identificadores y se hizo estable. Quedan corregidos en el mismo commit.

**CI verificada.** Pasaron [Acciones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52616044106), facturación y la vista previa de Vercel sobre 5e238dbb. El registro confirma los recorridos de AR09 en Chromium y WebKit a 320, 390 y 1200 px, y las regresiones anteriores. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52616044106/artifacts/18184633846), siete días. No se pudo descargar desde esta sesión porque su red no permite ese servidor. Las capturas de WebKit no se han revisado a la vista.

**Evidencias en Chromium.** [Pendiente](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar09/pendiente-390.png) · [Confirmación](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar09/confirmar-390.png) · [Cierre bloqueado](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar09/bloqueado-390.png) · [Lista cerrada](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar09/cerrada-390.png) · [Acta 320 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar09/acta-320.png) · [390 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar09/acta-390.png) · [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar09/acta-1200.png) · [Inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar09/acta-en-390.png) · [Sin cupo](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar09/sin-cupo-390.png) · [Vídeo ralentizado](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar09/cierre-y-sorteo.webm). Nombres ficticios. Sesión y transporte simulados.

**Rutas.** [server/acciones-sorteo.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5e238dbbcfbd4c80ac4d79a3817b33fc2fcb905b/server/acciones-sorteo.mjs) · [server/acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5e238dbbcfbd4c80ac4d79a3817b33fc2fcb905b/server/acciones.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5e238dbbcfbd4c80ac4d79a3817b33fc2fcb905b/supabase/candidates/acciones.sql) · [studio-acciones-sorteo.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5e238dbbcfbd4c80ac4d79a3817b33fc2fcb905b/studio-acciones-sorteo.mjs) · [studio-acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5e238dbbcfbd4c80ac4d79a3817b33fc2fcb905b/studio-acciones.mjs) · [studio-acciones-entradas.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5e238dbbcfbd4c80ac4d79a3817b33fc2fcb905b/studio-acciones-entradas.mjs) · [tests/acciones-sorteo.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5e238dbbcfbd4c80ac4d79a3817b33fc2fcb905b/tests/acciones-sorteo.mjs) · [tests/acciones-sorteo-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5e238dbbcfbd4c80ac4d79a3817b33fc2fcb905b/tests/acciones-sorteo-ui.mjs) · [tests/support/acciones-sorteo.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5e238dbbcfbd4c80ac4d79a3817b33fc2fcb905b/tests/support/acciones-sorteo.mjs) · [tests/acciones-concurrencia.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5e238dbbcfbd4c80ac4d79a3817b33fc2fcb905b/tests/acciones-concurrencia.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5e238dbbcfbd4c80ac4d79a3817b33fc2fcb905b/.github/workflows/acciones.yml).

**Límites y apagado.** Candidato SQL solo en bases desechables. Requiere COMMERCE_ENABLED=1, PUBLICAR_REDES_TEST=1 y ACCIONES_TEST=1 fuera de producción. Quitar ACCIONES_TEST lo desactiva. La misma persona inscrita por el formulario y por una red cuenta como dos entradas, porque no hay vínculo verificado entre ambas. El acta acredita qué se guardó, no permite a un tercero reproducir el azar. Sin avisos, entrega ni publicación del resultado. En los concursos se puede cerrar la lista, pero el fallo es AR11.

**Pendiente de Juanma.** Revisar con la gestoría las bases, la falta de cupo, la conservación del acta y si hace falta un sorteo verificable por terceros o ante notario. Decidir si se cruzan entradas de formulario y redes.

**Dónde intervenir.** Crear `server/acciones-sorteo.mjs` y RPC privadas `acciones_cerrar` y `acciones_resolver` en el SQL candidato. En C6 mantener desactivada la operación real hasta la revisión prevista.

**Pasos.** Al cerrar, bloquear la acción en la misma transacción que materializa el conjunto válido, ordenado por ID. Si ya hay cierre, devolverlo. Para resolver, recuperar ese conjunto en servidor. Si faltan titulares o reservas previstos, devolver `409 cupo_insuficiente` con recuento y dejar constancia. En el caso de ensayo fijar de antemano la cancelación motivada por falta de cupo. Obtener una permutación parcial sin reemplazo con `node:crypto.randomInt`, intercambiando en cada posición con una elegida uniformemente entre esa posición y el final. Guardar en una transacción con resolución única, comprobando pertenencia, cantidades y ausencia de repetidos. Ante carrera devolver la resolución persistida. No mostrar ni registrar candidatos provisionales.

**Prueba de aceptación.** Con cinco IDs válidos, un premio y dos reservas se guardan tres IDs distintos. Inyectar una elección determinista solo en la prueba. Dos peticiones, incluso con claves distintas, devuelven el mismo acta. Lista vacía, cero premios asignados. Recargar, animar o exportar nunca repite el sorteo.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR10 Entregar el premio o llamar al siguiente suplente

**Implementada en ensayo.** [PR #435](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/435) sobre AR09 5e238dbb. [Código 961793a5](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/961793a53a47c685087298bb6825d1587795ffea) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52618497527). Sin fusión ni migración compartida.

**Cómo probar.** En Clientes → Publicar en redes → Acciones, abrir un sorteo ya realizado. Debajo del acta aparece «Premios y entrega», solo para propietario y encargado. «Preparar código» pide escribir cómo se comprobó la identidad y muestra un mensaje privado para copiar. En la lista de acciones, «Entregar un premio» sirve de mostrador: escribir el código, comprobarlo y confirmar.

**Premios.** Al guardar el resultado se crea una fila por premio en `accion_entregas`. El plazo para reclamar son las horas fijadas en las bases, contadas desde el sorteo. Para un suplente se cuentan desde su ascenso.

**Código.** Doce caracteres elegidos con `node:crypto.randomInt`, sin letras ni cifras que se confundan. La base guarda solo la huella SHA-256 ligada al restaurante. Crear otro anula el anterior. El que pide el ganador con su cuenta dura 15 minutos. El que prepara el responsable dura hasta el final del plazo.

**Entrega.** La RPC bloquea la acción, vuelve a leer la plaza y comprueba sede, rol, plazo y estado antes de marcar `entregada`. Comprobar un código no lo gasta. Repetir la misma confirmación tras perder la respuesta devuelve la entrega guardada. Otra lectura recibe `entregada` con la fecha. No usa puntos ni sellos del Club.

**Permisos.** Nuevo permiso `acciones.deliver` para propietario, encargado y atención. Atención ve solo el mostrador. No recibe acciones, participantes ni acta. Al leer un código válido ve premio, referencia y alias, para comprobar a la persona. Edición y cocina no entregan.

**Suplentes.** Renuncia, plazo vencido o incumplimiento de las bases. Se guardan fecha, persona, causa y motivo, se anula el código y asciende la primera reserva que no haya tenido ya un premio. No se sortea de nuevo y el acta no cambia. Sin reservas, la plaza queda `sin_adjudicar`. `accion_entrega_eventos` conserva cada paso y un disparador impide modificarlo.

**Ganador.** Si participó en la web, la ficha cerrada muestra «Tu resultado» antes de las bases. Entra con la misma cuenta y ve su estado, plazo y sede. El código se pide aparte y no se guarda en el navegador. Quien no ganó, está en espera o perdió el premio ve su propio mensaje.

**Publicación.** El selector ofrece «Resultado» con la acción cerrada y algún premio adjudicado. El texto lleva título, sede y referencias de justificante: los ocho primeros caracteres del identificador que recibió cada participante. No lleva alias, porque hoy no se pide permiso para publicarlo. Si un suplente sustituye a alguien, el editor rechaza el texto anterior. Lo ya publicado en una red hay que corregirlo a mano.

**Contrato.** POST /api/orders. Con `acciones-studio`: `emitir` y `sustituir` llevan `accionId`, `revision`, `clave` y `datos` con `plaza`, `entrada`, `motivo` y, al sustituir, `causa`. `entregar` lleva `clave` y `datos` con `codigo`, `locationId` y `confirmar`. La operación `ver` añade `premios` para propietario y encargado. `acciones-premio` es la consulta del participante. Conflictos 409: `premio`, `premio_vencido`, `premio_vigente`, `codigo_vencido`, `otra_sede`, `entregada` y `premios` al archivar con premios pendientes.

**REA y SCULPT.** Leídos en su revisión fijada. R13 016f21e7 recorre las reservas en orden, comprueba cada una antes de ascenderla y guarda el motivo. Lo hace en bloque, sin bloqueo, y sobrescribe el estado anterior. Aquí se asciende una plaza cada vez, bajo bloqueo y con historial fijo. A06 c10e415e parte de una vista pública prudente y admite solo modos conocidos. Permite publicar correos y teléfonos recortados. Aquí no salen ni recortados. R13 no incluye licencia y A06 es AGPL-3.0: solo se tomaron ideas. Implementación original, sin código, medios ni dependencias ajenas.

**Pruebas.** Pasaron en local todas las de Acciones, `fs08-access`, `sellos` y `encendido-por-local`. `acciones-premios` cubre código antiguo, vencido, usado, de otra sede y de otro restaurante, permisos, renuncia, vencimiento, historial, publicación, RLS y apagado. En PostgreSQL con dos conexiones se comprobó la espera real del bloqueo: dos lecturas del mismo código dan una entrega, y una renuncia que compite con una entrega no duplica el premio. `acciones-premios-ui` recorre responsable, mostrador y ganador a 320, 390 y 1200 px, con respuestas perdidas y en los dos idiomas.

**Errores encontrados y corregidos.** Quien pedía un código sin tener premio recibía uno que no servía. Ahora solo se devuelve el que queda guardado. El resultado del ganador aparecía al final de la página, debajo de las bases. La nota del código quedaba pegada al botón. El aviso de premio ya entregado no usaba la hora del restaurante. Quedan corregidos en el mismo commit.

**CI verificada.** Los veinte controles de GitHub sobre 961793a5 terminaron en verde. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52618497527/artifacts/18184544725), siete días. Las capturas de WebKit no se han revisado a la vista, porque la red de esta sesión no permite descargarlas.

**Evidencias en Chromium.** [Premios 320 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar10/lista-320.png) · [390 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar10/lista-390.png) · [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar10/lista-1200.png) · [Código y mensaje](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar10/codigo-390.png) · [Pasar al suplente](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar10/suplente-390.png) · [Mostrador](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar10/mostrador-390.png) · [Código ya usado, inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar10/usado-en-390.png) · [Estado final, inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar10/final-en-390.png) · [Ganador](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar10/ganador-390.png) · [Su código 320 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar10/ganador-codigo-320.png) · [390 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar10/ganador-codigo-390.png) · [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar10/ganador-codigo-1200.png) · [Sin premio, inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar10/sin-premio-en-390.png) · [Acceso](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar10/acceso-390.png) · [Vídeo ralentizado del panel](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar10/studio.webm). Nombres ficticios. Sesión y transporte simulados. Los códigos de las imágenes son de bases ya destruidas.

**Rutas.** [server/acciones-entrega.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/server/acciones-entrega.mjs) · [server/acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/server/acciones.mjs) · [server/commerce-http.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/server/commerce-http.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/supabase/candidates/acciones.sql) · [studio-acciones-premios.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/studio-acciones-premios.mjs) · [studio-acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/studio-acciones.mjs) · [studio-acciones-sorteo.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/studio-acciones-sorteo.mjs) · [publicar-redes-studio.js](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/publicar-redes-studio.js) · [accion-premio.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/accion-premio.mjs) · [accion-participar.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/accion-participar.mjs) · [accion.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/accion.mjs) · [accion.html](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/accion.html) · [commerce/acciones-redes.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/commerce/acciones-redes.mjs) · [commerce/access.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/commerce/access.mjs) · [tests/acciones-premios.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/tests/acciones-premios.mjs) · [tests/acciones-premios-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/tests/acciones-premios-ui.mjs) · [tests/acciones-redes.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/tests/acciones-redes.mjs) · [tests/acciones-concurrencia.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/tests/acciones-concurrencia.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/961793a53a47c685087298bb6825d1587795ffea/.github/workflows/acciones.yml).

**Límites y apagado.** Candidato SQL solo en bases desechables. Requiere COMMERCE_ENABLED=1, PUBLICAR_REDES_TEST=1 y ACCIONES_TEST=1 fuera de producción. La consulta del ganador necesita además ACCIONES_FICHA_TEST y ACCIONES_PARTICIPAR_TEST. Quitar ACCIONES_TEST lo desactiva. Food Studio no comprueba la identidad de quien llega desde una red: lo hace el responsable y queda su explicación. No envía mensajes. No hay lector de cámara, el código se escribe. Una plaza vencida no pasa sola al suplente: lo confirma el responsable.

**Pendiente de Juanma.** Decidir si se pedirá permiso para publicar el alias. Revisar con la gestoría la prueba de identidad exigible, cuánto tiempo se conserva el historial y las retenciones fiscales de los premios.

**Dónde intervenir.** Crear `studio-acciones-premios.mjs` y `server/acciones-entrega.mjs`. Tomar la verificación por local de [server/sellos.mjs](../server/sellos.mjs#L57-L92), sin consumir puntos del club.

**Pasos.** Emitir al ganador identificado un código temporal de un solo uso para su plaza. Verificar local, identidad, vigencia y permiso del empleado. Bloquear la plaza antes de marcar `entregada`. Ante renuncia o vencimiento registrar fecha, actor y causa, invalidar el código y ascender al primer suplente aún elegible. Si no queda ninguno, registrar `sin_adjudicar`. Preparar una comunicación privada y una versión pública con alias autorizado o solo código de recibo.

**Prueba de aceptación.** Dos lecturas simultáneas permiten una sola entrega. Un código antiguo, vencido o de otra sede falla. Tras la renuncia del primero, asciende la primera reserva sin sortear de nuevo. La publicación no contiene dirección, correo ni teléfono.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR11 Resolver un concurso de texto con jurado

**Implementada en ensayo.** [PR #436](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/436) sobre AR10. [Código 097c3a3d](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52620448658). Sin fusión ni migración compartida.

**Cómo probar.** En Clientes → Publicar en redes → Acciones, crear un concurso. «Jurado y puntuación» pide criterios, pesos y personas. Tras el plazo, cerrar la lista. Cada miembro encuentra «Valorar candidaturas» al abrir Acciones. Con todos los votos aparece «Emitir el fallo».

**Configuración.** De uno a cinco criterios, con pesos enteros que suman 10, y de una a nueve personas con función en la sede. Se comprueba al activar y queda congelado en `accion_versiones`. La lista de personas sale de `staff_list`, que ya existía. En la acción se guarda el identificador, no el correo. La ficha pública muestra pesos y número de personas, no quiénes son.

**Voto.** `accion_votos` guarda notas enteras de 0 a 10, motivo y fecha. La clave primaria impide un segundo voto y un disparador impide modificarlo. Repetir el mismo voto tras perder la respuesta devuelve el guardado. Quien juzga ve la respuesta y una referencia de ocho caracteres. No ve alias, red de origen ni votos ajenos. Una persona de cocina, por ejemplo, puede ser jurado sin recibir otros permisos.

**Fallo.** Suma `peso × nota` en enteros. La media que se enseña divide por diez y por el número de jurados. En un empate gana la mayor suma del primer criterio. Si persiste y afecta a un premio o a una reserva, el servidor responde `empate` y exige orden y motivo. Guarda puntos, pesos y motivo en `accion_resoluciones` con método `jurado`, y crea los premios de AR10 en la misma transacción.

**Bloqueos.** Sin nombramiento vigente, 403. Falta un voto, `votos` con el número que falta. Sin candidaturas suficientes, `cupo_insuficiente`. Si una persona del jurado participó con su cuenta, no se puede cerrar hasta rechazar su entrada. Si alguien deja la sede y no termina, solo queda cancelar con motivo.

**Límite conocido.** No se detecta a un miembro del jurado que participe desde un perfil de una red social, porque ese perfil no está unido a su cuenta.

**Contrato.** POST /api/orders con `acciones-studio`. `candidaturas` consulta la mesa por páginas de 25. `evaluar` lleva `entrada`, `notas` y `motivo`. `fallar` admite `desempate` con `orden` y `motivo`. `ver` añade `votacion` con el avance de cada persona, nunca sus notas.

**REA y SCULPT.** A08 4dd6821f trabaja por rondas con plazo y un mínimo de votos por foto, y pausa la ronda para cambiar el jurado. De ahí sale exigir todos los votos y congelar la configuración. Su licencia es BSD de tres cláusulas. A10 b60fab2e compara candidaturas por parejas y elige la siguiente con azar. Se descarta porque el resultado no se puede explicar a un participante. Sí se adopta comprobar en el servidor qué candidatura se está votando. Es AGPL-3.0. Implementación original, sin código ni dependencias ajenas.

**Pruebas.** Con votos (8,6) y (10,8) el resultado es 8,2. `acciones-jurado` cubre notas inválidas, permisos, restaurante ajeno, voto único, empates, falta de cupo, páginas, baja de un miembro, privacidad pública, RLS y apagado. En PostgreSQL con dos conexiones, dos votos distintos de la misma persona dejan uno, y el fallo espera a un voto en curso y lo cuenta. `acciones-jurado-ui` recorre configuración, mesa, empate y acta a 320, 390 y 1200 px, en los dos idiomas.

**Errores encontrados y corregidos.** La suma correcta de pesos salía con el color de aviso. El panel de votos mostraba el identificador del propietario en lugar de «Tú». Las pruebas de concursos anteriores activaban sin jurado y se han actualizado.

**CI verificada.** Los trece controles de GitHub y la vista previa de Vercel sobre 097c3a3d terminaron en verde. El registro confirma AR11 en Chromium y WebKit. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52620448658/artifacts/18187046304), siete días. Las capturas de WebKit no se han revisado a la vista, porque la red de esta sesión no permite descargarlas.

**Rutas.** [commerce/acciones-jurado.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/commerce/acciones-jurado.mjs) · [server/acciones-jurado.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/server/acciones-jurado.mjs) · [studio-acciones-jurado.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/studio-acciones-jurado.mjs) · [commerce/acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/commerce/acciones.mjs) · [server/acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/server/acciones.mjs) · [studio-acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/studio-acciones.mjs) · [studio-acciones-sorteo.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/studio-acciones-sorteo.mjs) · [acciones-api.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/acciones-api.mjs) · [accion.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/accion.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/supabase/candidates/acciones.sql) · [tests/acciones-jurado.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/tests/acciones-jurado.mjs) · [tests/acciones-jurado-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/tests/acciones-jurado-ui.mjs) · [tests/acciones-concurrencia.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/tests/acciones-concurrencia.mjs) · [tests/support/acciones-studio.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/tests/support/acciones-studio.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/097c3a3d3b4c1a43072c22ea91fe146d46e84eb4/.github/workflows/acciones.yml)

**Evidencias.** Datos ficticios. Configurar a [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar11/configurar-320.png), [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar11/configurar-390.png) y [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar11/configurar-1200.png) · mesa del jurado a [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar11/mesa-320.png), [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar11/mesa-390.png) y [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar11/mesa-1200.png) · [votada en inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar11/votada-en-390.png) · [faltan votos](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar11/esperando-390.png) · [empate](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar11/empate-390.png) · acta a [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar11/acta-320.png), [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar11/acta-390.png) y [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar11/acta-1200.png) · [acta en inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar11/acta-en-390.png) · [bases públicas](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar11/bases-390.png) · [vídeo de Studio](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar11/studio.webm).

**Pendiente para Juanma.** Decidir si las bases deben nombrar al jurado, si puede haber jurado externo sin cuenta de equipo y cuánto tiempo se conservan votos y motivos. Pedir a la gestoría que revise la cláusula de desempate.

**Dónde intervenir.** Crear `commerce/acciones-jurado.mjs`, `studio-acciones-jurado.mjs` y la operación `evaluar` en `server/acciones.mjs`. Compartir `cerrar` con AR09 sin llamar al sorteo.

**Pasos.** Configurar jurado y criterios al activar. Cerrar candidaturas y fijar las admitidas. Cada miembro puntúa una vez por entrada de 0 a 10 en enteros y motiva su voto. Para «Pon nombre al postre» sumar `6 × originalidad + 4 × relación` y dividir entre `10 × número de jurados`. Comparar las sumas antes de redondear. Empate por mayor suma de originalidad y después decisión motivada prevista en bases. Si falta un voto impedir el fallo. Registrar orden y reservas en la resolución común.

**Prueba de aceptación.** Con votos (8,6) y (10,8) el resultado es 8,2. Sin permiso, 403. Empate sin motivo, fallo bloqueado. Tras resolver, ningún voto puede cambiar. Preparar entrega en AR10 sin invocar aleatoriedad.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR12 Ampliar a fotos y voto popular

**Implementada en ensayo.** [PR #437](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/437) sobre AR11. [Código ac89443c](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/ac89443c3daaafd3f258bd859d4638e6934c6087) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52622910562). Sin fusión ni migración compartida.

**Cómo probar.** En Acciones, crear un concurso con ficha pública y elegir «Participar con · Una foto». «Añadir voto popular» pide las horas de votación. Desde el enlace, una cuenta verificada elige foto, título y acepta las bases. En Studio, «Fotos recibidas» muestra cada imagen con su comprobación. Al cerrar la lista se abre la votación en la misma página pública.

**Recorrido de la foto.** El navegador la redibuja con 1.600 px de lado mayor, lo que aplica el giro y quita la ubicación. El servidor entrega un permiso temporal para una sola ruta del cubo privado `accion-obras`. Al inscribirse, lee el archivo, comprueba que es un JPEG de hasta 3 MB y entre 400 y 2.000 px, lo rehace sin EXIF, XMP, ICC ni comentarios y borra la subida original. No descodifica los píxeles: una imagen con cabecera correcta y contenido dañado llega a la revisión y se rechaza allí.

**Revisión.** Publicar exige marcar la comprobación y escribir qué se ha mirado. Si la misma imagen aparece en otra candidatura, se avisa. Mientras quede una foto por revisar no se puede cerrar la lista. La moderación de AR08 no admite fotos, para que nadie valide una sin verla.

**Galería y voto.** Los enlaces de lectura duran cinco minutos. El orden no depende del autor, la fecha ni los votos, y no se enseñan recuentos durante la votación. `accion_apoyos` guarda cuenta y foto. No guarda IP, dispositivo ni huella del navegador, así que dos personas en la misma wifi votan sin problema. Nadie puede votar su propia foto. La tabla no se llama `accion_votos`, como proponía el plan, porque ese nombre es del jurado desde AR11.

**Retirada.** La piden el autor desde su cuenta o el equipo con un motivo. Desaparece de la galería, deja el jurado, pierde sus votos y se borra el archivo. Si el borrado falla, Studio lo señala y permite repetirlo. Un enlace ya abierto puede funcionar hasta cinco minutos si el almacén conserva una copia. El cierre no se reescribe.

**Favorita del público.** Se fija cuando termina el plazo. Un empate exige elegir y explicar. El resultado queda en `accion_popular` y no genera ningún premio.

**Contrato.** POST /api/orders con `acciones-obra` y `paso` igual a `preparar`, `mia`, `retirar` o `votar`. POST /api/quotes con `acciones-galeria`. En Studio, `obras`, `obra` y `popular`. Apagado con `ACCIONES_FOTOS_TEST`. No hay funciones nuevas de Vercel.

**REA y SCULPT.** A08 4dd6821f separa la descalificación de una foto de su puntuación. Se adopta: una foto retirada deja de contar sin tocar el cierre. A09 b9678521 permite un voto por foto o por concurso, y se toma la segunda opción. Se descarta su control, que confía en una huella enviada por el navegador, comprueba y escribe en pasos distintos y compone SQL con texto recibido. Licencias BSD de tres cláusulas y MIT. Implementación original, sin código ni dependencias ajenas.

**Pruebas.** `acciones-fotos` cubre archivos cortados, otros formatos, metadatos, autor, reintentos, límite de intentos, obra pendiente invisible, doble voto, voto propio, retirada antes y después del cierre, borrado fallido, empate, RLS y apagado. En PostgreSQL con dos conexiones, dos pestañas de una cuenta dejan un voto, y retirar una foto borra también el voto que estaba en curso. `acciones-fotos-ui` sube imágenes dibujadas en la propia prueba y recorre todo a 320, 390 y 1200 px.

**Errores encontrados y corregidos.** Cambiar de foto antes de enviar dejaba la primera guardada; ahora se borra al preparar la nueva. El campo decía «No file chosen» con la foto ya elegida. La primera CI falló en WebKit porque la prueba interceptaba la subida y ese motor no entrega el cuerpo. Se sustituyó por un almacén HTTP real de prueba y la segunda pasó.

**CI verificada.** Los 17 controles del commit pasan. Las cuatro comprobaciones de navegador pasan en Chromium y WebKit. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52622910562/artifacts/18187788927), siete días. Las capturas de WebKit no se han revisado a la vista, porque la red de esta sesión no permite descargarlas.

**Rutas.** [commerce/acciones-imagen.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/commerce/acciones-imagen.mjs) · [server/acciones-medios.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/server/acciones-medios.mjs) · [accion-galeria.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/accion-galeria.mjs) · [studio-acciones-galeria.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/studio-acciones-galeria.mjs) · [accion-participar.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/accion-participar.mjs) · [accion.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/accion.mjs) · [accion.html](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/accion.html) · [studio-acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/studio-acciones.mjs) · [studio-acciones-jurado.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/studio-acciones-jurado.mjs) · [commerce/acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/commerce/acciones.mjs) · [server/acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/server/acciones.mjs) · [server/commerce-http.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/server/commerce-http.mjs) · [server/site.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/server/site.mjs) · [server/encendido.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/server/encendido.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/supabase/candidates/acciones.sql) · [tests/acciones-fotos.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/tests/acciones-fotos.mjs) · [tests/acciones-fotos-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/tests/acciones-fotos-ui.mjs) · [tests/acciones-concurrencia.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/tests/acciones-concurrencia.mjs) · [tests/support/acciones-fotos.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/tests/support/acciones-fotos.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ac89443c3daaafd3f258bd859d4638e6934c6087/.github/workflows/acciones.yml)

**Evidencias.** Imágenes dibujadas para la prueba. Enviar a [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar12/enviar-320.png), [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar12/enviar-390.png) y [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar12/enviar-1200.png) · revisar a [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar12/revisar-320.png), [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar12/revisar-390.png) y [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar12/revisar-1200.png) · galería a [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar12/galeria-320.png), [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar12/galeria-390.png) y [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar12/galeria-1200.png) · [confirmar voto](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar12/confirmar-390.png) · [jurado con fotos](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar12/mesa-390.png) · [favorita en inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar12/favorita-en-390.png) · [resultado en Studio](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar12/popular-en-1200.png) · [vídeo de Studio](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar12/studio.webm).

**Pendiente para Juanma.** Redactar con la gestoría la cesión de derechos e imagen y la regla para menores. Fijar cuánto se conservan las fotos y si se borran al cancelar la acción. Hoy cancelar no las borra. Decidir quién limpia las subidas que nunca se envían. Decidir si la favorita del público tendrá premio. No usar fotos reales antes de cerrar estos puntos.

**Dónde intervenir.** Crear `server/acciones-medios.mjs` y `studio-acciones-galeria.mjs`. Ampliar el SQL candidato con `accion_obras` y `accion_votos`. Mantener separada [la biblioteca del restaurante](../restaurant-media.js#L35-L54).

**Pasos.** Ensayar con imágenes propias ficticias. Flujo privado de subida con autorización temporal, validación de tamaño, formato y contenido, eliminación de metadatos y revisión de derechos antes de mostrar. Guardar solo la referencia en la entrada. Permitir retirar obra y revocar su acceso. Primera modalidad pública, un voto por cuenta verificada y acción con índice único. Mantener el premio popular separado del fallo del jurado salvo bases que fijen una ponderación.

**Prueba de aceptación.** Una obra pendiente no es descargable públicamente. Tras retirada desaparece de la galería. Dos personas en la misma wifi pueden votar. Dos envíos de la misma cuenta solo cuentan una vez. No publicar fotos reales hasta revisar derechos y retirada.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR13 Atribuir visitas, participaciones y ventas

**Implementada en ensayo.** [PR #438](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/438) sobre AR12. [Código ae9c2730](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/ae9c2730e0693faabcfd5adf382ca6c53a3990bf) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52624075097). Sin fusión ni migración compartida.

**Cómo probar.** Abrir una acción activa, cerrada o archivada y pulsar «Ver resultados». Solo lo ven propietario y responsable de la sede. La consulta no guarda nada.

**De dónde sale cada cifra.** No se ha creado una tabla de eventos, porque los hechos ya estaban separados. Las visitas vienen de `accion_visitas`. Las recibidas y válidas, de la única inscripción de cada cuenta, que conserva el origen de su enlace. Los premios, de `accion_entregas`. Duplicar esos datos habría abierto la puerta a que no coincidan.

**Origen.** Un enlace sin etiqueta cuenta como «Desconocido» y se ve. Las entradas importadas de redes van aparte, porque no pasaron por un enlace y no tienen visitas con las que compararse. Las que no son válidas se explican por estado y motivo, hasta veinte grupos.

**Sin datos.** Sin ficha pública no se miden visitas y se dice. Si un origen tiene más inscripciones que visitas, falta alguna medición y no se calcula la proporción de ese origen ni la del total. Con cero visitas tampoco.

**Ventas.** Se parte de los canjes del código reservado por la acción, en su sede y entre su inicio y su fin. Si la acción se cancela, el corte es ese momento. Cada pedido suma una vez. La venta neta es lo cobrado menos lo devuelto, en céntimos y por moneda. Los pedidos pendientes y fallidos se cuentan sin sumar dinero. Los canjes del mismo código fuera de esas fechas se muestran aparte.

**Lo que no sabe.** Con un código común no se puede decir de qué red vino una venta, y el panel lo indica. Tampoco entran ventas cobradas en el local.

**Contrato.** POST /api/orders con `acciones-studio` y `op` igual a `informe`. La función `acciones_informe` es de solo lectura y está reservada al servicio. No devuelve personas, alias, respuestas ni pedidos.

**REA y SCULPT.** A15 20e35de9 mantiene una lista cerrada de cinco etiquetas UTM y devuelve texto vacío si falta una. AR06 ya limita el origen a una lista propia. A16 71b7be54 guarda ingresos con su moneda y ofrece primer o último clic. Se adopta separar monedas. Se descarta su filtro, que quita del informe los orígenes vacíos, porque esconde cuánto no se sabe. Umami es MIT. El archivo LICENSE de Sink es AGPL-3.0. Implementación original, sin código ni dependencias ajenas.

**Pruebas.** El ejemplo de §7 sale exacto: 25, 40, 50 y 31,9 válidas por cada 100 visitas, con las 22 restantes por motivo. Una confirmación impagada da un canje y ninguna venta. Un cobro de 3.200 con devolución de 500 deja 2.700. Los pedidos de la prueba pasan por las funciones reales de presupuesto, canje, cobro y devolución. Se cubren varios pedidos de un presupuesto, devolución total, dos monedas, otra sede, otro código, otro restaurante, cancelación y permisos. `acciones-informe-ui` recorre los tres casos a 320, 390 y 1200 px, con respuesta perdida y cambio de idioma.

**Errores encontrados y corregidos.** El informe compartía el nombre de una clase de estilo con el acta del sorteo y las tarjetas cambiaban según lo que hubiera en pantalla. Ahora tiene la suya. La primera CI falló en WebKit porque la prueba leía las cifras con `innerText`, que separa el texto de otra forma en ese motor. Ahora lee los nodos de texto y pasa en ambos.

**CI verificada.** Los controles del commit pasan. Las dos comprobaciones de navegador pasan en Chromium y WebKit. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52624075097/artifacts/18189236605), siete días. Las capturas de WebKit no se han revisado a la vista, porque la red de esta sesión no permite descargarlas.

**Rutas.** [server/acciones-informe.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ae9c2730e0693faabcfd5adf382ca6c53a3990bf/server/acciones-informe.mjs) · [studio-acciones-informe.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ae9c2730e0693faabcfd5adf382ca6c53a3990bf/studio-acciones-informe.mjs) · [server/acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ae9c2730e0693faabcfd5adf382ca6c53a3990bf/server/acciones.mjs) · [studio-acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ae9c2730e0693faabcfd5adf382ca6c53a3990bf/studio-acciones.mjs) · [acciones-api.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ae9c2730e0693faabcfd5adf382ca6c53a3990bf/acciones-api.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ae9c2730e0693faabcfd5adf382ca6c53a3990bf/supabase/candidates/acciones.sql) · [tests/acciones-informe.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ae9c2730e0693faabcfd5adf382ca6c53a3990bf/tests/acciones-informe.mjs) · [tests/acciones-informe-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ae9c2730e0693faabcfd5adf382ca6c53a3990bf/tests/acciones-informe-ui.mjs) · [tests/support/acciones-informe.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ae9c2730e0693faabcfd5adf382ca6c53a3990bf/tests/support/acciones-informe.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/ae9c2730e0693faabcfd5adf382ca6c53a3990bf/.github/workflows/acciones.yml)

**Evidencias.** Datos ficticios. Ejemplo del maestro a [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar13/sorteo-320.png), [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar13/sorteo-390.png) y [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar13/sorteo-1200.png) · [en inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar13/sorteo-en-390.png) · cupón a [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar13/cupon-320.png), [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar13/cupon-390.png) y [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar13/cupon-1200.png) · [sin datos](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar13/sin-datos-390.png) · [vídeo de Studio](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar13/studio.webm).

**Pendiente para Juanma.** Decidir si quiere un código distinto por red. Es la única forma de saber de dónde viene cada venta. Decidir si las ventas del local deben entrar en el informe.

**Dónde intervenir.** Crear `server/acciones-informe.mjs` y la vista de resultados en `studio-acciones.mjs`. Leer [coupon_redemptions](../supabase/migrations/20261216170000_quotes_fs10.sql#L28-L39) y [orders](../supabase/migrations/20261216160000_orders_fs11.sql#L21-L35).

**Pasos.** Registrar `visita`, `recibida`, `valida` y `entregada` como hechos distintos. Incorporar el origen normalizado de AR06 al primer registro válido. Para ventas unir por restaurante y `quote_id`, agregar operaciones por pedido sin multiplicar canjes y separar pagos pendientes, capturados, devoluciones parciales y totales. Venta neta en céntimos igual a lo capturado menos lo devuelto. Si solo se dispone de código común, informar ventas por acción y dejar la red desconocida.

**Prueba de aceptación.** Reproducir el ejemplo de §7. Una confirmación impagada da un canje y cero ventas. Cobro de 3.200 y devolución de 500 dejan 2.700 netos. Si faltan eventos, indicar «Sin datos». Con cero visitas no calcular porcentaje.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR14 Acreditar referidos y entradas adicionales

**Implementada en ensayo.** [PR #440](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/440) sobre AR13. [Código a69d5d04](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/a69d5d044229120f3ea50e350d41e0da19f207d4) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52625257652). Sin fusión ni migración compartida.

**Cómo probar.** En Studio, activar «Invitaciones» en un sorteo con ficha pública y elegir el máximo. En la página pública, participar, crear el enlace y abrirlo con otra cuenta. Hace falta `ACCIONES_REFERIDOS_TEST` además de las llaves anteriores.

**Atribución.** El código es opaco y propio de cada acción y persona. Abrir el enlace no atribuye nada: la persona invitada debe aceptar. Vale el primer código aceptado. Se rechazan el código propio, la invitación recíproca y a quien ya había comprado.

**Qué compra cuenta.** El primer pedido creado después de aceptar, antes del fin, en la misma sede, cobrado y con importe neto positivo. Debe estar vinculado a la misma cuenta. Una entrada adicional para cada parte, una sola vez por pedido y persona.

**Devoluciones.** Una devolución total antes del cierre retira la entrada una vez. Una compra nueva posterior vuelve a contar. Después del cierre se registra una incidencia y la lista no cambia.

**Límites conocidos.** Si una recompensa llegó cuando el tope estaba completo, no se recupera aunque otra se retire después. Un pedido que se vincula a la cuenta más tarde no deshace lo ya concedido.

**Datos.** `accion_invitaciones`, `accion_referidos` y `accion_meritos`, que solo admite añadir filas. El recuento se actualiza al consultar, al abrir los resultados y antes de cerrar. No se ha tocado el código de pagos ni el saldo de sellos del Club. El informe enseña cantidades, no nombres.

**Contrato.** POST /api/orders con `acciones-referido` y `paso` igual a `mia`, `codigo` o `aceptar`. Los pesos nunca llegan del navegador.

**REA y SCULPT.** A02 3ea17bf7 usa una clave única por proyecto, ajuste y recompensa, y registra la reversión aparte. Se adoptan ambas ideas. No se adopta su ajuste proporcional. Su licencia es AGPL-3.0. R15 5187d964 suma puntos por acciones completadas e ignora las repetidas. No tiene archivo LICENSE. Se descarta dar puntos por pulsar un botón. Implementación original, sin código ni dependencias ajenas.

**Pruebas.** Tres avisos del mismo cobro dan una recompensa por parte. Se cubren compra previa, otra sede, tope de tres, reversión, recompra, cierre, cancelación, otro restaurante y permisos. Dos conexiones reales a PostgreSQL dejan una atribución y un mérito. `acciones-referidos-ui` recorre invitar, aceptar y contar a 320, 390 y 1200 px, con respuestas perdidas, español e inglés.

**Errores encontrados y corregidos.** Quien entraba desde un enlace de invitación recibía un error 503 al participar, porque la base no admitía la etiqueta nueva `invitacion`. Se reprodujo con una prueba y se corrigió en las dos comprobaciones SQL. El bloque de la invitación estaba al final de la página. Ahora va antes que las bases cuando hay invitación.

**CI verificada.** Los 16 controles del commit pasan. Las dos comprobaciones de navegador pasan en Chromium y WebKit. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52625257652/artifacts/18188517437), siete días. Las capturas de WebKit no se han revisado a la vista, porque la red de esta sesión no permite descargarlas.

**Rutas.** [commerce/acciones-referidos.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/commerce/acciones-referidos.mjs) · [server/acciones-referidos.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/server/acciones-referidos.mjs) · [accion-referido.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/accion-referido.mjs) · [studio-acciones-referidos.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/studio-acciones-referidos.mjs) · [commerce/acciones-ficha.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/commerce/acciones-ficha.mjs) · [server/commerce-http.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/server/commerce-http.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/supabase/candidates/acciones.sql) · [tests/acciones-referidos.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/tests/acciones-referidos.mjs) · [tests/acciones-referidos-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/tests/acciones-referidos-ui.mjs) · [tests/acciones-concurrencia.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/tests/acciones-concurrencia.mjs) · [tests/support/acciones-referidos.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/tests/support/acciones-referidos.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/.github/workflows/acciones.yml)

**Evidencias.** Datos ficticios. Invitar a [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-invitar-320.png), [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-invitar-390.png) y [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-invitar-1200.png) · aceptar a [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-aceptar-320.png), [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-aceptar-390.png) y [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-aceptar-1200.png) · [en inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-en-390.png) · [ajuste en Studio](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-ajuste-390.png) · [recuento](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-recuento-390.png) · [vídeo de Studio](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/studio.webm).

**Pendiente para Juanma.** Aprobar con gestoría el texto de bases y privacidad de las invitaciones. Decidir qué hacer con las incidencias posteriores al cierre. Decidir si solo cuentan las compras por la web.

**Dónde intervenir.** Crear `commerce/acciones-referidos.mjs`, `server/acciones-referidos.mjs` y `accion_referidos` en el SQL candidato. Vincular con la compra verificada de [server/orders.mjs](../server/orders.mjs).

**Pasos.** Emitir un código opaco por acción y participante. Atribuir al primer código válido antes de la compra. Rechazar autorreferidos. Registrar la recompensa de ambas partes en una operación única por pedido y beneficiario. Para el ensayo, una entrada adicional por primera compra neta positiva del invitado, máximo tres por invitador. Ante devolución total antes del cierre revertir una sola vez. Después del cierre registrar la incidencia sin recalcular el fallo. Los pesos nunca vienen del navegador.

**Prueba de aceptación.** Tres avisos del mismo cobro generan una recompensa por parte. Abrir la URL no da puntos. Una devolución total neutraliza el beneficio pendiente. No mezclar este saldo con sellos ni activar pesos en el sorteo simple.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR15 Cuestionarios, sorteos ponderados y premio inmediato

**Implementada en ensayo.** [PR #442](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/442) sobre AR14. [Código 1856c1c2](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/1856c1c29f2846ff734efe44b14c3773063f60d4) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52630736592). Sin fusión ni migración compartida.

**Cómo probar.** En Studio, crear un sorteo con ficha pública y elegir el modo en «Juego». Hace falta `ACCIONES_JUEGO_TEST` además de las llaves de ficha y participación.

**Cuestionario.** Hasta cinco preguntas, de dos a cuatro opciones, y un mínimo de aciertos. Se corrige en el servidor y la página pública nunca recibe la respuesta correcta. Un intento por cuenta. Ni la revisión manual ni un CSV pueden saltárselo.

**Sorteo ponderado.** Una oportunidad por participar y otra por cada entrada adicional acreditada (AR14). Los pesos quedan fijos en `accion_cierres` al cerrar y forman parte de la huella de la lista. Algoritmo: `acumulado-sin-reemplazo/randomInt/v1`.

**Ruleta y rasca.** Hasta 10 000 jugadas y seis premios. Cada inscripción reserva una jugada. Se extrae sin reemplazo bajo bloqueo, con 128 bits de `node:crypto`; el sesgo es menor de 2⁻¹¹⁴. El premio pasa a la entrega de AR10. No hay cierre ni sorteo posterior. Una acción con premios concedidos no se puede cancelar.

**Lo que se dice al público.** Las jugadas y premios que queden al terminar no se usan ni se entregan, y la página lo avisa antes de participar. Los sectores de la ruleta son iguales y un texto aclara que el dibujo no indica probabilidades.

**Datos.** `accion_existencias` y `accion_jugadas`, que solo admite añadir filas.

**REA y SCULPT.** R12 `schuman94/sorteos` 01ee74f6, GPL-3.0. R15 `gleam-campaign-platform` 5187d964, sin archivo LICENSE. Se estudian el peso por entrada y la validación por paso. Implementación original, sin código ni dependencias ajenas.

**Pruebas.** Doscientas pulsaciones en veinte conexiones reales de PostgreSQL dejan cien jugadas y una sola concesión. La interfaz cubre respuesta perdida, puntero, teclado, inglés y movimiento reducido a 320, 390 y 1200 px.

**Errores encontrados y corregidos.** Quien ganaba no podía entrar si la acción ya había cerrado. Quien no jugaba quedaba «pendiente» para siempre. Los nombres largos de la ruleta se cortaban. En el WebKit de la nube, a 320 px, el título de las preguntas desbordaba cinco píxeles; no se reprodujo en local, se sustituyó `fieldset` por un grupo equivalente y la nube pasó. Una prueba heredada del TPV fallaba cada noche entre las 23:45 y las 23:59.

**CI verificada.** Los 16 controles del commit pasan. La interfaz pasa en Chromium y WebKit. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52630736592/artifacts/18189913878), siete días. Las capturas de WebKit no se han revisado a la vista, porque la red de esta sesión no permite descargarlas.

**Rutas.** [commerce/acciones-juego.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/commerce/acciones-juego.mjs) · [server/acciones-juego.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/server/acciones-juego.mjs) · [accion-juego.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/accion-juego.mjs) · [studio-acciones-juego.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/studio-acciones-juego.mjs) · [server/acciones-sorteo.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/server/acciones-sorteo.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/supabase/candidates/acciones.sql) · [tests/acciones-juego.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/tests/acciones-juego.mjs) · [tests/acciones-juego-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/tests/acciones-juego-ui.mjs) · [tests/acciones-concurrencia.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/tests/acciones-concurrencia.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/1856c1c29f2846ff734efe44b14c3773063f60d4/.github/workflows/acciones.yml)

**Evidencias.** Datos ficticios. Cuestionario [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-cuestionario-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-cuestionario-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-cuestionario-1200.png) · en Studio [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-cuestionario-studio-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-cuestionario-studio-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-cuestionario-studio-1200.png) · ruleta [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-ruleta-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-ruleta-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-ruleta-1200.png) · premio [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-ruleta-premio-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-ruleta-premio-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-ruleta-premio-1200.png) · ruleta en Studio [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-ruleta-studio-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-ruleta-studio-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-ruleta-studio-1200.png) · rasca en inglés [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-rasca-en-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-rasca-en-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/juego-rasca-en-1200.png) · [vídeo](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar15/studio.webm).

**Pendiente para Juanma.** Revisión legal del azar inmediato. Decidir qué hacer con premios que no salgan. La ruleta y el rasca siguen apagados hasta la respuesta de la gestoría.

**Dónde intervenir.** Crear `commerce/acciones-juego.mjs`, `server/acciones-juego.mjs` y `accion_jugadas` con inventario por premio. Reutilizar el contrato de entrega. No convertir [juego-tabla.mjs](../juego-tabla.mjs#L1-L2) en un sorteo implícito.

**Pasos.** Separar tres modos. En cuestionario, evaluar respuestas en servidor y conservar versión. Para pesos, sumar solo méritos acreditados, elegir un entero uniforme dentro del total, recorrer pesos acumulados y retirar a la persona ganadora. Para ruleta o rasca, validar un intento por identidad y acción, bloquear existencias, resolver el premio o ausencia de premio y guardar la jugada en la misma transacción. Mostrar la animación después. Publicar las reglas de agotamiento antes de abrir.

**Prueba de aceptación.** Con una unidad y cien solicitudes simultáneas, como máximo una concesión y nunca saldo negativo. Repetir la misma jugada devuelve su resultado. Con movimiento reducido se ve el resultado sin giro. Mantener C6 real apagada.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR16 Importar comentarios mediante canales autorizados

**Implementada en ensayo.** [PR #443](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/443) sobre AR15. [Código 5b56576c](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/5b56576cf691a64345bf32013fff44ca4afaf7e6) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52630733704). Sin fusión ni migración compartida.

**Cómo probar.** Con `ACCIONES_FUENTES_TEST`, abrir los participantes de un sorteo y elegir la publicación de ensayo.

**Cómo lee.** Una página por petición. El cursor se guarda en la misma transacción que las filas y nunca sale al navegador. Si la red falla o pide esperar, se continúa desde la página pendiente. Límite de 5000 comentarios.

**Qué bloquea.** No se puede cerrar la lista hasta que la última lectura completa llegue al final del plazo. Vale la primera lectura de cada comentario; las ediciones se cuentan aparte.

**Límites de cada red.** Una regla de menciones o respuestas solo se admite si la fuente acredita que ofrece ese dato. Si no hay cuenta autorizada se ofrece la inscripción propia o el CSV. La fuente se llama `ficticia` para no mezclarse nunca con datos reales.

**Datos.** `accion_lotes` añade cuenta, publicación, cursor, corte y motivo del fallo.

**REA y SCULPT.** R03 746a57cb: sus comentarios de demostración comparten formato con los reales, por eso aquí la fuente va aislada; licencia no comprobada. R06 c89ce997: lectura anónima de unos 300 comentarios con un identificador privado, descartada; su README indica MIT. R10 1eadbbde: guarda el avance en memoria y lo pierde, por eso aquí se persiste; licencia no comprobada. A11 `postiz` 98ecd968, AGPL-3.0: separa permisos. Sin código ajeno.

**Pruebas.** Repetidos, caída, reanudación, esperas, dos pestañas a la vez, permisos, otra sede y otro restaurante. La prueba falla si algo intenta usar la red.

**No comprobado.** El adaptador real de Instagram no está escrito. Necesita una app de Meta aprobada.

**CI verificada.** Todos los controles del commit pasan. La interfaz pasa en Chromium y WebKit. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52630733704/artifacts/18189878972), siete días. Las capturas de WebKit no se han revisado a la vista, porque la red de esta sesión no permite descargarlas.

**Rutas.** [server/acciones-fuentes.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5b56576cf691a64345bf32013fff44ca4afaf7e6/server/acciones-fuentes.mjs) · [server/acciones-fuente-ficticia.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5b56576cf691a64345bf32013fff44ca4afaf7e6/server/acciones-fuente-ficticia.mjs) · [studio-acciones-fuentes.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5b56576cf691a64345bf32013fff44ca4afaf7e6/studio-acciones-fuentes.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5b56576cf691a64345bf32013fff44ca4afaf7e6/supabase/candidates/acciones.sql) · [tests/acciones-fuentes.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5b56576cf691a64345bf32013fff44ca4afaf7e6/tests/acciones-fuentes.mjs) · [tests/acciones-fuentes-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5b56576cf691a64345bf32013fff44ca4afaf7e6/tests/acciones-fuentes-ui.mjs) · [tests/support/acciones-fuentes.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5b56576cf691a64345bf32013fff44ca4afaf7e6/tests/support/acciones-fuentes.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5b56576cf691a64345bf32013fff44ca4afaf7e6/.github/workflows/acciones.yml)

**Evidencias.** Datos ficticios. Inicio [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar16/fuentes-inicio-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar16/fuentes-inicio-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar16/fuentes-inicio-1200.png) · a medias [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar16/fuentes-a-medias-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar16/fuentes-a-medias-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar16/fuentes-a-medias-1200.png) · completa [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar16/fuentes-completa-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar16/fuentes-completa-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar16/fuentes-completa-1200.png) · sin cuenta [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar16/fuentes-sin-cuenta-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar16/fuentes-sin-cuenta-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar16/fuentes-sin-cuenta-1200.png) · [espera en inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar16/fuentes-espera-en-390.png) · [vídeo](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar16/studio.webm).

**Pendiente para Juanma.** Crear la app de Meta y pedir sus permisos. Decidir qué hacer si la cuenta retira el permiso a mitad de una lectura.

**Dónde intervenir.** Crear `server/acciones-fuentes.mjs` y adaptadores separados por proveedor. Primero `fuenteFicticia`, después la conexión aprobada. Guardar `accion_lotes` con origen, publicación, cursor, corte, recuento y errores.

**Pasos.** Definir `leerPagina({cuenta, publicacion, cursor, corte})` que devuelve `{filas, siguiente, completa, errores}`. Validar cuenta y titularidad del local. Usar permisos específicos y mantener credenciales en servidor. En límite temporal respetar la espera del proveedor. En fallo persistir cursor, marcar parcial y permitir continuar. Distinguir respuestas de comentarios principales. Si no se puede acreditar una condición, impedir que sea requisito automático.

**Prueba de aceptación.** Dos páginas con un comentario repetido conservan una sola observación. Caída en la segunda impide cerrar. Reanudar conserva el recuento. Sin autorización usar inscripción propia prevista en las bases, sin inventar datos ni cambiar las reglas de una acción activa.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR17 Responder a «CENA» en Instagram

**Implementada en ensayo.** [PR #444](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/444) sobre AR16. [Código 018843e6](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/018843e666fd7aacd856d6f6bf09466359209af4) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52630734547). Sin fusión ni migración compartida.

**Cómo probar.** Con `ACCIONES_MENSAJES_TEST`, abrir una acción con ficha pública, elegir cuenta y palabra, y escribir un comentario inventado.

**Reglas.** Cuenta la palabra completa, no un trozo. Una respuesta por comentario aunque coincidan dos acciones. Se ignoran los comentarios de la propia cuenta y los que llegan fuera de la ventana que permite la red.

**Envíos dudosos.** El mensaje se marca «Sin confirmar» antes de llamar a la red. Para repetirlo, primero se pregunta si salió. Solo un rechazo explícito figura como «No enviado».

**Seguridad.** `firmaValida` comprueba la firma del evento sobre los bytes originales. No existe todavía una dirección pública que reciba eventos: la prueba los entrega al adaptador.

**Datos.** `accion_respuestas` y `accion_mensajes`, con una fila única por red, cuenta, comentario y finalidad.

**REA y SCULPT.** A17 7db1374e ofrece respuesta única y palabra completa, pero comprueba y luego envía. Aquí la clave única está en la base, así que dos eventos simultáneos no se cuelan. Licencia no comprobada. A11 separa el permiso de comentarios del de mensajes. Sin código ajeno.

**Pruebas.** Diez eventos iguales a la vez dan una salida. Se cubren dos reglas, permiso retirado, envío incierto, rechazo, firma alterada y otro restaurante.

**Errores encontrados y corregidos.** La casilla de activación quedaba separada de su texto.

**CI verificada.** Los 17 controles del commit pasan. La interfaz pasa en Chromium y WebKit. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52630734547/artifacts/18190941817), siete días. Las capturas de WebKit no se han revisado a la vista, porque la red de esta sesión no permite descargarlas.

**Rutas.** [server/acciones-instagram.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/018843e666fd7aacd856d6f6bf09466359209af4/server/acciones-instagram.mjs) · [studio-acciones-mensajes.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/018843e666fd7aacd856d6f6bf09466359209af4/studio-acciones-mensajes.mjs) · [commerce/acciones-reglas.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/018843e666fd7aacd856d6f6bf09466359209af4/commerce/acciones-reglas.mjs) · [server/acciones-fuentes.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/018843e666fd7aacd856d6f6bf09466359209af4/server/acciones-fuentes.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/018843e666fd7aacd856d6f6bf09466359209af4/supabase/candidates/acciones.sql) · [tests/acciones-mensajes.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/018843e666fd7aacd856d6f6bf09466359209af4/tests/acciones-mensajes.mjs) · [tests/acciones-mensajes-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/018843e666fd7aacd856d6f6bf09466359209af4/tests/acciones-mensajes-ui.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/018843e666fd7aacd856d6f6bf09466359209af4/.github/workflows/acciones.yml)

**Evidencias.** Datos ficticios. Bandeja [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar17/mensajes-bandeja-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar17/mensajes-bandeja-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar17/mensajes-bandeja-1200.png) · [estados](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar17/mensajes-estados-390.png) · [en inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar17/mensajes-en-390.png) · [vídeo](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar17/studio.webm).

**Pendiente para Juanma.** Verificar en la documentación oficial el permiso de mensajes y su ventana de tiempo. Autorizar una dirección pública para eventos. Aprobar el texto del mensaje, su privacidad y cuánto se conserva la bandeja.

**Dónde intervenir.** Crear `server/acciones-instagram.mjs` y una bandeja privada `accion_mensajes` por cuenta, comentario y finalidad. En ensayo entregar los eventos simulados al adaptador directamente.

**Pasos.** Validar el origen del evento, localizar la cuenta y la publicación asociadas y comparar la palabra completa sin distinguir mayúsculas. Una sola respuesta por comentario, incluso si coinciden dos reglas. Dentro de la ventana permitida, ofrecer el enlace propio. Registrar `pendiente`, `enviado`, `incierto` o `fallido`. Si el proveedor no confirma, consultar el estado antes de reenviar. Separar permiso de mensajería y permiso para leer comentarios.

**Prueba de aceptación.** Repetir dos veces el mismo evento produce una salida simulada. «Escenario» no activa «CENA». Un comentario nunca crea una entrada por sí solo. Fuera de plazo o sin permiso, cero envíos.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR18 Programar publicaciones por cuenta, C26 D

**Implementada en ensayo.** [PR #445](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/445) sobre AR17. [Código e8ac8a77](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/e8ac8a77dde51f559db6a347a1557974d12f6cb9) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52632918734). Sin fusión ni migración compartida.

**Cómo probar.** Con `ACCIONES_PUBLICAR_TEST`, abrir una acción activa con una foto guardada en «Publicar en redes», elegir cuentas y hora, y pulsar el botón que hace de reloj.

**Cola.** Una fila por versión, red, cuenta e instante. Repetir no duplica. Un destino que falla no detiene ni repite los demás. Máximo de cuarenta por acción.

**Qué cuenta como publicado.** Solo una respuesta de la red con su identificador. Una subida como borrador se muestra como borrador. Un envío sin respuesta se consulta antes de repetirlo.

**Cuándo se detiene.** Si la acción cambia o termina, si caduca el permiso de la cuenta, si la copia no coincide con la autorizada o si pasan más de seis horas. Una hora que no existe por el cambio de verano se rechaza.

**Material.** El servidor guarda una copia de la foto sin metadatos, en un depósito privado, y la borra cuando ningún destino la necesita. El vídeo sigue siendo manual.

**Datos.** `accion_publicaciones`. La marca manual del calendario no se toca.

**REA y SCULPT.** A12 `mixpost` f045f78e, AGPL-3.0: un trabajo por cuenta y no republicar lo ya publicado; se descarta que borre los resultados al repetir. A18 5695f8f7: pide a la vez permiso de subida y de publicación, aquí van separados; tipo de licencia no comprobado. A11 98ecd968, AGPL-3.0. Sin código ajeno.

**Pruebas.** Diez consumidores a la vez dan una salida. Se cubren éxito parcial, límite de la red, permiso caducado, copia alterada y cambio de versión, con el motor real de «Publicar en redes».

**Errores encontrados y corregidos.** Reprogramar una foto cuya copia ya se había borrado daba error; ahora se vuelve a subir. La prueba pedía un permiso que el Chromium de la nube no conoce. Una prueba de AR10 fallaba cada día entre las 0:00 y las 9:59 porque esperaba un cero delante de la hora; corregida desde esta rama, no en AR10–AR17.

**CI verificada.** Los 7 controles del commit pasan. La interfaz pasa en Chromium y WebKit. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52632918734/artifacts/18192298661), siete días. Las capturas de WebKit no se han revisado a la vista, porque la red de esta sesión no permite descargarlas.

**Rutas.** [server/acciones-publicacion.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/e8ac8a77dde51f559db6a347a1557974d12f6cb9/server/acciones-publicacion.mjs) · [studio-acciones-publicaciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/e8ac8a77dde51f559db6a347a1557974d12f6cb9/studio-acciones-publicaciones.mjs) · [publicar-redes-studio.js](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/e8ac8a77dde51f559db6a347a1557974d12f6cb9/publicar-redes-studio.js) · [server/acciones-fuentes.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/e8ac8a77dde51f559db6a347a1557974d12f6cb9/server/acciones-fuentes.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/e8ac8a77dde51f559db6a347a1557974d12f6cb9/supabase/candidates/acciones.sql) · [tests/acciones-publicaciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/e8ac8a77dde51f559db6a347a1557974d12f6cb9/tests/acciones-publicaciones.mjs) · [tests/acciones-publicaciones-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/e8ac8a77dde51f559db6a347a1557974d12f6cb9/tests/acciones-publicaciones-ui.mjs) · [tests/tpv-envio-pg.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/e8ac8a77dde51f559db6a347a1557974d12f6cb9/tests/tpv-envio-pg.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/e8ac8a77dde51f559db6a347a1557974d12f6cb9/.github/workflows/acciones.yml)

**Evidencias.** Datos ficticios. Preparar [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar18/anuncios-preparar-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar18/anuncios-preparar-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar18/anuncios-preparar-1200.png) · cola [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar18/anuncios-cola-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar18/anuncios-cola-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar18/anuncios-cola-1200.png) · [en inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar18/anuncios-en-390.png) · [vídeo](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar18/studio.webm).

**Pendiente para Juanma.** Elegir redes, cuentas y permisos. Autorizar el servicio que dispare la cola. Decidir cuánto se conservan las copias y qué hacer con el vídeo.

**Dónde intervenir.** Crear `server/acciones-publicacion.mjs` y una cola `accion_publicaciones` por versión, destino, cuenta e instante. Reutilizar [haz](../publicar-redes.js#L138-L149) para generar el material.

**Pasos.** La cola necesita una copia autorizada del archivo accesible al servidor. IndexedDB del dueño no está disponible con el navegador cerrado. Empezar con material de prueba y un consumidor simulado. Separar subir borrador de publicar. Guardar ID externo y estados por destino. Solo marcar confirmada con evidencia del proveedor. Si caduca el acceso o la acción ya cerró, detener el anuncio y ofrecer revisión. Mantener `hecha[red]` como marca manual independiente.

**Prueba de aceptación.** Simular dos destinos. Uno confirma y otro falla. Reintentar el fallido no duplica el primero. Sin copia de servidor o sin autorización, mantener el flujo manual. No programar tareas reales ni publicar en cuentas de clientes.

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR19 Atender consultas y notificar premios

**Implementada en ensayo.** [PR #446](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/446) sobre AR18. [Código c2a29be8](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/c2a29be84c34463051a83de1a3aa356892956837) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52632922491). Sin fusión ni migración compartida.

**Cómo probar.** Con `ACCIONES_ATENCION_TEST`, abrir «Conversaciones de las acciones» y escribir como un cliente inventado. En una acción con ficha, la página pública muestra «¿Tienes una duda?».

**Conversaciones.** Una por contacto y cuenta del local. Un aviso repetido no abre otra. Los estados de la red solo avanzan, aunque lleguen desordenados. El texto se muestra siempre como texto. Quien atiende otra sede no ve ni toca nada.

**Aviso de premio.** Solo a la persona ganadora vigente, por la red desde la que participó y una vez. Lleva referencia y plazo, nunca el código. Si pierde el premio mientras espera, se detiene. Quien entró por CSV o formulario no se puede avisar por aquí: se copia el mensaje, como en AR10.

**Comercial.** Exige anotar dónde y cuándo dio permiso en ese canal. Espera en una cola. La palabra BAJA o STOP, escrita sola, detiene lo que esperaba. El permiso se comprueba otra vez al salir. Contestar a su consulta sigue permitido.

**Sin conexión.** Solo se puede copiar un borrador. Con la red ficticia el estado es «Aceptado en el ensayo», nunca «Enviado».

**Preguntas desde la acción.** Llegan al buzón de contacto existente con el nombre de la acción. Se conservan 180 días, como el resto. No inscriben ni dan de alta en promociones.

**Datos.** `accion_conversaciones`, `accion_avisos` y `accion_consultas`. No se ha tocado la invitación comercial de «Clientes».

**REA y SCULPT.** A13 `whatsapp-api-examples` de70ee90: guarda los avisos sin filtrar repetidos ni comprobar a qué local pertenece la cuenta; aquí ambas cosas se exigen. Su LICENSE pertenece a Meta; tipo no comprobado. A14 `chatwoot` efb09ab1, MIT fuera de `enterprise/`: usa un bloqueo de tres segundos por contacto y admite que puede duplicar conversaciones; aquí lo impide una clave única. Sin código ajeno.

**Pruebas.** Diez avisos iguales a la vez dan una conversación. La baja y la salida de la cola compiten en dos conexiones reales de PostgreSQL. Se cubren permiso retirado, ventana vencida, envío incierto, suplente, puesto, sede y restaurante.

**Errores encontrados y corregidos.** Una respuesta podía quedarse «pendiente» sin forma de reanudarla. Se ofrecía «Reintentar» una promoción a quien había pedido la baja.

**No comprobado.** No hay dirección pública para eventos reales. Las 24 horas de la ventana y las plantillas son ficticias.

**CI verificada.** Los 8 controles del commit pasan. La interfaz pasa en Chromium y WebKit. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52632922491/artifacts/18193190762), siete días. Las capturas de WebKit no se han revisado a la vista, porque la red de esta sesión no permite descargarlas.

**Rutas.** [server/acciones-mensajes.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/server/acciones-mensajes.mjs) · [studio-acciones-atencion.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/studio-acciones-atencion.mjs) · [accion-consulta.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/accion-consulta.mjs) · [studio-inbox.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/studio-inbox.mjs) · [studio-acciones-premios.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/studio-acciones-premios.mjs) · [server/commerce-http.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/server/commerce-http.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/supabase/candidates/acciones.sql) · [tests/acciones-atencion.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/tests/acciones-atencion.mjs) · [tests/acciones-atencion-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/tests/acciones-atencion-ui.mjs) · [tests/acciones-concurrencia.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/tests/acciones-concurrencia.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/c2a29be84c34463051a83de1a3aa356892956837/.github/workflows/acciones.yml)

**Evidencias.** Datos ficticios. Lista [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-lista-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-lista-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-lista-1200.png) · conversación [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-charla-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-charla-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-charla-1200.png) · [estados](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-mensajes-390.png) · comercial [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-comercial-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-comercial-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-comercial-1200.png) · [cola](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-cola-390.png) · aviso de premio [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-premio-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-premio-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-premio-1200.png) · pregunta pública [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-pregunta-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-pregunta-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-pregunta-1200.png) · [en inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/atencion-en-390.png) · [vídeo](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar19/studio.webm).

**Pendiente para Juanma.** Elegir canal real, plantillas y textos. Validar con gestoría la prueba del permiso comercial y la conservación de conversaciones, que hoy no caducan solas.

**Dónde intervenir.** Crear `server/acciones-mensajes.mjs`. Integrar una referencia de acción opcional en [studio-inbox.mjs](../studio-inbox.mjs#L1-L10). Mantener [la invitación comercial](../studio-customers.mjs#L17-L25) separada.

**Pasos.** Enlazar cuenta, conversación y acción del mismo restaurante. Mostrar texto como texto y asignar a atención. Registrar estado por evento del proveedor. Para ensayo usar una bandeja simulada. Para aviso individual comprobar legitimación, destinatario y plantilla aplicable. Para marketing exigir permiso vigente del canal, baja efectiva y revisión prevista en el plan. Si se retira el permiso, volver a comprobarlo al despachar.

**Prueba de aceptación.** Un mismo aviso repetido no abre dos conversaciones. Una baja bloquea el envío comercial que esperaba en cola. El agente de otro local no ve mensajes. Sin conexión real se puede copiar un borrador y nunca se muestra «Enviado».

[Volver al índice de fichas](#10-fichas-de-trabajo)

### AR20 Cerrar la entrega y poder apagarla

**Implementada en ensayo.** [PR #447](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/447) sobre AR19. [Código f2c2b562](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52632917086). Sin fusión ni migración compartida.

**Cómo probar.** Abrir «Pendientes antes de apagar» en Studio. Después activar `ACCIONES_PARADA_TEST`, o añadir `acciones-parada` a un solo local en `MODULES_BY_RESTAURANT`. El orden completo está en el [procedimiento de apagado](ACCIONES-APAGADO.md).

**Parada.** Manda sobre todas las demás llaves. Permite resolver lo terminado, incorporar a quien participó a tiempo, preparar códigos, entregar, contestar, cancelar y consultar el historial. Bloquea todo lo demás. Una operación futura queda bloqueada hasta que alguien decida lo contrario.

**Soporte restringido.** Con todas las llaves apagadas y solo la parada activa, dueño, encargado y atención llegan a los premios pendientes y a nada más.

**Apagado completo.** Sin pestaña, páginas públicas ni trabajos. Los datos quedan intactos. Un código preparado antes vuelve a servir si se reactiva la parada dentro de su plazo.

**Lo que no hace.** No retira el cupón de la carta, no devuelve cobros y no alarga el plazo de reclamación.

**REA y SCULPT.** Sin referencia externa: la ficha remite a los flujos propios de redes y sellos.

**Pruebas.** Dos locales, uno encendido y otro no, y uno en parada mientras el otro sigue. Las operaciones existentes están clasificadas una a una. El recuento de nueve tablas no cambia al apagar. La interfaz recorre revisar, parar, entregar y apagar.

**Errores encontrados y corregidos.** Al apagar desaparecía el mostrador y un ganador con código válido no podía recogerlo. Un local encendido por su lista abría la participación pública, pero Studio no dejaba revisar ni sortear. Durante la parada, el texto del premio y el aviso remitían a una página cerrada.

**CI verificada.** Los 7 controles del commit pasan. La interfaz pasa en Chromium y WebKit. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52632917086/artifacts/18190684056), siete días. Las capturas de WebKit no se han revisado a la vista, porque la red de esta sesión no permite descargarlas.

**Rutas.** [server/acciones-parada.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/server/acciones-parada.mjs) · [studio-acciones-parada.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/studio-acciones-parada.mjs) · [server/commerce-http.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/server/commerce-http.mjs) · [server/acciones.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/server/acciones.mjs) · [server/encendido.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/server/encendido.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/supabase/candidates/acciones.sql) · [tests/acciones-parada.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/tests/acciones-parada.mjs) · [tests/acciones-parada-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/tests/acciones-parada-ui.mjs) · [tests/acciones-modelo.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/tests/acciones-modelo.mjs) · [tests/acciones-pg.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/tests/acciones-pg.mjs) · [tests/acciones-e2e.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/tests/acciones-e2e.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f2c2b5623c5a3b2efe93fa7db3abd799099dfc25/.github/workflows/acciones.yml)

**Evidencias.** Datos ficticios. Pendientes [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-pendientes-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-pendientes-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-pendientes-1200.png) · inicio en parada [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-inicio-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-inicio-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-inicio-1200.png) · última entrega [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-premio-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-premio-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-premio-1200.png) · sin pendientes [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-vacia-320.png) · [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-vacia-390.png) · [1200](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-vacia-1200.png) · [en inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/parada-en-390.png) · [vídeo](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar20/studio.webm).

**Pendiente para Juanma.** Nombrar quién ejecuta la parada y quién entrega los premios. Aprobar el procedimiento. Decidir el orden de revisión y fusión de las PR.

**Dónde intervenir.** Crear `tests/acciones-modelo.mjs`, `tests/acciones-pg.mjs`, `tests/acciones-e2e.mjs` y `.github/workflows/acciones.yml` de forma incremental desde la primera ficha que los use. Seguir [el flujo de redes](../.github/workflows/publicar-redes.yml) y [el de sellos](../.github/workflows/sellos.yml).

**Pasos.** Una rama y PR en borrador por pieza funcional, pruebas de la pieza en esa misma entrega, sin instalar dependencias en la copia de trabajo. Cubrir apagado, local habilitado y segundo local deshabilitado. Registrar versión, pruebas, fallos y qué no se pudo comprobar. Apagar primero altas y trabajos nuevos, preservar obligaciones de premios, historial y acceso de soporte restringido. No eliminar datos ni revertir cobros al apagar la interfaz.

**Prueba de aceptación.** Al desactivar, no quedan pestañas, lecturas públicas ni trabajos nuevos. Siguen disponibles la publicación manual y el resto de Studio. El responsable dispone de un procedimiento de entrega para premios pendientes. No declarar lista para venta una pieza pendiente de validación real.

[Volver al índice de fichas](#10-fichas-de-trabajo)

## 11. Ensayo y entrega

### Primer ciclo para un junior o una IA

1. Leer [DOCUMENTO-UNICO.md](DOCUMENTO-UNICO.md) y comprobar `git status --short --branch`, `git rev-parse HEAD` y la base de trabajo. Usar una rama de desarrollo aislada por pieza. Registrar qué símbolos han cambiado desde esta revisión. No editar las copias de REA.
2. [El entorno de prueba](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/9deb56c42f54ee7cc2005028e8732fe0f2694636/tests/support/acciones.mjs) monta las migraciones existentes en PGlite, añade el candidato y crea dos restaurantes ficticios. [El ensayo de navegador](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/9deb56c42f54ee7cc2005028e8732fe0f2694636/tests/acciones-e2e.mjs) carga redes manualmente porque el cargador omite localhost. Simula sesión y transporte, y ejecuta el manejador privado real sobre esa base.
3. En ensayo se necesitan `COMMERCE_ENABLED=1`, `PUBLICAR_REDES_TEST=1`, `ACCIONES_TEST=1` y permisos sobre una sede publicada. La prueba los configura. Para apagar, retirar `ACCIONES_TEST` y quitar `acciones` de la lista del local. En producción las variables de ensayo se ignoran. No modificar la configuración real.

### Ejecución verificada de AR01 y AR02

Desde un directorio de ensayo vacío, con Node 24, instalar las dependencias en el directorio padre del clon. Si ya están instaladas, pasar a las pruebas.

```bash
npm install --ignore-scripts --no-audit --no-fund playwright@1.55.0 gsap@3.13.0 @electric-sql/pglite@0.6.3 pg@8.23.1
./node_modules/.bin/playwright install chromium
git clone --branch clientes/acciones-ar02 https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA.git food
cd food
node tests/acciones-modelo.mjs
node tests/acciones-pg.mjs
FOTOS=../capturas node --import ./tests/support/local-resources.mjs tests/acciones-e2e.mjs
node tests/encendido-por-local.mjs servidor
node --import ./tests/support/local-resources.mjs tests/studio-orden-e2e.mjs contrato
COMO_SAFARI=1 node --import ./tests/support/local-resources.mjs tests/publicar-redes-e2e.mjs datos foto calendario guardado dormido
```

| Evidencia local | Resultado |
|---|---|
| [Modelo puro](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/9deb56c42f54ee7cc2005028e8732fe0f2694636/tests/acciones-modelo.mjs) y [HTTP con PostgreSQL en memoria](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/9deb56c42f54ee7cc2005028e8732fe0f2694636/tests/acciones-pg.mjs) | Pasaron los tres tipos, hora repetida e inexistente, cupón, permisos, RLS, aislamiento, versiones, reintentos, baja del editor y paginación. |
| [Dos conexiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/9deb56c42f54ee7cc2005028e8732fe0f2694636/tests/acciones-concurrencia.mjs) | Con PostgreSQL 19 local, `initdb` y `pg_ctl` en PATH, ejecutar como usuario sin privilegios `node tests/acciones-concurrencia.mjs`. Con esquema mínimo y dueño simulado, se observó la espera real del segundo escritor, una creación con el mismo ID y una edición rechazada con 409. El servidor temporal usa socket privado y se elimina al terminar. |
| Chromium del sistema y Playwright | Pasaron 320 px, teclado, cambio de idioma, movimiento reducido, escritorio, doble montaje y recorrido hasta archivo. Al perder la respuesta tras crear, el reintento dejó una sola fila. Un 409 conservó el texto local. |
| Regresión | Pasaron encendido 13, contrato de navegación 3, redes 26, FS07 10, FS08 11, FS10 en memoria 10 y FS10 con PostgreSQL 15. El dominio ficticio de redes agotó el tiempo. La repetición por localhost con `COMO_SAFARI=1` pasó en Chromium. |
| Pendiente | El CDN de Playwright devolvió HTTP 403 para WebKit. En un entorno con ese motor ejecutar `MOTOR=webkit node --import ./tests/support/local-resources.mjs tests/acciones-e2e.mjs`. No se han verificado Safari, sesión real, base remota ni despliegue. |

**Lectura REA del resultado.** El lote `lectura-ar` sobre 9deb56c4 procesó 11 archivos JavaScript con evidencia `ev_196773c29a88…`. Para repetir, aplicar el procedimiento de §8 a los archivos .js y .mjs cambiados entre a133b7ba y 9deb56c4, excluyendo tests. El SQL se comprobó aparte con los ensayos anteriores.

### Ensayo local y trazabilidad de AR03 a AR05

**SCULPT + REA.** Se leyó el código de las dos referencias fijadas en §8 y se comprobó su licencia. El lote inicial de REA `3a98825` incluyó el TypeScript de OfferKit y los módulos comerciales y sociales de Food Studio. Se siguió la llamada desde la bolsa hasta `openCheckout` y la comprobación por cliente de OfferKit. El PHP de Mixpost se inspeccionó manualmente. El analizador JavaScript se aplicó por separado a los cambios propios. No se incorporaron dependencias ni código de esas referencias.

| Corte y evidencia de análisis estático | Decisión y pruebas locales |
|---|---|
| AR03 · `ev_cbbbfc280fdc…` · cuatro módulos | A01, OfferKit MIT. Separar condiciones, motivo de rechazo y límite de canjes. [`tests/acciones-cupon.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/74c62cc8815ab9d647118c02ca2e4734e3d08b63/tests/acciones-cupon.mjs) cubre fechas, importes, reservas, aislamiento, agotamiento y retirada. [`tests/acciones-pg.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/74c62cc8815ab9d647118c02ca2e4734e3d08b63/tests/acciones-pg.mjs) comprueba también RLS y privilegios. |
| AR04 · `ev_af908839137a…` · tres módulos | A01, OfferKit MIT. Mantener el rechazo en servidor y el código editable. [`tests/acciones-bolsa.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f6722c2bee53c849927abf28274b64fe95ba3fc8/tests/acciones-bolsa.mjs) verifica selección de sede, una copia de códigos, mínimo, caducidad, exclusión y total a 320 px. [`tests/online-checkout-ui.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/f6722c2bee53c849927abf28274b64fe95ba3fc8/tests/online-checkout-ui.mjs) verifica 422, 409, 410, aceptación y ausencia de precios en la petición. |
| AR05 · `ev_45e35e18c3de…` · tres módulos | A12, Mixpost Lite AGPL-3.0. Mantener separado cada destino y su estado, sin programar tareas. [`tests/acciones-redes.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5bcb79f836d35c237a2ec9ac3516ddcb80f1e831/tests/acciones-redes.mjs) comprueba versión, privacidad, horario e idioma. [`tests/acciones-e2e.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/5bcb79f836d35c237a2ec9ac3516ddcb80f1e831/tests/acciones-e2e.mjs) pasa por Studio, HTTP y PGlite. Prueba guardar el cupón, recuperar el aviso desde IndexedDB, moverlo, cancelar antes de descargar y borrar sin eliminar la acción. |

**Reproducción.** Usar Node 24, las dependencias de §11 instaladas fuera del clon y Chromium. Estos comandos parten de la raíz de la rama AR05. La variable `FOTOS` es opcional. Para esta sesión se usó el Chromium del sistema mediante un adaptador de Playwright externo al repositorio.

```bash
node tests/acciones-modelo.mjs
node tests/acciones-cupon.mjs
node tests/acciones-pg.mjs
node tests/acciones-redes.mjs
node --import ./tests/support/local-resources.mjs tests/acciones-e2e.mjs
node --import ./tests/support/local-resources.mjs tests/acciones-bolsa.mjs
node tests/online-checkout-ui.mjs
COMO_SAFARI=1 node --import ./tests/support/local-resources.mjs tests/publicar-redes-e2e.mjs datos foto calendario guardado dormido movil idiomas
```

Pasaron los ensayos anteriores y las regresiones de FS07 (10), FS08 (11), FS10 en memoria (10) y PGlite (15), encendido por local (13), contrato de navegación (3) y redes (30 en Chromium). `COMO_SAFARI=1` cambia el entorno de la prueba, el motor sigue siendo Chromium. En PostgreSQL 19 local también pasó `node tests/acciones-concurrencia.mjs`. En un ensayo adicional fuera del repositorio se activaron en paralelo dos borradores distintos con el mismo código y claves diferentes mediante dos conexiones. Hubo una reserva, una respuesta 200 y otra 409 con `reservado`.

**Pendiente antes de una entrega real.** El CDN rechazó la descarga de WebKit con HTTP 403. Repetir con `MOTOR=webkit` en la prueba de Acciones cuando esté disponible. La prueba de bolsa importa Chromium directamente. Verificarla después en el motor de Safari y en dispositivos físicos. No se han probado sesiones reales, publicación de la carta, integraciones externas, pagos ni despliegues. El SQL sigue en candidatos. Las comprobaciones de GitHub se consultan en cada PR.

**Apagado.** Retirar `ACCIONES_TEST` en ensayo y el módulo `acciones` de la lista del local donde proceda. Los borradores vinculados se pueden editar en el navegador, pero sin verificación no se ofrecen las operaciones de difusión. La publicación manual independiente continúa. El apagado del panel no invalida ofertas ya publicadas. Su retirada pasa por el proceso de carta y permisos.

### Ensayo local de AR06

1. Usa la rama AR06 y las dependencias de §11. Las pruebas preparan dos restaurantes ficticios con PGlite. La opción de ficha requiere `COMMERCE_ENABLED=1`, `PUBLICAR_REDES_TEST=1`, `ACCIONES_TEST=1` y `ACCIONES_FICHA_TEST=1` en ensayo. Para QR también `RESTAURANT_QR_TEST=1`. No cambies variables reales.
2. El ensayo básico carga las migraciones existentes y `acciones.sql`. La prueba QR añade en orden `restaurant_qr_codes.sql`, `restaurant_table_calls.sql` y `acciones_qr.sql`. Estos archivos siguen siendo candidatos. No se aplicaron en bases compartidas.
3. Desde el clon de ensayo ejecuta los grupos siguientes.

```bash
node tests/acciones-ficha.mjs
node tests/acciones-qr.mjs
node --import ./tests/support/local-resources.mjs tests/acciones-ficha-ui.mjs
node --import ./tests/support/local-resources.mjs tests/acciones-e2e.mjs
node tests/m03-qr-pg.mjs
node tests/m03-qr-ui.mjs
node tests/encendido-por-local.mjs servidor
```

| Prueba | Resultado observado |
|---|---|
| [`tests/acciones-ficha.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/tests/acciones-ficha.mjs) | Aislamiento R1/R2, acciones privadas y canceladas, tres modalidades, permisos de base, fechas justo antes y después del cierre, etiquetas desconocidas y recuentos. |
| [`tests/acciones-ficha-ui.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/tests/acciones-ficha-ui.mjs) y [`tests/acciones-e2e.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/tests/acciones-e2e.mjs) | Chromium a 320, 390 y 1200 px, idioma, teclado, ausencia de referente, 404, reintento, promoción activa y recordatorio etiquetado desde Studio. |
| [`tests/acciones-qr.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/tests/acciones-qr.mjs) y [`tests/m03-qr-ui.mjs`](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/6641d42e73878dbec1cc085ca9edd819f1d9c01b/tests/m03-qr-ui.mjs) | Aislamiento del selector y de la escritura, QR retirado, cancelación, apagado y una sola visita. Pasaron 12 comprobaciones M03 de base, 18 de interfaz y 13 de encendido por local. |
| Regresiones | Pasaron acciones-modelo, acciones-redes, acciones-cupon, acciones-pg y acciones-concurrencia con PostgreSQL 19 local. |

**REA** · `3a98825`. Lote de A03 y A15 con `operations.ts` y `url-params.ts` — `ev_52ded940f063…`. Lote de los doce módulos propios de AR06 — `ev_859fe4325ee7…`. Repetir el procedimiento de §8 con las rutas JavaScript de `git diff --name-only 5bcb79f8 6641d42e` excepto pruebas. Se revisaron SQL y HTML por separado.

**Desactivación y pendientes.** Retirar `ACCIONES_FICHA_TEST` y la selección `acciones-ficha` del local cierra la consulta pública. El apagado del módulo no borra el historial ni retira ofertas de la carta. WebKit sigue pendiente por el bloqueo de descarga del entorno. Para ese motor repetir las dos pruebas de interfaz de Acciones con `MOTOR=webkit`. Sin comprobación en dispositivos físicos, cuenta real ni producción. Las visitas se agregan sin deduplicar tráfico automatizado. Evaluar límites de tráfico y retención antes del piloto.

### Pruebas que se deben escribir o ampliar

| Fichas | Archivo de prueba y señal de éxito |
|---|---|
| AR01, AR05 | Ampliar el ensayo del editor con cambio de restaurante entre pestañas y nueva sesión. Con AR09 y AR11 añadir la prueba del resultado autorizado. |
| AR02, AR06–08 | `tests/acciones-modelo.mjs` valida fechas, filtros y origen. `tests/acciones-pg.mjs` cubre acceso cruzado, revisiones, repetición, apagado y cierre. Simular 1 ms antes, justo al inicio y justo al fin. |
| AR03–04 | Ampliar la cobertura en WebKit y verificar por separado el abandono tras confirmar el presupuesto. |
| AR09–12 | `tests/acciones-pg.mjs` comprueba cierre único, suplencia, entrega, votación y jurado. En `tests/acciones-e2e.mjs` comprobar que no aparecen contactos en la galería, la red pública ni el mensaje final. |
| AR13–15 | Modelo y base con pagos repetidos, reembolso, una última unidad, cuestionario incompleto, empate, pesos y denominador cero. Comparar contra §7 y §9. |
| AR16–19 | Crear `tests/acciones-canales.mjs` con las respuestas simuladas de cada ficha. Fallar si se intenta contactar con una red real. Probar también retirada de permisos y cuentas de otro restaurante. |
| AR20 | Repetir todos los grupos entregados en escritorio y móvil. Español e inglés, 320 y 390 px, teclado, foco visible, controles de 44 px, movimiento reducido, Chromium y WebKit. Verificar los estados vacío, cargando, fallo, sin permiso y con datos. |

### Regresiones y ampliaciones futuras

Ejecutar desde la raíz de la **copia de ensayo** cuando el encargo permita ejecutar el proyecto. El entorno de CI de referencia prepara Playwright 1.55.0, GSAP 3.13.0 y PGlite 0.6.3 en [sellos.yml](../.github/workflows/sellos.yml#L63-L81). Usar recursos locales y datos ficticios. La auditoría documental no ejecutó estos comandos.

```bash
node tests/fs07-promotions.mjs
node tests/fs08-access.mjs
node tests/fs10-quote.mjs
node tests/fs10-quote-pg.mjs
node tests/online-checkout-ui.mjs
node --import ./tests/support/local-resources.mjs tests/encendido-por-local.mjs servidor
node --import ./tests/support/local-resources.mjs tests/studio-orden-e2e.mjs contrato menu juntar
node --import ./tests/support/local-resources.mjs tests/publicar-redes-e2e.mjs datos foto calendario guardado
```

Solo después de crear las pruebas nuevas y en los grupos ya implementados:

```bash
node tests/acciones-modelo.mjs
node tests/acciones-pg.mjs
node tests/acciones-canales.mjs
MOTOR=chromium node --import ./tests/support/local-resources.mjs tests/acciones-e2e.mjs
MOTOR=webkit node --import ./tests/support/local-resources.mjs tests/acciones-e2e.mjs
```

### Qué hacer si algo no cuadra

| Síntoma | Primera comprobación |
|---|---|
| No aparece «Acciones» | Comprobar sesión de dueño, zona Clientes, `redes-status`, `acciones-status`, dominio de ensayo, botón registrado y visibilidad del panel. Si hay 503 revisar primero `prepare`, la RPC candidata y la respuesta a `listar` con una sede publicada. |
| Se ve el descuento en la bolsa pero el total es otro | Inspeccionar sede, `coupon` de `create`, versión publicada, `detail.reason` y desglose devuelto. No forzar el importe desde el cliente. |
| El sorteo no se puede resolver | Comprobar hora del servidor, versión, lotes incompletos, entradas en revisión y número de plazas. Si existe acta, recuperarla. No crear un segundo sorteo. |
| Se perdió la confirmación de un envío o de un premio | Recuperar por clave y consultar estado persistido. Mantener el estado incierto hasta conciliarlo. No reenviar ni premiar a ciegas. |

### Límites de decisión y relevo

- **Puede avanzar en ensayo** el desarrollo con contratos y datos inventados, simuladores y SQL candidato en memoria. Si falta aprobación externa, conservar el adaptador simulado, registrar el bloqueo y seguir con otra ficha independiente.
- **Antes de activar** revisar con el responsable las bases, privacidad, plazo de conservación, borrado y reclamaciones. Para C6 se mantiene la revisión de gestoría. Para C26 D se necesitan cuentas y permisos por plataforma. Los envíos comerciales masivos requieren además revisión de consentimiento y baja. Las reglas operativas de [Food Studio](DOCUMENTO-UNICO.md#L209-L223) siguen aplicándose a base de datos, producción, cobros y comunicaciones.
- **Cierre de cada ficha.** Dejar en la PR el ID AR, revisión base, rutas cambiadas, referencia y licencia, prueba y resultado observado, capturas sin datos personales cuando corresponda, pendientes, mecanismo de apagado y siguiente ficha. Indicar separadamente «diseñada», «implementada», «ensayada» y «verificada en producción». AR01–AR20 están implementadas y ensayadas con los límites indicados. AR10–AR20 están diseñadas. Ninguna está verificada en producción.
