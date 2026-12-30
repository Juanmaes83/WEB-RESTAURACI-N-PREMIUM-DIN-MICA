# Los socios del QR suman visitas (C38)

30/12/2026. **Dormido**: hacen falta `SELLOS_TEST` y `CLUB_ALTA_QR_TEST`, y ninguna se enciende en Producción. No hay llave nueva. La tabla, `supabase/candidates/club_qr_visits.sql`, está probada en una base de mentira y **sin aplicar**.

## Qué hace

- **Quien se une al club con el QR** ve al momento «Ver mi tarjeta de sellos». La abre sin correo ni contraseña: este móvil guarda su código.
- **En el local** enseña su código y le ponen el sello con el mismo lector de siempre. La visita sube sola en su pantalla. El premio también se le entrega ahí.
- **Si entra en «Mi cuenta»**, se le ofrece pasar esas visitas a la cuenta. Hay que pulsarlo, porque un móvil puede ser de dos personas. Un mismo día no cuenta dos veces.
- **Puede salir del club** desde su tarjeta. Se borran su nombre, su contacto y sus sellos.
- **«Marcado a Fuego»** deja de ser vista previa si el local tiene la tarjeta de sellos. La ve quien ya tiene sellos, con sus visitas de verdad. El premio y el número son los de la tarjeta.

## Puntos y visitas, sin confundirlos

- **Visitas (sellos):** las suma cualquier socio, con cuenta o sin ella.
- **Puntos:** salen de los pedidos de la web, y los pedidos van con la cuenta. Un socio del QR empieza a sumar puntos **cuando entra en su cuenta**. La pantalla lo dice así.

## Seguridad

- El código que se enseña lo firma el servidor, vale 5 minutos y lleva otra firma que el de una cuenta. No sirve en otro local ni en los juegos del club.
- El lector solo ve el nombre de pila y los sellos.
- Un socio que ya pasó sus visitas no puede pasarlas a otra cuenta, y su código deja de enseñar nada.
- Al borrar la cuenta se borran también sus fichas de socio.
- Quien tenga el código de socio de un móvil puede ver esa tarjeta y salir del club. El código tiene 12 cifras y letras al azar, y solo se enseña a su dueño.

## Lo que se guarda en el móvil

`club-qr:<local>`, el código de socio (ya existía). `club-qr-marcas:<local>`, hasta qué día se ha marcado en «Marcado a Fuego». Las dos están declaradas en la página de cookies, en borrador.

## Límites

- La tabla de «Marcado a Fuego» tiene sitio para 10 marcas. Si la tarjeta pide 11 o 12, no se enseña y el Studio lo avisa.
- «Marcado a Fuego» está solo en español, como el resto de Momentos.
- Los socios sin cuenta todavía no salen en «Clientes que vuelven».
- Si alguien borra los datos de su navegador sin haber pasado las visitas a su cuenta, las pierde.

## Antes de encenderlo

1. El texto legal del alta del club (M16), con el abogado.
2. El sí de Juan para aplicar `club_qr_join.sql` y, detrás, `club_qr_visits.sql`.
3. Una prueba en un local con un móvil de verdad.

## Archivos y pruebas

`socio-qr.mjs` (pantallas del socio) · `server/sellos.mjs` (los dos libros) · `commerce/sellos.mjs` · `momentos-web.js` y `momentos-local.js` («Marcado a Fuego») · `sellos-ensayo.html?socio=1` y `?socio=2` (ensayo con datos inventados).

`node tests/socios-qr.mjs` · `tests/sellos-e2e.mjs socio` · `tests/momentos-studio-e2e.mjs fuego5` · `tests/m06-alta-qr-ui.mjs`
