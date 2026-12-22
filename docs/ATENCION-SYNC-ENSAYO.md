# Atención 24/7 y Studio · ensayo del 17/12/2026

Solo pruebas con datos ficticios. Migraciones aplicadas en los proyectos de prueba. El webhook de mensajes firmados inicia el envío. El propietario puede reintentar desde la ficha. El servidor comprueba su rol, el espacio y el restaurante. Se reutiliza /api/contact con action attention-sync y firma HMAC-SHA256 de cinco minutos.

## Cómo verificar

1. En un entorno aislado que ya tenga 00021_studio_outbox.sql en Atención y la candidata supabase/candidates/attention_sync.sql (antes migración 20261217200000_attention_sync.sql; ya no está en supabase/migrations para que no se aplique al fusionar), configurar en ambos servidores ATTENTION_SYNC_TEST=1, ATTENTION_WORKSPACE_ID, ATTENTION_RESTAURANT_ID y ATTENTION_SYNC_SECRET de al menos 32 caracteres solo en servidor. En Atención indicar ATTENTION_STUDIO_ORIGIN HTTPS. Studio requiere COMMERCE_ENABLED. Producción bloqueada.
2. Como cliente ficticio enviar «Autorizo compartir mi nombre y correo con Studio». Esperar el alta automática. Buscar en Clientes. Una suscripción por sí sola no autoriza la transferencia. La ficha no crea cuenta ni permiso comercial.
3. Enviar «Enviar queja al restaurante: Faltaba un plato del menú». Sincronizar dos veces. En Mensajes debe aparecer una sola queja bajo Otro. Borrar y repetir. El comprobante por restaurante, espacio y mensaje impide que reaparezca. El texto libre puede contener datos personales.
4. Enviar «Retiro mi autorización para Studio». Comprobar que desaparecen nombre y correo. Prevalece la decisión más reciente y en empate la retirada. Reenviar una autorización anterior no debe restaurarlos.

## Resultados locales

- Atención pasó Vitest (134 pruebas), TypeScript y ESLint (45 avisos, cero errores). Studio pasó node tests/attention-sync.mjs con PGlite, FS14 y FS17. Se corrigió el campo kind ausente del usuario de prueba.
- Playwright y Chromium a 360 y 1280 px con menú y layout reales, navegación y sesión simuladas. Secuencias, Estadísticas, Captación, Plantillas y ficha. Se ajustaron menú móvil y ancho mínimo. Recorrido local entre servidores con transporte interceptado, paneles de Studio con estilos simplificados, alta, reintento y retirada.

## Actualización del 17/12 · cola de salida

Zernio conserva los originales. El webhook de mensajes directos con firma verificada guarda solo las órdenes reconocidas tras resolver contacto y conversación. No importa conversaciones antiguas. La clave por espacio, canal y mensaje mantiene el UUID de entrega. Una confirmación elimina el texto de la cola y conserva el recibo. Las retiradas tienen prioridad y una autorización superada se descarta.

El envío inmediato procesa hasta 20 pendientes del contacto. El trabajo existente /api/cron/jobs procesa otro lote global por ejecución. Un error permite reintentar al minuto, pero vercel.json solo programa una ejecución diaria a las 04:07 UTC. El dueño puede adelantar el reintento desde la ficha. No se modificó el calendario.

## Pruebas posteriores

- npx vitest run pasó 138 pruebas. Se corrigió la ausencia de 00021 en ALL_MIGRATIONS.sql. npx tsc --noEmit pasó y npx eslint . terminó con cero errores y 45 avisos.
- Con @electric-sql/pglite 0.6.3 disponible en el entorno de pruebas, ejecutar node tests/studio-outbox-pg.mjs. Verificados permisos, recibos y borrado del texto.
- Vitest simuló 45 pendientes (20 + 20 + 5), retirada con alta en espera, personal, contacto ajeno y espacio incorrecto. Chromium con transporte y sesión simulados, receptor Studio y PGlite locales confirmó alta automática, pérdida de respuesta, reintento sin duplicado y retirada. No se probó la entrega de Zernio en red.

## Migraciones aplicadas y verificadas · 17/12/2026

Sustituye el estado inicial de ensayo local. Sin cambios en producción. Tras pasar ambos ensayos PGlite se aplicaron las migraciones a los dos proyectos de prueba.

| Proyecto | Migración | Versión remota |
|---|---|---|
| restaurant-premium-sandbox | 20261217200000_attention_sync | 20261217170656 |
| restaurant-atencion-247 | 00021_studio_outbox | 20261217170703 |

No ejecutar de nuevo. RLS activa en las tres tablas. Sin acceso directo de anon ni authenticated. RPC de Studio con search_path vacío y ejecución limitada al servicio entre roles de aplicación.

- Se probaron en transacciones revertidas 45 pendientes y un duplicado, y las políticas RLS con dos identidades ficticias y dos espacios. Cada una vio solo su contacto. Estas identidades SQL no equivalen a dos sesiones web.
- Studio rechazó inicialmente un proyecto sin propietario. Se repitió con propietario ficticio temporal y borrador v5. Pasaron alta, separación por restaurante y espacio, retirada y queja repetida. Tras revertir se confirmaron cero recibos, fichas y pendientes y los recuentos iniciales de usuarios y proyectos.
- Atención abrió Flujos, Clientes y Ajustes con una sesión real de prueba. Clientes siguió accesible tras recargar. El espacio carecía de restaurante vinculado y de contactos.
- npx vitest run pasó 139 pruebas. TypeScript pasó y ESLint registró 45 avisos, cero errores. lib/studio-recovery.test.ts ejecuta GET de cron con reloj, transporte y base de datos simulados. Sin autorización devuelve 401. Antes de 60 segundos no reenvía. A los 61 repite con el mismo identificador y limpia tras confirmación. Una ejecución adicional no reenvía.

## Integración de firma y cola · 17/12/2026

La rama de #8 incorpora #7 y la de #256 incorpora #252. Revisar las dos ramas integradas. No fusionar por separado las versiones anteriores. El destino fijo se sustituyó por ATTENTION_APP_ORIGIN en el servidor de Studio. Debe ser el origen HTTPS exacto de la vista previa de Atención sin barra final. No usar la dirección de producción. Sin destino válido se rechaza la petición. RESTAURANT_CONNECT_ORIGIN en Studio debe coincidir con ATTENTION_STUDIO_ORIGIN y estar en RESTAURANT_WEB_ORIGINS de Atención. El dueño configura RESTAURANT_CONNECT_SECRET en ambos servidores, distinto del secreto de sincronización. No guardar claves ni enlaces firmados en evidencias.

En modo de ensayo se valida el par configurado y la membresía de dueño. La escritura exige que el espacio siga libre o asociado al mismo restaurante. Un enlace alterado, caducado o de otro ámbito no debe modificarlo.

Pasaron 141 pruebas Vitest, TypeScript y ESLint con 45 avisos previos. En Studio pasaron tests/atencion-247-link.mjs, tests/atencion-247-ui.mjs y tests/attention-sync.mjs. YAML validado. La prueba visual se repitió con el sitio completo porque la primera copia no incluía estilos. Se revisaron las capturas y vídeos. El recorrido local pasó de kitchen a conectar, después al alta, respuesta perdida, reintento sin duplicado y retirada. Las sesiones, transporte y entrada de mensajes fueron simulados. El receptor de Studio usó PGlite.

## Aceptación pendiente

Juanma debe revisar el destino de prueba y la cuenta de propietario. Abrir Proyecto en Studio con el restaurante ficticio configurado. Conectar, comprobar el espacio de Atención y enviar mensajes de ensayo por el webhook verificado. Confirmar una ficha y una queja. Reintentar, retirar y verificar que no reaparece la ficha. Repetir con otro restaurante y comprobar el rechazo. Verificar la recuperación programada sin activar producción. Las sesiones anteriores eran de las ramas previas. Ninguna prueba local acredita esta aceptación remota.

P1 y P2 siguen en la PR #255 de Studio. Quedan proveedores conectados, ciclo programado, márgenes y verificación de Stripe en pruebas. P3 requiere esta aceptación, canales de empresa y piloto autorizado. No conectar canales reales durante este ensayo.

## Reintento y respuesta perdida en Preview conectado · 21/12/2026 (noche)

Con permiso de Juan, solo en los sandbox y con datos ficticios. Entrada real por el webhook firmado de la Preview de Atención (`dc4ce58`) y entrega real a la Preview de Studio de esta rama. Firmas calculadas dentro de PostgreSQL: el secreto del espacio no salió de la base. Bypass de Vercel propio y temporal, revocado al terminar (comprobado: ya no da acceso).

**Validado**
- Vínculo: un solo espacio de Atención enlazado al restaurante de prueba de Studio; cola, fichas y recibos a cero antes de empezar.
- Alta: la autorización entra por el webhook, crea el contacto y la pone en cola. La primera entrega a Studio **no se confirmó** (límite de 2 s por entrega; probable arranque en frío) y quedó para reintento a los 60 s. El siguiente mensaje del contacto la entregó: ficha creada (nombre; correo vacío porque el contacto de Zernio no lo trae).
- Queja: una sola bajo «Otro».
- Reenvío idéntico desde Zernio: descartado (`duplicate_event`). Firma alterada: 401.
- **Respuesta perdida:** con Studio ya aplicado, las filas de Atención se devolvieron a «pendiente». El reintento las reenvió con el mismo identificador y Studio no duplicó nada (1 ficha, quejas distintas sin repetir).
- Retirada: Studio borra nombre y correo. Una autorización anterior devuelta a «pendiente» se descarta y no los restaura.
- Limpieza: canal, contacto, conversación, cola y eventos de Atención; ficha, recibos y quejas de Studio. Todo a cero.

**No probado**
- Recuperación programada: Vercel solo ejecuta crons en Producción y `/api/cron/jobs` exige `CRON_SECRET`. Falta lanzarla a mano en Preview o con «Reintentar» desde la ficha con la sesión del propietario.
- Entrega real de Zernio, separación con un segundo espacio con datos, y la aceptación de Juan en el navegador (prueba A).
- Riesgo a vigilar: el límite de 2 s hizo fallar la primera entrega. El reintento lo cubre, pero con el cron diario de las 04:07 UTC un aviso podría esperar horas si el cliente no vuelve a escribir.
