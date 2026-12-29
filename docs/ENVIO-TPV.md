# Enviar al TPV los pedidos pagados en la web (29/12/2026)

**Estado: dormido.** En ensayo se enciende con `TPV_ENVIO_TEST=1`. En Producción, solo en el local que nombre la lista como `tpv-envio` ([`ENCENDIDO-POR-LOCAL.md`](ENCENDIDO-POR-LOCAL.md)), hoy vacía. Aunque se encienda allí, el ensayo no funciona en Producción: sin un TPV real la pantalla dice que no está conectado y no manda nada. La tabla es candidata (`supabase/candidates/pos_outbound.sql`): no está aplicada en ninguna base. No hay conexión con ningún TPV real: solo el ensayo `simulado`, que no sale del servidor ni emite tiques.

Food Studio no emite facturas. Le pasa el pedido al TPV del local, y es el TPV quien emite el tique.

## Cómo va

1. El banco confirma el cobro → el pedido entra en `pos_out` y se intenta enviar en ese momento.
2. Si el TPV no está, se reintenta a 1, 2, 5, 10 y 30 minutos, y luego cada hora. Tras un día avisa.
3. Cada devolución va aparte, detrás de su venta y contra el número de su tique.
4. En Studio → TPV del local, el dueño ve qué se ha enviado, qué espera y qué necesita que lo mire.

Lo pagado antes de encenderlo, o con el envío en pausa, no se manda.

## Por qué un pedido no sale dos veces

- Una fila por hecho: clave única (pedido, TPV, venta o devolución, acumulado devuelto).
- Dos procesos no cogen la misma fila, y uno que llega tarde no puede escribir encima.
- Si el TPV **no contesta**, no se sabe si creó el tique. Entonces:
  - si el TPV garantiza que repetir la misma clave no duplica (`idempotent`), se repite;
  - si se le puede preguntar (`find`), se pregunta antes;
  - si no puede ninguna de las dos, **no se repite**: queda en duda y decide una persona.

Límite honesto: si una persona dice «no está, enviar otra vez» y sí estaba, habrá dos tiques. Por eso la pantalla lo pide dos veces. Con `find`, un TPV que registre el tique más de un minuto tarde también podría duplicar: hay que comprobarlo con cada TPV.

## Qué se manda

Referencia del pedido, hora del cobro, recogida o reparto, líneas con el código del TPV, notas del menú, descuento, total y «pagado en la web». **No** se manda nombre, teléfono, correo ni dirección.

- La suma tiene que ser igual a lo cobrado. Si no cuadra, no se manda y avisa.
- El código sale de las parejas (`mapping.products`). Si un plato tiene dos códigos, o ninguno, se pregunta una vez y se guarda en `mapping.sends`.
- Menús, combos y el reparto necesitan su propio código en el TPV.

## Conectar un TPV real

Un adaptador en `ADAPTERS` (`server/pos-out.mjs`) con `send(job,{signal})` y, si el TPV lo permite, `find(clave)` o `idempotent:true`. `idempotent` solo se pone si el fabricante lo garantiza por escrito y se ha probado en su entorno de pruebas.

## Antes de encenderlo de verdad

- Saber qué TPV y qué versión usa el local.
- Programar la ronda (ver abajo). Hasta entonces los reintentos los empujan los cobros, la bandeja de cocina abierta y el botón «Enviar ahora». Con todo cerrado, esperan, y no sale ningún correo.
- Un remitente propio verificado en Resend (`RESEND_FROM`). Sin él, Resend solo entrega a la cuenta que lo creó.
- Confirmar con el TPV cómo quiere el descuento, el IVA del reparto y las devoluciones parciales.
- Que el TPV devuelva `orderRef` en su venta, para que cuente una vez (`docs/INTERFAZ-TPV-56.md`).
- Aplicar la tabla, con autorización expresa.

## La ronda: reintentos y correo con todo cerrado

Está hecha, pero **nadie la llama**: no hay nada programado. `GET /api/pos?ronda=1` con `Authorization: Bearer <CRON_SECRET>` (32 caracteres o más). Sin la clave responde 404.

- Pasa por los locales con el envío encendido, de uno en uno y empezando por el que lleva más sin mirar. Si se acaba el tiempo, los demás van primero en la siguiente.
- Reintenta lo que toque. Recoge también un cobro que no llegó a entrar en la cola.
- Escribe al dueño si un pedido necesita que lo mire, o si espera más de 30 minutos. Un aviso por problema y como mucho un correo por hora. Si el correo no sale, lo intenta en la siguiente.
- El correo lleva la referencia y el importe. Ningún dato del cliente.
- La respuesta solo lleva cuentas.

Para encenderla, con permiso de Juan: programarla con Vercel Schedules (`schedules` en `vercel.json`). Leído en su guía el 29/12/2026, sin probar aquí:

- En Producción nace activa. En ensayo nace parada y se puede activar un rato en una rama: se prueba ahí primero.
- El plan gratuito solo permite una vez cada 15 minutos, con hasta 15 de retraso. Los de pago, cada minuto. Hay que mirar qué plan tenemos.
- Vercel recomienda una función privada, sin dirección pública ni clave. Pide añadir el paquete `@vercel/schedules`. Es mejor que la ruta con `CRON_SECRET`: conviene cambiarlo al programarla.
- Vercel no repite una ronda que falla, y dos pueden coincidir. La cola ya lo aguanta: la siguiente ronda sigue, y dos a la vez no cogen el mismo local.

## Pruebas

`tests/tpv-envio.mjs` (reglas), `tests/tpv-envio-pg.mjs` (Postgres con un TPV que falla de varias formas; se cuentan sus tiques) y `tests/tpv-envio-ui.mjs` (pantalla en Chrome). Todo con datos ficticios.
