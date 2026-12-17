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
