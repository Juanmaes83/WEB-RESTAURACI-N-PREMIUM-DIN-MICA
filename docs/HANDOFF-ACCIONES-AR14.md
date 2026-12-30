# Food Studio · Relevo AR14 · 29/12/2026

[Maestro](ACCIONES-REDES.md) · [AR13 · PR #438](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/438) · [Base ae9c2730](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/ae9c2730e0693faabcfd5adf382ca6c53a3990bf)

**Avance: 13 de 20 (65 %).** Revisar main, las PR de Acciones desde #425 hasta #438, sus controles y si existe una rama AR14 antes de editar. Si #438 sigue en borrador, sin cambios posteriores ni trabajo paralelo, partir de clientes/acciones-ar13 y abrir clientes/acciones-ar14 contra esa base. Leer §§8–11, DOCUMENTO-UNICO, PROMPT-MAESTRO-28-12 y PUBLICAR-EN-REDES. Nada de fusión, producción, redes, pagos, cuentas reales o migraciones compartidas.

## Primera tarea de AR14

Aplicar REA y SCULPT a las referencias de su fila, en las revisiones fijadas en §8: R15, A02.

**Dónde intervenir.** Crear `commerce/acciones-referidos.mjs`, `server/acciones-referidos.mjs` y `accion_referidos` en el SQL candidato. Vincular con la compra verificada de [server/orders.mjs](../server/orders.mjs).

**Pasos.** Emitir un código opaco por acción y participante. Atribuir al primer código válido antes de la compra. Rechazar autorreferidos. Registrar la recompensa de ambas partes en una operación única por pedido y beneficiario. Para el ensayo, una entrada adicional por primera compra neta positiva del invitado, máximo tres por invitador. Ante devolución total antes del cierre revertir una sola vez. Después del cierre registrar la incidencia sin recalcular el fallo. Los pesos nunca vienen del navegador.

**Prueba de aceptación.** Tres avisos del mismo cobro generan una recompensa por parte. Abrir la URL no da puntos. Una devolución total neutraliza el beneficio pendiente. No mezclar este saldo con sellos ni activar pesos en el sorteo simple.

## Lo que AR14 debe saber

- **Compra verificada.** `orders.payment` pasa a `captured`, `partially_refunded` o `refunded` dentro de `orders_apply_event`, que ya descarta avisos repetidos con `payment_events`.
- **Cuenta y pedido.** `orders.customer_user_id` existe desde FS14. El pedido puede crearse sin cuenta y vincularse después.
- **Neto.** `acciones_informe` ya calcula cobrado menos devuelto. Una compra neta positiva es `amount_minor > refunded_minor` con el pago cobrado.
- **Un solo registro por persona.** El índice `accion_unica_valida` impide una segunda inscripción. Una entrada adicional por referido necesita su propia tabla, no otra fila en `accion_entradas`.
- **Sorteo simple.** AR09 da a cada entrada la misma probabilidad. Los méritos se guardan, pero no se usan como peso hasta AR15.

## Entrega de AR13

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
