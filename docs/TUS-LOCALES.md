# Tus locales (F54)

**Estado (2/1/2027): en borrador y dormida, con la llave `LOCALES_TEST`.** No sale en la web. Su base no está aplicada.

Sale **al entrar en el Studio**, encima de «Tus restaurantes», y en el móvil al elegir local. Solo para quien es dueño de dos locales o más. Ensayo con datos ficticios: `locales-ensayo.html`.

## Qué hace

Una calle: cada local es su fachada, con el toldo del color de su marca. Si está abierto, hay luz dentro.

- **Quién te necesita, arriba del todo**: mesas que llaman y cuánto llevan, pedidos que van tarde y reservas por confirmar.
- **Abierto o cerrado**, con hasta cuándo o cuándo abre. Cada local con su horario y su zona horaria.
- **Hoy**: personas con reserva, cuántas faltan, la próxima llegada y los pedidos en marcha.
- **Los próximos siete días**, lado a lado. Cada local tiene su propia escala.
- Si la web no está publicada o hay cambios sin publicar, lo dice sin alarmar.
- Un botón abre ese local. La lista de siempre sigue debajo, igual.

Se mira solo cada minuto. Si se cae la red, lo de antes sigue y dice de qué hora es. Si al entrar tarda, sale debajo de la lista para no moverla.

## Sin mezclar

- **Nunca se suma un local con otro.**
- **Los locales salen de la cuenta**, no de lo que pida la página. La base vuelve a comprobar que son suyos.
- Un local sin la llave no sale, y se dice cuántos faltan.
- No viaja ni un nombre, ni un teléfono, ni una nota, ni un euro.

## Quién puede

Solo el dueño, y solo los suyos. Encargado, cocina, atención y editor no ven nada nuevo, aunque trabajen en dos locales.

## Piezas

- `commerce/locales.mjs`: abierto o cerrado, avisos y los siete días.
- `server/locales.mjs`: `locales`, en `/api/kitchen`.
- `studio-locales.mjs` y `locales-en.mjs`: la pantalla.
- `supabase/candidates/restaurant_venues.sql`: **candidata, sin aplicar**. Solo lee; no crea tablas. Necesita las de reservas, pedidos y avisos de mesa.

## Límites

- Hasta 24 locales.
- El dinero sigue en «Tu semana» de cada local.
- «Hoy» lo marca la primera sede de cada local.
- No avisa fuera del Studio.
- No cambia nada: para hacer algo hay que abrir el local.
- El equipo no tiene esta vista. Habría que decidir qué ve cada papel.

## Pruebas

- `tests/locales-pg.mjs`: horarios, base en memoria, otro dueño, papeles, llave por local, madrugada y carta rota.
- `tests/locales-e2e.mjs`: de 320 a 1280 px, español e inglés, letra ancha, teclado, sin red y la entrada del Studio.
- `tests/studio-movil-e2e.mjs locales`: la entrada del móvil.
- Sin probar: una cuenta real con varios locales y un móvil de verdad.
