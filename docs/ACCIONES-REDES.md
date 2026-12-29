# Acciones en Food Studio · Promociones, sorteos y concursos

**Clientes → Publicar en redes → Acciones** · Auditoría del estado actual y propuesta de producto

El restaurante ya puede preparar el anuncio de una cena para dos, ponerle fecha y compartirlo. Falta que Food Studio pueda responder a tres preguntas distintas. ¿Qué descuento se aplica al pedido online? ¿Quién ha entrado en el sorteo? ¿Con qué criterios ha ganado una propuesta?

**Recomendación.** Añadir «Acciones» junto a «Calendario». Una acción define las condiciones y el resultado. Puede tener varias publicaciones, como un anuncio, un recordatorio y el cierre. Empezaría por conectar un cupón con el pedido online, seguiría con un sorteo mediante formulario propio y después incorporaría el concurso con jurado. Ninguna de estas tres entregas exige publicar automáticamente en redes.

> Revisión estática de [main · 67d82a16](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/67d82a167dc423cbfd713cd3befb0781fc1dcae4), tras la [PR #422](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/422). La copia local `work` estaba en `5f662cef`, antes de esa integración. Se contrastó el Markdown «PROMOCIONES Y SORTEOS SOCIAL MEDIA» con el código, las migraciones, los planes y las pruebas escritas. No se ejecutaron el proyecto ni las pruebas. No se verificaron despliegues, cuentas sociales ni datos reales.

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
