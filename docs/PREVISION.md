# Cuánta gente se espera (F59)

**Estado (2/1/2027): en borrador y dormida, con la llave `PREVISION_TEST`.** No sale en la web. Su base no está aplicada. Solo lee: no guarda ni envía nada.

En el Studio: **El día a día › Reservas › Cuánta gente**. En el móvil: **Servicio › Cuánta gente se espera**. Ensayo con datos ficticios: `prevision-ensayo.html`.

## Qué hace

- Los próximos siete días, con una barra: lo ya reservado y lo que suele llegar después.
- El día elegido, sobre la mesa: un plato por persona. Entero, reservado; a trazos, por llegar. Si son muchas, cada plato son varias y se dice.
- **De dónde sale**: los días que se han mirado, cuántas había reservadas a esas alturas y cuántas vinieron.
- **¿Acierta?**: lo que habría dicho la víspera en los últimos siete días y los que vinieron de verdad.

## Cómo se hace la cuenta

No hay inteligencia artificial. Es una cuenta que se puede repetir a mano.

1. Se miran los ocho últimos días iguales: para un viernes, ocho viernes. Mediodía con mediodía y noche con noche.
2. De cada uno: cuánta gente había apuntada **a estas alturas** y cuánta vino al final.
3. Lo esperado es lo que hay reservado hoy más la diferencia de en medio (la mediana). Puede bajar si se suelen caer.
4. El «de… a…» es el día más flojo y el más fuerte de los que se han mirado.

**Cuándo calla.** Con menos de tres días buenos no calcula: enseña lo reservado y lo dice. Un día con reservas sin marcar si vinieron no cuenta, y también se dice.

**Lo que no sabe.** Fiestas, partidos, lluvia. Tampoco la gente que entra sin reserva, si no se apunta en el libro. Los pedidos para llevar van aparte; los de las mesas no se suman, para no contar dos veces.

Con varios locales, los suma todos.

## Quién lo ve

Dueño, encargado, cocina y atención. El editor no. Son sumas: no viaja ningún nombre, teléfono ni nota.

## Piezas

- `commerce/prevision.mjs`: las cuentas.
- `server/prevision.mjs`: `prevision`, en `/api/kitchen`.
- `studio-prevision.mjs` y `prevision-en.mjs`: la pantalla.
- `supabase/candidates/restaurant_forecast.sql`: **candidata, sin aplicar**. Una función de solo lectura. Va después de `restaurant_reservations.sql`.

**Pruebas:** `tests/prevision-pg.mjs` y `tests/prevision-e2e.mjs`.

**Sin probar con datos reales.** El acierto de un local de verdad no se conoce hasta que tenga varias semanas de libro.
