# Vista desde la mesa (F63)

El cliente ve lo que verá sentado, antes de reservar. Dormida salvo `VISTA_MESA_TEST`.

## Qué hace

- En la ficha de una mesa, al reservar, la foto gana el botón «Siéntate y mira». También sale en las salas de «Tu local desde arriba» que tienen mesas con foto.
- La foto ocupa la pantalla. Se gira la cabeza arrastrando, con los botones o con las flechas. Se cambia de mesa con las fotos de abajo.
- «Reservar esta mesa» deja esa mesa elegida en la reserva de siempre. No reserva sola.

## De dónde salen las fotos

De Reservas: cada mesa ya podía tener «foto desde la mesa» en el Studio. No hay fotos nuevas que subir ni tabla nueva.
Una mesa sin foto no sale. Si ninguna tiene, no se descarga nada. Una foto de demostración lo dice.

## Lo que no hace

- No es una foto de 360 grados: se mira hasta donde llega la foto. Una foto ancha da más vista.
- En una web de verdad no hay botón de noche: cada mesa guarda una sola foto. En el ensayo sí, porque hay dos.
- No dice si la mesa está libre. Eso lo dice la reserva, al volver.

## Piezas

`vista-mesa.js` (la vista), `vista-mesa-web.js` (la une a la web), `vista-mesa.css`, `vista-mesa-ensayo.html` (local inventado). La carga `class4-runtime-guard.js`.

## Pruebas

`tests/vista-mesa-e2e.mjs`: `mesa`, `medidas` y `web`. La parte `web` solo va en Chromium. En un móvil de verdad, sin probar.
