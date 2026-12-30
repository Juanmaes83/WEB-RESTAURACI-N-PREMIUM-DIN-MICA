# Food Studio · Relevo AR18 · 29/12/2026

[Maestro](ACCIONES-REDES.md) · [AR17 · PR #444](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/444) · [Base 018843e6](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/018843e666fd7aacd856d6f6bf09466359209af4)

**Avance: 17 de 20 (85 %).** Revisar main, las PR de Acciones desde #425 hasta #444, sus controles y si existe una rama AR18 antes de editar. Si #444 sigue en borrador, sin cambios posteriores ni trabajo paralelo, partir de clientes/acciones-ar17 y abrir clientes/acciones-ar18 contra esa base. Leer §§8–11, DOCUMENTO-UNICO, PROMPT-MAESTRO-28-12 y PUBLICAR-EN-REDES. Nada de fusión, producción, redes, pagos, cuentas reales o migraciones compartidas.

## Primera tarea de AR18

Aplicar REA y SCULPT a las referencias de su fila, en las revisiones fijadas en §8: A11, A12, A18.

**Dónde intervenir.** Crear `server/acciones-publicacion.mjs` y una cola `accion_publicaciones` por versión, destino, cuenta e instante. Reutilizar [haz](../publicar-redes.js#L138-L149) para generar el material.

**Pasos.** La cola necesita una copia autorizada del archivo accesible al servidor. IndexedDB del dueño no está disponible con el navegador cerrado. Empezar con material de prueba y un consumidor simulado. Separar subir borrador de publicar. Guardar ID externo y estados por destino. Solo marcar confirmada con evidencia del proveedor. Si caduca el acceso o la acción ya cerró, detener el anuncio y ofrecer revisión. Mantener `hecha[red]` como marca manual independiente.

**Prueba de aceptación.** Simular dos destinos. Uno confirma y otro falla. Reintentar el fallido no duplica el primero. Sin copia de servidor o sin autorización, mantener el flujo manual. No programar tareas reales ni publicar en cuentas de clientes.

## Lo que AR18 debe saber

- **Estados.** Reutilizar el patrón: guardar antes de llamar, consultar antes de repetir.
- **Permisos.** Subir un borrador y publicar son permisos distintos en algunas redes.
- **Calendario.** La marca manual de «Publicar en redes» no debe cambiar.

## Entrega de AR17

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
