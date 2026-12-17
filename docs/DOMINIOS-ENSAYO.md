# Dominios y alojamiento · Relevo del 17 de diciembre de 2026

PR #255 sobre b815aa85. El segundo avance sustituye el ensayo solo en memoria de 3f074e04. Sin despliegue, migraciones remotas, contratación ni cobros.

## Decisión de Juanma

25 €/año por dominio y 15 €/mes de alojamiento, 205 € el primer año completo. Aplicado provisionalmente a .es y .com. Se corrigió el anterior precio simulado de 28 € para .com. El cliente no elige importes ni modo. Verificar coste del registrador, margen, fiscalidad y renovación antes de vender.

## Fases 1 y 2

Las migraciones 140000 y 150000 del 17/12 añaden titulares, dominios y eventos con RLS y la RPC domain_demo, solo service_role. El índice anterior dejaba pasar dos pendientes. El nuevo índice único reserva un nombre por modo de ensayo hasta que expire. Revisar duplicados antes de migrar una base previa. No elimina datos para resolver conflictos.

La reserva dura 15 minutos como criterio de ensayo. Caduca al consultar, reservar o intentar avanzar. Tras el pago simulado deja de caducar. Una cancelación no libera el dominio. La petición se identifica por proyecto y requestId. Repetirla con los mismos datos devuelve la misma reserva vigente. Una fila bloqueada por operación protege los avances y el registro en una transacción por paso. Esto solo cubre la simulación local. Ningún efecto externo es transaccional.

## Fase 3 parcial

POST /api/quotes con action domain-demo, restaurantId y operation. El servidor usa supabaseUser en cada solicitud y comprueba correo confirmado. La RPC comprueba owner_id y titular del proyecto. No se admite un usuario declarado en el cuerpo. Requiere COMMERCE_ENABLED y ENABLE_DOMAIN_PROVISIONING a 1 en ensayo. Producción bloqueada. Retirar el segundo indicador apaga la acción. No cambiar variables remotas.

- quote recibe host. La disponibilidad es ficticia.
- reserve recibe host, contactId y requestId UUID. Requiere un titular de prueba preexistente. Devuelve id y vencimiento.
- advance recibe id y reanuda pago, registro, DNS, asociación y SSL simulados. No publica la web.

## Validación y relevo

Con Node 22 y dependencias de .github/workflows/domains.yml ejecutar node tests/domains-pg.mjs, node tests/domains-model.mjs, node tests/domains-reserve.mjs, node tests/domains-http.mjs y node tests/domains-ui.mjs. Pasaron localmente. Auth simulado. Se restauró una copia de PGlite tras fallo DNS y se completó sin duplicar pasos. PGlite serializa peticiones. La prueba bash tests/domains-race.sh necesita Docker, ausente localmente. Ver resultado PostgreSQL 16 en Actions de esta PR.

Playwright intercepta /demo en tests/domains-demo.html y usa el servicio con PGlite. La prueba HTTP cubre el manejador por separado. Revisar en dominios-ensayo los PNG y WebM de 390 y 1280 px. Juanma puede revisar el aviso de reserva ajena, el plazo provisional y el reintento DNS. La interfaz aún no está integrada en Studio.

Siguiente por orden de DOMINIOS-HOSTING.md: completar adaptadores de DonDominio y Vercel en pruebas, completar titular y pantalla de Studio, después webhook Stripe idempotente y conciliación ante respuesta incierta. Impedir que expire una reserva con pago real en curso. Faltan renovaciones, baja, alertas y SSL real. No habilitar ventas.

## Contratos de proveedores y resultados de la segunda iteración

El paso de dos conexiones a PostgreSQL 16 pasó en la ejecución 50014033533 del commit 0e94b0c0. Una respuesta 200 y otra 409, una sola fila. El índice es local a la plataforma y no reserva frente a otros registradores.

Se añadieron lectores de respuestas con datos ficticios en server/domains/contracts.mjs y pruebas en domains-model.mjs. Para [DonDominio](https://dondominio.dev/es/api/docs/api/) se comprueba domain/check, un único nombre coincidente, disponibilidad y exclusión explícita de premium. Para [Vercel](https://vercel.com/docs/rest-api/reference/endpoints/projects/add-a-domain-to-a-project) se comprueban dominio, proyecto y verificación booleana. La verificación pendiente no confirma la asociación y la asociación no confirma SSL. Se usan en el simulador de modelo. El flujo persistente también exige la verificación simulada antes de registrar asociación y SSL. Se comprueba que un valor enviado por el navegador no desbloquea este paso.

Siguiente paso de la fase 2: preparar las pruebas de registro y conciliación con respuestas inciertas del registrador, sin claves ni compras. Mantener el modo desconocido ante respuestas ambiguas y probar la conciliación antes de cualquier reenvío. La activación real queda fuera del ensayo.

## Relevo posterior a 429e34b

Ver [roadmap consolidado](ROADMAP-STUDIO.md). El nuevo ensayo persiste started antes del alta y recupera por consulta. Si la primera petición nunca salió, exige conciliación, sin reenvío automático. El proveedor por defecto devuelve datos sintéticos. No prueba la titularidad real. No aplicar sobre una base ya migrada sin versionar la nueva firma SQL. Se conserva el historial anterior como referencia.

node tests/domains-recovery.mjs cubre respuesta perdida, estados pendientes, referencia ajena, finalización concurrente y permisos de publicación. Pasaron localmente también pg, model, reserve y http. Juanma debe revisar el tratamiento de una reserva sin confirmación. Próximo paso en Studio, mostrar pendiente y consultar sin repetir la compra. Sin cambios remotos en proveedores.

## Panel de Studio · 17/12/2026

En un entorno de ensayo con las migraciones de esta rama, sesión del propietario y las dos opciones del servidor habilitadas, añadir &dominios=1 a la URL de Studio que ya contiene cloud=1 y restaurant. No activar en producción. El módulo studio-domains.mjs se monta en restaurant-cloud-actions. Usa el token de sesión actual y /api/quotes. Si falta el titular se crea uno ficticio por proyecto. No se piden datos personales.

Consultar marea.es, revisar 25 €/año, 15 €/mes y 205 € el primer año. Simular contratación y recargar antes de comprobar el estado. La operación list recupera solicitudes de ensayo del proyecto, también en otra sesión autorizada. Las reservas sin avanzar permiten continuar mientras estén vigentes. La primera alta HTTP devuelve registro pendiente. Comprobar estado consulta la operación. El proveedor de ensayo devuelve activo en la consulta. Si falta confirmación no reenviar el alta.

Pasaron localmente pg, model, reserve, recovery y http. node tests/domains-studio.mjs prueba el módulo en una página aislada con el manejador HTTP real, Auth simulado y PGlite. A 390 y 1280 px se verificó un pago simulado y un solo inicio de alta tras recargar. Ocho PNG y dos vídeos revisados. No se ha aplicado SQL remoto.

Juanma puede revisar precio, pendiente, recuperación y final en studio-*. Siguiente aceptación en el Studio completo con estilos, selector de restaurante y sesión de sandbox. Pendientes titular real y Stripe en pruebas. No fusionar hasta aceptación.

## Studio completo y Stripe Checkout de prueba · 17/12/2026

El ensayo móvil ocultaba el botón Studio. Se hace visible en el editor de ensayo con dominios=1. Se probaron la página completa y los módulos de Studio con MAREA, plantilla local, Auth y servicios externos simulados. Abrir Proyecto, buscar marea.es, revisar precio, ir a Stripe de prueba, volver y consultar el pago. Recargar con registro pendiente y comprobar estado. Revisar full-390 y full-1280 en Actions.

Con DOMAIN_STRIPE_TEST=1 además de las opciones de ensayo previas, el servidor solo admite claves de prueba y PUBLIC_BASE_URL HTTPS. Sin activar en cuentas ni modificar variables. Sin función Vercel nueva. El titular sigue siendo ficticio. Una suscripción de alojamiento mensual de 15 € y una línea única de 25 € para el primer año del dominio suman 40 € iniciales. Primer año 205 €. La renovación anual no está automatizada. Importes provisionales sin configuración de impuestos.

Una reserva de Stripe no admite el pago simulado aunque se quite la opción. El primer intento detiene la caducidad automática. Clave de idempotencia estable por pedido, sesión guardada y comprobación desde el servidor del importe, moneda, pedido, proyecto, suscripción y pago confirmado. Repetir la consulta no repite el pago. Sesión caducada o intento sin referencia tras 23 horas requiere conciliación. No liberar reservas con pago incierto.

Pasaron node tests/domains-stripe.mjs y node tests/domains-full.mjs con respuestas Stripe simuladas, además de http, pg, reserve, recovery y model. El ensayo local usa GSAP 3.13 y Chromium. No se creó una sesión en la cuenta de Stripe. Falta definir el tratamiento fiscal antes de la prueba conectada. Falta webhook firmado para completar incluso si el usuario no vuelve, conciliación de expiraciones y prueba en sandbox. Sin cambios en producción. No aplicar las migraciones modificadas sobre versiones previas sin migración incremental.

## Webhook sin retorno · 17/12/2026

Este avance sustituye el estado anterior sobre webhook e impuestos. Se reutiliza POST /api/billing/webhook con verificación de firma del cuerpo original y tolerancia temporal existente. Requiere BILLING_ENABLED, COMMERCE_ENABLED, ENABLE_DOMAIN_PROVISIONING y DOMAIN_STRIPE_TEST a 1 en entorno de ensayo. No se han cambiado variables ni registrado destinos. Nunca activar en producción.

Los eventos checkout.session.completed y checkout.session.async_payment_succeeded con metadata.domain_order se validan volviendo a consultar Checkout. Un completed no pagado espera el evento diferido. Se requiere sesión de prueba pagada, 40 € en euros, proyecto, pedido y suscripción coincidentes. RPC domain_test_event solo para service_role. Bloqueo de fila y eventos únicos. Pago, registro, DNS, asociación y SSL son pasos sintéticos dentro de una transacción. No sustituirlos por peticiones externas dentro del bloqueo. El alta real requiere una cola y conciliación.

Hipótesis de ensayo nacional. Se conservan 25 € y 15 € como precios finales con IVA incluido. 40 € se desglosan en 33,06 € de base y 6,94 € de cuota. Stripe Tax automático y dirección de facturación obligatoria. Solo avanzar con código postal peninsular o balear y cuota esperada. Este filtro posterior al pago no impide un Checkout desde otras zonas. Antes de vender validar domicilio y fiscalidad antes del cobro, altas fiscales, clasificación del servicio, facturas, excepciones y reembolso. No extrapolar a Canarias, Ceuta, Melilla o clientes internacionales.
Fuentes: [AEAT, tipos](https://sede.agenciatributaria.gob.es/Sede/iva/calculo-iva-repercutido-clientes/tipos-impositivos-iva.html) y [territorio](https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-iva-2026/capitulo-02-introduccion/territorio-que-se-aplica-impuesto.html).

node tests/domains-webhook.mjs usa firma local, HTTP real, Stripe simulado y PGlite. Primer intento rechazado por prefijo del secreto ficticio. Corregida la prueba. Pasaron firma falsa, modo real rechazado, pago pendiente, impuesto inesperado, Canarias, suscripción distinta, duplicados concurrentes y aviso diferido sin navegador. Pasaron también stripe, http, reserve, recovery y pg. Juanma puede revisar el desglose y el mensaje de IVA. Siguiente paso: prueba conjunta en sandbox sin retorno, verificando el aviso real y la cuota antes de dar por aceptada la fase.

## Titular y revisión de dependencias · 17/12/2026

Supabase no permitió consultar el proyecto autorizado ni listar sus migraciones. El navegador volvió a Organizaciones. Sin SQL remoto. Revalidar acceso al sandbox de Restaurant Studio y cotejar las migraciones antes de aplicar nada. No usar otros proyectos.

Stripe sandbox tiene un destino de facturación activo. La versión que sirve Vercel, 934c5d4e, no contiene domainWebhook. Recibe checkout.session.completed pero falta checkout.session.async_payment_succeeded. Stripe Tax activo sin registros de prueba. No se modificaron destinos ni impuestos. Antes de probar en cuenta, verificar el destino autorizado con la versión correcta tras rotar el bypass, conservar los eventos existentes, añadir el diferido y validar fiscalidad. No desplegar desde este ensayo.

Studio exige elegir sociedad o autónomo y confirmar después de cada cambio. El navegador solo envía el identificador de perfil y la confirmación. El servidor genera nombre, NIF de muestra no válido y correo ficticio. No introducir datos reales. Un perfil por tipo y proyecto. El servidor impide enviar un contactId por HTTP y rechaza reservas sin confirmación. Las migraciones de esta PR son para base desechable nueva. No reutilizar la firma SQL anterior.

Validación local con PGlite, HTTP, Stripe simulado, webhook y Playwright. Juanma puede revisar full-390-titular y full-1280-titular, cambiar el perfil y confirmar que se deshabilita la compra. Pendientes validación de datos del registrador, privacidad, retención y datos reales del titular. Siguiente trabajo independiente en fase 2: pruebas de DNS, alojamiento y SSL con respuestas de prueba y sin efectuar escrituras externas.

## DNS, alojamiento y SSL · 17/12/2026

El ensayo interactivo avanza con Comprobar estado. DNS debe coincidir con el nombre y destino ficticio y estar propagado. La asociación exige confirmar proyecto y dominio. SSL exige nombre, emisor de ensayo, confianza y fechas válidas. Las comprobaciones son simuladas. El webhook de prueba responde a los tres pasos de forma sintética en SQL sin navegador. No se emiten certificados ni se publica la web.

Probar node tests/domains-infra.mjs y revisar en Actions full-390 y full-1280 con sufijos dns, hosting y ssl. Verificar que se puede continuar sin repetir el pago ni el alta. Un reinicio del entorno interrumpió la primera grabación y se repitió la prueba. Siguiente paso independiente: simular vencimiento, renovación y alertas.

Bloqueos confirmados. Supabase sigue denegando acceso. Verificar la organización y volver a autorizar solo el sandbox. Vercel sirve 934c5d4e en el destino de prueba. Tras rotar la protección y autorizar una vista previa con domainWebhook, actualizar el destino conservando eventos y añadir checkout.session.async_payment_succeeded. Stripe Tax tiene cero registros en pruebas. Configurar España solo en sandbox y validar cuota y domicilio antes de activar la integración. No modificar producción.

## Ciclo anual y margen · 17/12/2026

Fase 4 en modo de prueba. En Proyecto, al terminar el ensayo, el titular puede activar la renovación anual o dar de baja al vencimiento. Por defecto no se renueva. Se conserva el nombre tras una baja. El contrato de prueba dura un año y el SSL ficticio 90 días. Avisos a 30 y 14 días respectivamente. Criterios de simulación, no condiciones comerciales.

La RPC interna domain_tick recibe un instante de prueba. Procesa solo filas test bajo bloqueo, avanza un año si hay saldo y renovación habilitada, y devuelve avisos de vencimiento, saldo inferior a dos renovaciones y certificados. Si el período ha vencido con saldo insuficiente, marca baja y avisa para revisión. No recupera varios años atrasados. Los avisos se calculan al consultar. No envía mensajes, programa tareas, inicia cobros ni cancela suscripciones de Stripe. No ejecutar con fechas simuladas fuera de una base desechable.

node tests/domains-cycles.mjs verifica dos ejecuciones, un descuento, permisos, baja, saldo insuficiente y avisos. Prueba completa en tests/domains-full.mjs. Revisar full-390-renovacion y full-1280-baja. Las columnas de ensayo se añaden en 150000, la función interna en 170000. Aplicar siempre el conjunto en orden sobre base desechable.

Para el informe interno ejecutar node server/domains/margin.mjs > margen.html fuera de la carpeta publicada y abrir localmente. Con 10 € anuales de dominio, 4 € mensuales de alojamiento y 6 € anuales de comisiones ficticias, margen de 105,46 € antes de gastos generales. IVA redondeado por factura. No se lee información de clientes. Los costes son editables y no se guardan. tests/domains-margin.mjs cubre beneficio, pérdida y entradas inválidas.

Revisión de Juanma: probar que desactivar conserva acceso hasta vencimiento y revisar hipótesis del coste. Siguiente tarea independiente: modelar impagos y recuperación de la mensualidad con eventos ficticios, sin confundir alojamiento mensual con renovación anual.

## P2 · Mensualidades de ensayo

La ruta de facturación firmada distingue los eventos invoice.payment_failed e invoice.paid de las mensualidades de alojamiento. Solo se aceptan pruebas de 15 € en EUR con metadatos de dominio, proyecto y suscripción vinculados. La primera factura se resuelve en Checkout. No se repiten cargos. Un impago posterior al pago de la misma factura no vuelve a generar deuda. Dos facturas pendientes se cuentan por separado. Sin suspensión del servicio ni modificación de la fecha de renovación.

Pruebas en tests/domains-webhook.mjs y tests/domains-full.mjs. Revisar impago y al-dia en ambos tamaños. Actualizar solicitudes refleja el estado de la base de prueba. La migración 180000 se aplica después de 170000 en base desechable. La próxima entrega puede cubrir conciliación de facturas rectificadas, prorrateos y reglas de aviso. No se envían correos.

## P2 · Prorrateos y anulaciones en ensayo

El webhook firmado acepta mensualidades de 15 € y cambios de suscripción con línea de prorrateo explícita y saldo positivo de hasta 15 €. Se usa el importe de la factura, sin calcular períodos. Se rechazan importes modificados para la misma referencia y estados incompatibles. Una factura anulada sale del saldo y un aviso antiguo no la reabre. La anulación no emite una factura rectificativa ni procesa devoluciones.

Prueba tests/domains-webhook.mjs con 7,50 € de ajuste y 15 € de mensualidad. Total pendiente 22,50 €. Tras anular el ajuste quedan 15 €. Al pagarse vuelve a cero. Studio muestra importe y número de facturas. Revisar impago y al-dia en móvil y escritorio. Para una base que ya ejecutó la versión anterior preparar una migración incremental antes de actualizar la firma de domain_invoice. Este ensayo parte de base desechable.

Siguiente tarea: cubrir abonos parciales y notas de crédito con pruebas de eventos duplicados. Para el ensayo conectado revisar la suscripción al evento invoice.voided. No cambiar el entorno de la web a la base del asistente sin verificar el esquema y el proyecto en uso.

## P2 · Abonos de ensayo y baja

domain_credit aplica notas internas en céntimos a facturas de prueba abiertas. Solo servicio, sin ruta pública. Referencias únicas, sin exceder el saldo. No emite notas fiscales en Stripe ni devuelve dinero. En el ensayo el importe original se conserva y el pago neto debe coincidir con el saldo pendiente. El indicador de notas refleja el acumulado por dominio. Falta integrar los eventos de notas externas y abonos sobre facturas ya cobradas.

La baja exige confirmación y mantiene el servicio hasta la fecha indicada. Se puede volver atrás. Es una regla del ensayo del dominio y no cancela mensualidades ni genera reembolsos. No constituye un contrato legal.

Pruebas domains-webhook y domains-full. Revisar condiciones y abono en móvil y escritorio. Una factura de 7,50 € con abono de 2,50 € deja 5 € pendientes. Se probaron duplicados, exceso, pago neto, abono total y rechazo a clientes directos. No aplicar las migraciones modificadas sobre versiones previas sin actualización incremental.

## Relevo del 17/12/2026 · caducidad y devoluciones

Se recuperaron del historial de restaurant-premium-sandbox las migraciones 20261217210000_domain_checkout_expiry y 20261217220000_domain_refund_receipts, ya aplicadas y verificadas con transacciones revertidas. No repetirlas en ese proyecto. El servidor usa las rutas existentes. Producción y compras quedan fuera del ensayo.

Una reserva pendiente solo se libera si la consulta a Stripe confirma la misma sesión de prueba caducada y sin pago, suscripción, intento de pago ni recuperación. Una respuesta incompleta deja el caso en revisión. Se comprueba al reanudar y al recibir checkout.session.expired. La operación es idempotente y rechaza pedidos ya provisionados.

Para conciliar refund.created y refund.updated se requiere firma, evento de prueba, estado succeeded, euros y metadatos domain_order, restaurant y domain_invoice. La factura debe tener registrado el mismo PaymentIntent por invoice.paid, con un único pago identificable. Se bloquean cruces de factura, reenvíos con importe alterado y exceso sobre el neto. La tabla de recibos no emite devoluciones, no modifica la deuda y no genera documentación fiscal. Las facturas con pagos múltiples o sin referencia verificable requieren revisión.

Pruebas locales con Node, PGlite y datos ficticios en tests/domains-stripe.mjs, domains-webhook.mjs, domains-cycles.mjs y domains-infra.mjs. Se corrigieron las dependencias locales del árbol parcial incluyendo site_hosts y una carpeta temporal escribible. Playwright y Chromium pasaron domains-ui.mjs a 390 y 1280 px. Ocho capturas y dos vídeos revisados. Las pruebas ya forman parte de domains.yml. No se han lanzado Actions a mano.

Juanma debe revisar la reserva en estado incierto y un abono de 5 € sobre una mensualidad de 15 €. Tras cobrar 10 €, dos devoluciones de 4 € y 6 € cubren todo el neto. Un céntimo adicional debe rechazarse. Stripe de prueba mostró la configuración fiscal activa sin registros. La creación del Checkout de ensayo no devolvió una sesión verificable. No se ha cobrado ni reembolsado dinero. Siguiente paso, verificar un Checkout de prueba con IVA, suscripción, factura con referencia de pago y devolución en el mismo entorno antes de fusionar. P3 sigue en las ramas integradas de #256 y zernflow #8.

### Incidencia CI 50160775671

La prueba de Preview leyó la portada predeterminada de class4-config.js antes de verificar que MAREA estaba cargada. Se espera el proyecto creado, el cierre del diálogo y la marca del editor. Siguen vigentes las cuatro aserciones de imágenes de MAREA. Revisar la creación consecutiva de LÚMINA y MAREA tras iniciar sesión.
