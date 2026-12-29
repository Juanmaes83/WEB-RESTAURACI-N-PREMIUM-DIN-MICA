# Acciones en Food Studio · Promociones, sorteos y concursos

**Clientes → Publicar en redes → Acciones** · Auditoría del estado actual y propuesta de producto

El restaurante ya puede preparar el anuncio de una cena para dos, ponerle fecha y compartirlo. Falta que Food Studio pueda responder a tres preguntas distintas. ¿Qué descuento se aplica al pedido online? ¿Quién ha entrado en el sorteo? ¿Con qué criterios ha ganado una propuesta?

**Recomendación.** Añadir «Acciones» junto a «Calendario». Una acción define las condiciones y el resultado. Puede tener varias publicaciones, como un anuncio, un recordatorio y el cierre. Empezaría por conectar un cupón con el pedido online, seguiría con un sorteo mediante formulario propio y después incorporaría el concurso con jurado. Ninguna de estas tres entregas exige publicar automáticamente en redes.

> Revisión estática de [main · 67d82a16](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/67d82a167dc423cbfd713cd3befb0781fc1dcae4), tras la [PR #422](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/422). La copia local `work` estaba en `5f662cef`, antes de esa integración. Se contrastó el Markdown «PROMOCIONES Y SORTEOS SOCIAL MEDIA» con el código, las migraciones, los planes y las pruebas escritas. No se ejecutaron el proyecto ni las pruebas. No se verificaron despliegues, cuentas sociales ni datos reales.

Consulta también la [selección de 18 repositorios adicionales y el ejemplo de campaña por canal](#7-ampliación-de-la-búsqueda-en-github).

## 1. Qué existe en «Publicar en redes»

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
| [tombola](https://github.com/RamiroAbadie/tombola), [fairdraw](https://github.com/Noobkiller89/fairdraw), [lotly](https://github.com/ainatechnologies/lotly) y [giveaway](https://github.com/somyadipghosh/giveaway) | Estudiar por separado importación, reglas, selección, presentación y revisión de fraude. Evaluar mantenimiento, licencia y privacidad antes de reutilizar cualquier componente externo. |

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

En la consulta, GitHub no marcaba ninguno de los 18 como archivado. El nombre abre el proyecto y el enlace de evidencia lleva a las líneas revisadas de una versión concreta. Se leyeron documentos, código y casos de prueba según se indica en cada fila. No se instalaron los proyectos ni se probaron sus servicios. Las ideas de la última columna son propuestas para Food Studio.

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

- **Diseño propio.** Mantener [el editor](../publicar-redes-studio.js#L113-L155), [las reglas de cupones](../commerce/promotions.mjs#L43-L58) y [el control del canje](../server/quotes.mjs#L96-L102). Usar las referencias para diseñar pantallas y casos de prueba. No hace falta instalar dieciocho aplicaciones para incorporar estas ideas.
- **Licencias.** MIT y BSD exigen conservar los avisos que correspondan. Revisar las obligaciones de AGPL, incluida la oferta del código fuente correspondiente cuando se presta por red una versión modificada. Formbricks y Chatwoot distinguen componentes con condiciones diferentes. En Nihawi la indicación MIT procede del README. Confirmar el alcance de cada licencia antes de copiar o distribuir código.
- **Permisos externos.** Los ejemplos describen lo que implementa o documenta cada proyecto. Antes de conectar cuentas reales, comprobar en la documentación oficial qué permite cada red para ese tipo de cuenta, las autorizaciones, los límites y la conservación de datos. No se ha conectado ninguna cuenta ni se ha importado información de participantes.
