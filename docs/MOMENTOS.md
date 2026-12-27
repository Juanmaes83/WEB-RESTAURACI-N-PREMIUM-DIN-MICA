# Momentos · lote 1 (27/12/2026)

Cuatro piezas nuevas que Juan aprobó construir el 27/12 («Adelante») de la lista `IDEAS-MOTION-27-12.md`.
**Estado: en main desde el 27/12 (#345, `4a54f55`), dormido en Producción.** Auditoría de Muse: apta 11/11 (08:44). OK visual de Juan a las cuatro piezas (08:40) y OK de fusión (08:44). El paso a Studio y a la web de cada local está en [`MOMENTOS-EN-STUDIO.md`](MOMENTOS-EN-STUDIO.md).

| Pieza | Qué hace | Dato real que usa | Si falta el dato |
|---|---|---|---|
| **La Persiana** (`Momentos.persiana`) | La persiana del local sube con el scroll y enciende la sala. Cerrado: cede un palmo, sale luz y un cartel dice cuándo abre | Horario del local en su zona horaria, con madrugada y días cerrados | No dice ni abierto ni cerrado |
| **Vaho** (`Momentos.vaho`) | Cristal empañado con el plato detrás. Se limpia con el dedo, gotea y se vuelve a empañar | Previsión de MET Norway (la misma pieza que usa Reservas) | Escena de la estación, y lo dice |
| **Pizarra Viva** (`Momentos.pizarra`) | Una mano escribe el menú con tiza. Al cambiarlo, un trapo borra solo ese renglón y se reescribe. Agotado: se tacha | Menú del día | Solo se pintan los renglones con texto |
| **La Cuenta al Revés** (`Momentos.cuenta`) | Cuántos sois y cuánto queréis gastar: los platos llegan a la mesa hasta cuadrar | Precios cerrados de la carta | Lo que no tiene precio cerrado (64 €/kg, «Consultar») no suma y se nombra |

## Reglas que cumplen
- **Precios:** la cuenta nunca supera lo indicado y la suma siempre coincide. Si el dinero llega, cada persona tiene su plato principal; si no llega, se dice.
- **Alérgenos:** se enseñan como los escribió el local o «pregunta en sala». La mesa sugerida avisa de que no tiene en cuenta alergias.
- **Scroll:** nada lo secuestra. La persiana sigue el scroll normal y sobre el cristal se puede bajar con el dedo.
- **Movimiento reducido:** persiana abierta, pizarra escrita y platos puestos, sin animación.
- **Privacidad:** a MET Norway solo van las coordenadas del local. No se pide la ubicación del cliente.
- **Imágenes:** 14 fotos hiperrealistas propias en `assets/momentos/` (`PROVENANCE.md`), ya en la biblioteca (familia `motor-momentos`, 595 imágenes en total).

## Archivos
- `momentos-datos.js`: horario, tiempo, menú y cuenta, sin pantalla. `momentos.js`: Persiana y Vaho. `momentos-mesa.js`: Pizarra y Cuenta. `momentos.css`.
- `momentos.html`: página de ensayo. `?hora=abierto|cerrado`, `?tiempo=lluvia|frio|templado|calor`, `?pieza=persiana|vaho|pizarra|cuenta`, `?nombre=`.
- `tests/momentos-e2e.mjs`: 26 comprobaciones. `.github/workflows/momentos.yml`.

## Interruptor
El de los heroes WOW: `HEROES_WOW_TEST=1`, solo en la Preview de esta rama. En Producción responde siempre apagado. La variable se borró al fusionar: para volver a enseñarlo hay que crearla en la Preview de otra rama.

## Lo que todavía no hace
- **El cambio de la Pizarra solo viaja entre pestañas del mismo navegador.** Que el dueño la cambie desde su móvil y lo vea cada cliente necesita servidor: va en el paso a Studio.
- No está en Studio: los datos de la página son ficticios.
- Los botones de reservar y pedir no envían nada.
- Comprobado en Chrome y en WebKit (el motor de Safari) en ordenador. **No comprobado en un iPhone o Android reales**, ni en Firefox.

## Detalle técnico
Chrome recorta un lienzo WebGL si tiene encima una barra fija totalmente opaca. La barra de la página de ensayo va al 97 %. Hay que recordarlo al llevar Vaho a la web de un local.
