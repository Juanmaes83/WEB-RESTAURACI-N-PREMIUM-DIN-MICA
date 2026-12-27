# Momentos en Studio y en la web de cada local (27/12/2026)

Orden de Juan (27/12 09:01): llevar La Persiana, Vaho, Pizarra Viva y La Cuenta al Revés al Studio, con los datos de cada restaurante y la pizarra cambiando desde el móvil del dueño. **Estado: dormido.** Se ve solo en la Preview de la rama `momentos/studio`; Producción sigue igual. Las piezas en sí están en [`MOMENTOS.md`](MOMENTOS.md).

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

Alérgenos: siempre como los escribió el local o «pregunta en sala». La pizarra lo dice siempre.

## En la web
Persiana arriba (la portada queda oculta, no borrada; hay opción de dejar las dos), Vaho y Pizarra antes de la carta, La Cuenta después. Los botones usan la reserva, la carta y el pedido que la web ya tiene. **La Cuenta no pasa todavía las personas ni los platos a la reserva**: el botón solo la abre. En la versión inglesa no se montan: están escritas en español.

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
- `tests/momentos-studio-e2e.mjs`: 51, en siete partes (datos, dormida, publica, movil, viva, estudio, dueno).
- `tests/momentos-e2e.mjs`: las 26 del lote 1.
- Repasado además en WebKit, el motor de Safari, en 390 y 1440 px. **No comprobado en un iPhone o Android reales, ni en Firefox.**
