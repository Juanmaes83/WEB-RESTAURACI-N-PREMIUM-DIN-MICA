# Acciones en Food Studio · Promociones, sorteos y concursos

**Auditoría estática y propuesta para Clientes → Publicar en redes → Acciones.** Base revisada [main en 67d82a16](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/67d82a167dc423cbfd713cd3befb0781fc1dcae4), tras la integración de la PR #422. La copia local `work` en `f49d043` era anterior a la integración. No se ejecutaron la aplicación ni las pruebas. No se comprobó la configuración de ningún local desplegado.

> Borrador elaborado a partir del repositorio. Falta contrastarlo con el Markdown «PROMOCIONES Y SORTEOS SOCIAL MEDIA».

## Qué puede hacer hoy el restaurante

El dueño ya puede preparar el anuncio de una promoción, elegir cuándo quiere difundirlo y compartirlo desde su cuenta. Si escribe «10 % con el código MESA10» en una foto, ese texto por sí solo no crea el descuento. Tampoco registra quién participa en un sorteo ni quién gana un concurso.

La propuesta es **añadir Acciones junto al calendario**. Cada acción reúne las condiciones de la oferta o del premio y enlaza las publicaciones que la anuncian. Una misma acción puede tener un anuncio, un recordatorio y un cierre. Mover el recordatorio en el calendario debe dejar intacto el plazo de participación.

## Qué existe en la rama revisada

| Parte | Comportamiento encontrado | Código |
|---|---|---|
| Entrada en Clientes | Calendario y, cuando corresponde, Vídeos con tus fotos. Si falta el módulo de redes, los vídeos conservan su entrada independiente. «Promoción» ya es una palabra de búsqueda. | [studio-orden-datos.js](../studio-orden-datos.js#L34-L35) y [studio-orden.js](../studio-orden.js#L56-L57) |
| Disponibilidad por local | Al abrir Studio se consulta `redes-status` en `/api/quotes`. Solo una respuesta habilitada carga el editor. Fuera de producción admite `PUBLICAR_REDES_TEST=1`. En producción depende de `MODULES_BY_RESTAURANT` y el módulo `publicar-redes`. | [class4-runtime-guard.js](../class4-runtime-guard.js#L866-L876), [server/commerce-http.mjs](../server/commerce-http.mjs#L170-L171) y [server/encendido.mjs](../server/encendido.mjs#L39-L43) |
| Planificación | Mes, semana, lista, publicaciones sin fecha, arrastre, pendientes de hoy y atrasadas, ideas de platos y fechas señaladas. El aviso descargable es un archivo de agenda. | [publicar-redes-studio.js](../publicar-redes-studio.js#L79-L110), [recuerda](../publicar-redes-studio.js#L149) y [cita](../publicar-redes.js#L49-L54) |
| Preparación | Archivo propio, biblioteca o plato. Permite encuadre, texto sobre la imagen, firma, texto para la red y selección de un fragmento de vídeo. Genera JPEG o MP4 de hasta 60 segundos. | [Editor](../publicar-redes-studio.js#L113-L155), [escena, pinta y haz](../publicar-redes.js#L108-L151), [video-platos.js](../video-platos.js) y [video-platos-sonido.js](../video-platos-sonido.js) |
| Difusión | Instagram, Historias, Facebook, TikTok, ficha de Google, YouTube Shorts, Estado de WhatsApp y WhatsApp individual. En móvil compatible usa Compartir. También permite descargar, copiar y abrir el destino. El dueño marca o desmarca cada red. | [REDES](../publicar-redes.js#L18-L30) y [publicar y una](../publicar-redes-studio.js#L160-L187) |
| Persistencia | IndexedDB `food-studio-redes` guarda publicaciones y archivos en el navegador. La lista se filtra por local. Una copia temporal en localStorage recupera texto pendiente. No hay sincronización de estas publicaciones entre dispositivos. | [apunta, recupera, lista, guarda y nueva](../publicar-redes.js#L57-L76) |

**Límite de la integración.** La marca `hecha[red]` expresa lo que declara el dueño. Abrir la aplicación de una red no confirma que se haya publicado ni acredita alcance, comentarios o participantes. Las fechas del calendario tampoco activan envíos. Véase [Publicar en redes](PUBLICAR-EN-REDES.md).

## Qué se puede aprovechar

### Promociones

- [commerce/promotions.mjs](../commerce/promotions.mjs#L12-L70) normaliza códigos y calcula descuentos fijos o porcentuales. Ya contempla fechas inclusivas por día, sede, mínimo de compra, exclusiones, acumulación y máximo de usos. [commerce/bag-extras.mjs](../commerce/bag-extras.mjs#L72) ofrece la entrada de código en la bolsa.
- [server/quotes.mjs](../server/quotes.mjs#L23-L30) lee `modules.storefront.checkout.promos` de la configuración publicada. [commerce/quote.mjs](../commerce/quote.mjs#L99-L104) calcula la oferta con un cupón. Al confirmar, [el servidor](../server/quotes.mjs#L84-L102) recalcula y pasa el código y su límite a `quotes_confirm`.
- [La migración de presupuestos](../supabase/migrations/20261216170000_quotes_fs10.sql#L96-L105) serializa el canje por restaurante y código y registra el consumo en `coupon_redemptions`. El contador local de la bolsa no garantiza el cupo entre dispositivos. El registro corresponde a una confirmación de presupuesto y por sí solo no demuestra un pago.

**Falta el enlace editorial.** Para la primera versión, elegir un cupón publicado y mostrar sus condiciones antes de generar el anuncio. Si cambia, avisar al dueño y pedirle que revise las piezas pendientes. Crear un cupón nuevo desde Acciones exigiría integrar también el guardado y la publicación de la configuración comercial. No prometer descuentos por horas, varios cupones por presupuesto ni un uso por persona basándose solo en el límite global.

### Premios, clientes y permisos

[server/sellos.mjs](../server/sellos.mjs#L1-L15) y [commerce/sellos.mjs](../commerce/sellos.mjs) aportan ejemplos de autorización por local, código temporal y prevención de doble entrega. El [libro de puntos](../supabase/migrations/20261217120000_rewards_fs15.sql) registra movimientos. Conviene reutilizar esas comprobaciones y mantener separados los saldos, las participaciones y los resultados.

[studio-customers.mjs](../studio-customers.mjs#L41-L57) distingue los perfiles de atención y las invitaciones con permiso de correo. Participar en una acción no debería suscribir a nadie a publicidad. Cualquier envío comercial debe comprobar el permiso del canal y las bajas. El WhatsApp individual actual deja la elección del destinatario al dueño.

## Qué falta construir

| Tipo | Qué define el local | Qué debe resolver Food Studio |
|---|---|---|
| Promoción | Beneficio, código, productos, sede y vigencia | Vincular el cupón vigente, generar el mensaje a partir de sus condiciones y consultar canjes sin contar dos veces una confirmación. |
| Sorteo | Premio, requisitos, plazo, número de ganadores y suplentes | Registrar entradas válidas, cerrar la lista, seleccionar al azar en servidor una sola vez y conservar el resultado, sustituciones y entrega. |
| Concurso | Consigna, formato de entrega, criterios, jurado y desempate | Recibir y moderar candidaturas, registrar evaluaciones y justificar el fallo. Si se admite voto público, definir antes quién vota y cómo se controlan duplicados. |

El [plan C6](DOCUMENTO-UNICO.md#L87) sitúa el sorteo, la ruleta y el rasca y gana sin empezar y pendientes de la gestoría antes de activarlos. El servidor decide el resultado. Una animación solo lo mostraría. No se encontró un flujo de concursos con candidaturas y jurado en la revisión.

### Flujo propuesto

1. **Crear acción.** Elegir tipo, local, título, responsable, zona horaria, inicio y fin. Añadir condiciones, premio o referencia al cupón y una versión de las bases. Validar fechas y permisos antes de activar.
2. **Preparar la difusión.** Desde la acción, crear borradores con `PublicarRedes.nueva`, el texto propuesto, las fechas y una referencia estable a la acción. Reutilizar el editor y el calendario. En Historias y Estado de WhatsApp incluir lo imprescindible en la imagen porque el canal figura con `sinTexto`.
3. **Participar.** Para sorteos y concursos, ofrecer una página del local con las bases y un formulario. Guardar solo los datos necesarios, la versión aceptada y la fecha. Aplicar los límites en servidor. Como primera versión, usar un enlace o QR propio para que la inscripción sea comprobable. Leer comentarios, seguidores o menciones requeriría una integración específica con cada plataforma.
4. **Cerrar y resolver.** El servidor comprueba el plazo y congela la lista válida. En el sorteo guarda el resultado y los suplentes. En el concurso conserva puntuaciones, decisiones y desempate. Repetir la solicitud de cierre debe devolver el mismo resultado.
5. **Entregar y medir.** Registrar entrega, caducidad o sustitución y quién la autorizó. Mostrar por separado publicaciones marcadas, entradas válidas, canjes y premios entregados. Un código compartido entre canales no permite atribuir ventas a una red concreta.

### Datos y límites de acceso

Propuesta de estados de la acción — **borrador → programada → activa → cerrada → archivada**, con cancelación motivada. Los premios tendrán su propio estado de adjudicación y entrega. Una publicación puede seguir pendiente aunque la acción haya cerrado. En ese caso conviene advertirlo antes de compartir.

Conservar las piezas creativas locales en la primera versión. Para operar con participantes reales, guardar en servidor las acciones, versiones de bases, entradas, evaluaciones, resultados y entregas, con identificador de restaurante y permisos por operación. Separar la ficha pública de los datos privados. Definir conservación, retirada y acceso a los datos antes de abrir inscripciones. Borrar un borrador local nunca debe borrar una acción activa o su historial.

## Orden recomendado y criterios de aceptación

1. **Promoción con cupón existente.** Crear anuncio y recordatorio sin duplicar la oferta. Comprobar el último día de vigencia, la sede incorrecta y dos intentos simultáneos para el último uso. Cambiar una fecha editorial no altera el cupón.
2. **Sorteo con inscripción propia.** Verificar cierre con zona horaria, rechazo de duplicados y entradas tardías, lista vacía, repetición del cierre y doble intento de canje. Mantenerlo desactivado hasta la revisión prevista en C6.
3. **Concurso con jurado.** Comprobar permisos de evaluación, rechazo motivado, empate y trazabilidad del fallo. No mostrar datos privados en el anuncio de ganadores.

En todas las fases, comprobar aislamiento entre locales, funcionamiento con Acciones desactivado y compatibilidad con publicaciones antiguas sin vínculo. Mantener la publicación manual. Como referencia para futuras pruebas se revisaron [tests/publicar-redes-e2e.mjs](../tests/publicar-redes-e2e.mjs), [tests/fs07-promotions.mjs](../tests/fs07-promotions.mjs) y [tests/sellos.mjs](../tests/sellos.mjs). Esta auditoría no certifica su ejecución ni el funcionamiento en producción.
