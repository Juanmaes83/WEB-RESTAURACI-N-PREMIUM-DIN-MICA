# Food Studio · Relevo AR15 · 29/12/2026

[Maestro](ACCIONES-REDES.md) · [AR14 · PR #440](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/440) · [Base a69d5d04](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/a69d5d044229120f3ea50e350d41e0da19f207d4)

**Avance: 14 de 20 (70 %).** Revisar main, las PR de Acciones desde #425 hasta #440, sus controles y si existe una rama AR15 antes de editar. Si #440 sigue en borrador, sin cambios posteriores ni trabajo paralelo, partir de clientes/acciones-ar14 y abrir clientes/acciones-ar15 contra esa base. Leer §§8–11, DOCUMENTO-UNICO, PROMPT-MAESTRO-28-12 y PUBLICAR-EN-REDES. Nada de fusión, producción, redes, pagos, cuentas reales o migraciones compartidas.

## Primera tarea de AR15

Aplicar REA y SCULPT a las referencias de su fila, en las revisiones fijadas en §8: R12, R15.

**Dónde intervenir.** Crear `commerce/acciones-juego.mjs`, `server/acciones-juego.mjs` y `accion_jugadas` con inventario por premio. Reutilizar el contrato de entrega. No convertir [juego-tabla.mjs](../juego-tabla.mjs#L1-L2) en un sorteo implícito.

**Pasos.** Separar tres modos. En cuestionario, evaluar respuestas en servidor y conservar versión. Para pesos, sumar solo méritos acreditados, elegir un entero uniforme dentro del total, recorrer pesos acumulados y retirar a la persona ganadora. Para ruleta o rasca, validar un intento por identidad y acción, bloquear existencias, resolver el premio o ausencia de premio y guardar la jugada en la misma transacción. Mostrar la animación después. Publicar las reglas de agotamiento antes de abrir.

**Prueba de aceptación.** Con una unidad y cien solicitudes simultáneas, como máximo una concesión y nunca saldo negativo. Repetir la misma jugada devuelve su resultado. Con movimiento reducido se ve el resultado sin giro. Mantener C6 real apagada.

## Lo que AR15 debe saber

- **Pesos.** `accion_meritos_vivos` da las entradas adicionales vigentes de cada persona. El peso es uno más ese número. Conviene fijarlo dentro de `acciones_cerrar`, después de `acciones_referidos_sync`.
- **Entrega.** `accion_entregas` depende hoy de `accion_resoluciones`. Un premio inmediato no tiene acta de sorteo y necesita su propio nombre de premio.
- **Etiquetas.** Los valores de origen y contenido están repetidos en `commerce/acciones-ficha.mjs` y en dos comprobaciones SQL. Cambiar uno exige cambiar los tres.
- **Azar.** Solo en el servidor y con `node:crypto`. El sorteo simple de AR09 no debe cambiar.

## Entrega de AR14

**Implementada en ensayo.** [PR #440](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/440) sobre AR13. [Código a69d5d04](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/commit/a69d5d044229120f3ea50e350d41e0da19f207d4) · [Acciones y regresiones](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52625257652). Sin fusión ni migración compartida.

**Cómo probar.** En Studio, activar «Invitaciones» en un sorteo con ficha pública y elegir el máximo. En la página pública, participar, crear el enlace y abrirlo con otra cuenta. Hace falta `ACCIONES_REFERIDOS_TEST` además de las llaves anteriores.

**Atribución.** El código es opaco y propio de cada acción y persona. Abrir el enlace no atribuye nada: la persona invitada debe aceptar. Vale el primer código aceptado. Se rechazan el código propio, la invitación recíproca y a quien ya había comprado.

**Qué compra cuenta.** El primer pedido creado después de aceptar, antes del fin, en la misma sede, cobrado y con importe neto positivo. Debe estar vinculado a la misma cuenta. Una entrada adicional para cada parte, una sola vez por pedido y persona.

**Devoluciones.** Una devolución total antes del cierre retira la entrada una vez. Una compra nueva posterior vuelve a contar. Después del cierre se registra una incidencia y la lista no cambia.

**Límites conocidos.** Si una recompensa llegó cuando el tope estaba completo, no se recupera aunque otra se retire después. Un pedido que se vincula a la cuenta más tarde no deshace lo ya concedido.

**Datos.** `accion_invitaciones`, `accion_referidos` y `accion_meritos`, que solo admite añadir filas. El recuento se actualiza al consultar, al abrir los resultados y antes de cerrar. No se ha tocado el código de pagos ni el saldo de sellos del Club. El informe enseña cantidades, no nombres.

**Contrato.** POST /api/orders con `acciones-referido` y `paso` igual a `mia`, `codigo` o `aceptar`. Los pesos nunca llegan del navegador.

**REA y SCULPT.** A02 3ea17bf7 usa una clave única por proyecto, ajuste y recompensa, y registra la reversión aparte. Se adoptan ambas ideas. No se adopta su ajuste proporcional. Su licencia es AGPL-3.0. R15 5187d964 suma puntos por acciones completadas e ignora las repetidas. No tiene archivo LICENSE. Se descarta dar puntos por pulsar un botón. Implementación original, sin código ni dependencias ajenas.

**Pruebas.** Tres avisos del mismo cobro dan una recompensa por parte. Se cubren compra previa, otra sede, tope de tres, reversión, recompra, cierre, cancelación, otro restaurante y permisos. Dos conexiones reales a PostgreSQL dejan una atribución y un mérito. `acciones-referidos-ui` recorre invitar, aceptar y contar a 320, 390 y 1200 px, con respuestas perdidas, español e inglés.

**Errores encontrados y corregidos.** Quien entraba desde un enlace de invitación recibía un error 503 al participar, porque la base no admitía la etiqueta nueva `invitacion`. Se reprodujo con una prueba y se corrigió en las dos comprobaciones SQL. El bloque de la invitación estaba al final de la página. Ahora va antes que las bases cuando hay invitación.

**CI verificada.** Los 16 controles del commit pasan. Las dos comprobaciones de navegador pasan en Chromium y WebKit. [Artefacto temporal](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/actions/runs/52625257652/artifacts/18188517437), siete días. Las capturas de WebKit no se han revisado a la vista, porque la red de esta sesión no permite descargarlas.

**Rutas.** [commerce/acciones-referidos.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/commerce/acciones-referidos.mjs) · [server/acciones-referidos.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/server/acciones-referidos.mjs) · [accion-referido.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/accion-referido.mjs) · [studio-acciones-referidos.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/studio-acciones-referidos.mjs) · [commerce/acciones-ficha.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/commerce/acciones-ficha.mjs) · [server/commerce-http.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/server/commerce-http.mjs) · [supabase/candidates/acciones.sql](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/supabase/candidates/acciones.sql) · [tests/acciones-referidos.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/tests/acciones-referidos.mjs) · [tests/acciones-referidos-ui.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/tests/acciones-referidos-ui.mjs) · [tests/acciones-concurrencia.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/tests/acciones-concurrencia.mjs) · [tests/support/acciones-referidos.mjs](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/tests/support/acciones-referidos.mjs) · [.github/workflows/acciones.yml](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/a69d5d044229120f3ea50e350d41e0da19f207d4/.github/workflows/acciones.yml)

**Evidencias.** Datos ficticios. Invitar a [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-invitar-320.png), [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-invitar-390.png) y [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-invitar-1200.png) · aceptar a [320](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-aceptar-320.png), [390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-aceptar-390.png) y [1200 px](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-aceptar-1200.png) · [en inglés](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-en-390.png) · [ajuste en Studio](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-ajuste-390.png) · [recuento](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/referidos-recuento-390.png) · [vídeo de Studio](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/blob/462d451e45f31fb19d533f3617f5712542910140/docs/acciones/ar14/studio.webm).

**Pendiente para Juanma.** Aprobar con gestoría el texto de bases y privacidad de las invitaciones. Decidir qué hacer con las incidencias posteriores al cierre. Decidir si solo cuentan las compras por la web.
