# Momentos en Studio y en la web de cada local (27/12/2026)

Orden de Juan (27/12 09:01): llevar La Persiana, Vaho, Pizarra Viva y La Cuenta al Revés al Studio, con los datos de cada restaurante y la pizarra cambiando desde el móvil del dueño. **Estado: dormido.** Lote 1 fusionado el 27/12 en #347. Lotes 2 y 3 (siete piezas más) en #352, en borrador, por orden de Juan del 27/12; Producción sigue igual. Las piezas en sí están en [`MOMENTOS.md`](MOMENTOS.md), [`MOMENTOS-LOTE-2.md`](MOMENTOS-LOTE-2.md) y [`MOMENTOS-LOTE-3.md`](MOMENTOS-LOTE-3.md).

## Qué hace el dueño
- **Studio › Momentos:** elige qué piezas enseña su web, ve cada una con SU proyecto y lee qué es suyo, qué pone la plataforma y qué falta.
- **La pizarra de hoy:** desde el móvil (`pizarra.html?local=<id>`, con enlace y QR en el Studio) o desde la propia pestaña. Entra con la cuenta del Studio. Vale para dueño, encargado y editor.
- Lo que cambia en la pizarra sale en la web en unos 15 segundos, sin publicar lo que tenga a medias en el Studio.

## De dónde sale cada dato
| Pieza | Dato del local | Si falta |
|---|---|---|
| La Persiana | Nombre, horario (escrito aquí o el de la primera sede de Pedido, con cierres y días especiales) y su foto de ambiente o portada | Sin horario no dice abierto ni cerrado. Sin foto propia, sala de la plataforma, y el Studio avisa de que no es la suya |
| Vaho | Platos de su carta con foto, elegidos por él o por las palabras de la ficha; coordenadas del local | Sin foto, el cristal no se enseña. Sin ubicación, escena de la estación, y lo dice |
| Pizarra Viva | El menú de hoy; si hoy no se ha escrito, el menú de siempre del proyecto | Sin ninguno, no hay pizarra. Un menú de ayer nunca se enseña hoy |
| La Cuenta al Revés | Platos activos, no agotados, con precio cerrado | Menos de tres: no se enseña. Lo que no suma se nombra |
| La Sobremesa al Revés | Nombre del local y hora a la que abre para cenar | Local solo de día: no se enseña. Sin horario usa las 20:30, el Studio avisa de que es un ejemplo y esa hora no pasa a la reserva. La mesa de las fotos es siempre de la plataforma |
| La Vela de tu Reserva | La reserva que el cliente acaba de hacer en la web | Sin reserva no hay vela. Con la reserva de demostración, la vela lo dice |
| Te Invito | Hasta ocho platos con foto y el horario, sin los días que la reserva cierra | Sin horario o sin fotos, no se enseña |
| La Última Croqueta | Un plato con «croqueta» en el nombre; cuántas trae la ración, si lo escribe | Sin croquetas en la carta, no se enseña. Sin número, no se dice ninguno |
| Mordisco | Una hamburguesa de carne de la carta | Sin ella no se enseña; una vegana o de pollo no vale, porque la foto es de carne |
| Antojo | Platos con foto cuya ficha dice crujiente, meloso, picante o fresco, o los que elija el dueño | Hacen falta dos texturas. El detalle es un trozo de la misma foto |
| Se Oye Rico | Pan, brasa y arroz de la carta, o los que elija el dueño | Sin foto propia, una de la plataforma |

**Lo que no es del local se dice.** Croqueta, Mordisco y las fotos de plataforma de Se Oye Rico llevan «Imagen orientativa» en la web, y el Studio lo explica al dueño. Los sonidos son grabaciones de la plataforma. Un plato agotado no sale en ninguna pieza nueva.

Alérgenos: siempre como los escribió el local o «pregunta en sala». La pizarra lo dice siempre.

## En la web
Persiana arriba (la portada queda oculta, no borrada; hay opción de dejar las dos). Vaho, Antojo y Pizarra antes de la carta; La Cuenta, La Croqueta, Mordisco y Se Oye Rico, después; Te Invito y La Sobremesa, antes de reservar. La Sobremesa puede abrir la web si no está La Persiana: nunca hay dos portadas. Los botones usan la reserva, la carta y el pedido que la web ya tiene. **La Cuenta no pasa todavía las personas ni los platos a la reserva**: el botón solo la abre. En la versión inglesa no se montan: están escritas en español.

- **Reserva:** La Sobremesa pasa el nombre y la hora; «mesa para dos» de Te Invito pasa el día, la hora y dos personas. Solo entra lo que la reserva ofrece; si algo no cabe, un aviso le dice al cliente qué elegir. El cliente revisa y envía allí.
- **Pedido:** si el local lo tiene encendido, los botones añaden el plato. Si no, en su lugar sale «Reservar mesa».
- **La invitación** va detrás de la `#` del enlace: no llega a ningún servidor ni se guarda. Quien la abre no ve el precio.
- **La Vela** guarda en ese navegador, hasta el día siguiente a la cena, el nombre de pila, el día, la hora, las personas y la referencia. Ni correo ni teléfono. Se anula con la misma anulación de la reserva; si no la acepta, la vela sigue encendida y lo dice.

### Límites que conviene saber
- La vela **no sigue al cliente a otro móvil** ni sabe si el restaurante cambia la reserva después. Para eso hace falta un enlace privado por reserva, que no existe.
- Cambiar la hora y avisar de un retraso no se ofrecen: la reserva no los recibe todavía desde la web.
- Si el local reserva por un enlace externo, el nombre y la hora no viajan.
- El motor de reservas gana un aviso interno en la página y dos funciones (`prefill` y `cancel`). Con Momentos dormido nadie las usa.

## Pizarra en vivo: servidor
- Tabla `restaurant_board` (candidata `supabase/candidates/restaurant_board.sql`): una fila por local, con el día y una revisión. El navegador no puede leerla ni escribirla.
- `POST /api/quotes {action:'pizarra'}`: el menú de hoy, solo si el local tiene web publicada. `POST /api/kitchen {action:'pizarra-leer'|'pizarra-guardar'}`: con sesión y rol.
- Repetir un guardado no crea otra revisión. Si otra persona cambió antes, avisa (409) y deja elegir. Sin red o con la sesión caducada, lo escrito sigue en pantalla.
- La web pregunta cada 15 s, solo con la pizarra a la vista y la pestaña abierta; si falla, cada 60 s y se queda lo que había.

## Interruptor
`HEROES_WOW_TEST=1`, solo en la Preview de esta rama. En Producción las tres rutas responden 404 aunque la variable exista. Sin ninguna pieza puesta, la web no descarga ni pregunta nada.

## Ensayo
La tabla está aplicada **solo en la base de ensayo**, no en Producción. Allí hay un local ficticio, «Casa Lola (ensayo Momentos)», con carta, horario y precios inventados. Para encender Momentos en Producción hará falta, con orden de Juan: aplicar la candidata en la base de Producción y cambiar el interruptor.

## Pruebas
- `tests/momentos-pizarra-pg.mjs`: 9, con la candidata sobre las migraciones reales (permisos, roles, conflicto, día en la hora del local, Producción dormida).
- `tests/momentos-studio-e2e.mjs`: 105, en trece partes. A las siete del lote 1 se suman lotes, hambre, noche, cita, movil2 y estudio2.
- `tests/momentos-e2e.mjs`: las 26 del lote 1.
- Repasado además en WebKit, el motor de Safari, en 390 y 1440 px. **No comprobado en un iPhone o Android reales, ni en Firefox.**
