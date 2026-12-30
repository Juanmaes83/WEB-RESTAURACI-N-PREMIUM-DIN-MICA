# Food Studio · Relevo AR17 · 29/12/2026

[Maestro](ACCIONES-REDES.md) · [AR16 · PR #443](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/443) · [Base 5b56576c](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/5b56576cf691a64345bf32013fff44ca4afaf7e6)

**Avance: 16 de 20 (80 %).** Revisar main, las PR de Acciones desde #425 hasta #443, sus controles y si existe una rama AR17 antes de editar. Si #443 sigue en borrador, sin cambios posteriores ni trabajo paralelo, partir de clientes/acciones-ar16 y abrir clientes/acciones-ar17 contra esa base. Leer §§8–11, DOCUMENTO-UNICO, PROMPT-MAESTRO-28-12 y PUBLICAR-EN-REDES. Nada de fusión, producción, redes, pagos, cuentas reales o migraciones compartidas.

## Primera tarea de AR17

Aplicar REA y SCULPT a las referencias de su fila, en las revisiones fijadas en §8: A11, A17.

**Dónde intervenir.** Crear `server/acciones-instagram.mjs` y una bandeja privada `accion_mensajes` por cuenta, comentario y finalidad. En ensayo entregar los eventos simulados al adaptador directamente.

**Pasos.** Validar el origen del evento, localizar la cuenta y la publicación asociadas y comparar la palabra completa sin distinguir mayúsculas. Una sola respuesta por comentario, incluso si coinciden dos reglas. Dentro de la ventana permitida, ofrecer el enlace propio. Registrar `pendiente`, `enviado`, `incierto` o `fallido`. Si el proveedor no confirma, consultar el estado antes de reenviar. Separar permiso de mensajería y permiso para leer comentarios.

**Prueba de aceptación.** Repetir dos veces el mismo evento produce una salida simulada. «Escenario» no activa «CENA». Un comentario nunca crea una entrada por sí solo. Fuera de plazo o sin permiso, cero envíos.

## Lo que AR17 debe saber

- **Contrato único.** `server/acciones-fuentes.mjs` reúne los adaptadores. Añadir ahí las funciones de mensajes.
- **Permisos.** Leer comentarios no autoriza a enviar mensajes. Deben ser permisos distintos.
- **Pruebas.** `tests/support/acciones-fuentes.mjs` permite guionizar páginas y fallos.

## Entrega de AR16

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
