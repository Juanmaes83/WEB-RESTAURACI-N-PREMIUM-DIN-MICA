# Food Studio · Relevo AR19 · 29/12/2026

[Maestro](ACCIONES-REDES.md) · [AR18 · PR #445](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/445) · [Base e8ac8a77](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/e8ac8a77dde51f559db6a347a1557974d12f6cb9)

**Avance: 18 de 20 (90 %).** Revisar main, las PR de Acciones desde #425 hasta #445, sus controles y si existe una rama AR19 antes de editar. Si #445 sigue en borrador, sin cambios posteriores ni trabajo paralelo, partir de clientes/acciones-ar18 y abrir clientes/acciones-ar19 contra esa base. Leer §§8–11, DOCUMENTO-UNICO, PROMPT-MAESTRO-28-12 y PUBLICAR-EN-REDES. Nada de fusión, producción, redes, pagos, cuentas reales o migraciones compartidas.

## Primera tarea de AR19

Aplicar REA y SCULPT a las referencias de su fila, en las revisiones fijadas en §8: A13, A14.

**Dónde intervenir.** Crear `server/acciones-mensajes.mjs`. Integrar una referencia de acción opcional en [studio-inbox.mjs](../studio-inbox.mjs#L1-L10). Mantener [la invitación comercial](../studio-customers.mjs#L17-L25) separada.

**Pasos.** Enlazar cuenta, conversación y acción del mismo restaurante. Mostrar texto como texto y asignar a atención. Registrar estado por evento del proveedor. Para ensayo usar una bandeja simulada. Para aviso individual comprobar legitimación, destinatario y plantilla aplicable. Para marketing exigir permiso vigente del canal, baja efectiva y revisión prevista en el plan. Si se retira el permiso, volver a comprobarlo al despachar.

**Prueba de aceptación.** Un mismo aviso repetido no abre dos conversaciones. Una baja bloquea el envío comercial que esperaba en cola. El agente de otro local no ve mensajes. Sin conexión real se puede copiar un borrador y nunca se muestra «Enviado».

## Lo que AR19 debe saber

- **Contacto.** FS17 ya tiene buzón y retención de 180 días. Añadir la referencia de acción sin duplicarlo.
- **Premios.** El aviso no debe llevar el código de recogida de AR10.
- **Comercial.** «Clientes» prepara invitaciones que envía una persona. Mantenerlo separado.

## Entrega de AR18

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
