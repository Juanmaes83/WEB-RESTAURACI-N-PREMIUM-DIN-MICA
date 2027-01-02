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
- `tests/locales-e2e.mjs`: de 320 a 1280 px, español e inglés, letra ancha, teclado, sin red y la entrada del Studio. Arreglada el 2/1/2027 para Firefox (un redondeo de posición no es moverse) y para Safari (el foco se comprueba con teclado, porque allí el ratón no lo da). En la del brindis, las cuentas dejaban 4 segundos para abrir la página y un Mac cargado tarda 7: ahora dejan de 10 a 20. El producto no cambia: sin cambio visual.
- `tests/studio-movil-e2e.mjs locales`: la entrada del móvil.
- Sin probar: una cuenta real con varios locales y un móvil de verdad.

### Studio legible, en local (2/1/2027)

`tests/studio-legible-e2e.mjs`, en Chromium, sobre el código de `eac8fd63`, partida en nueve trozos. **14 de 14 en verde.** Sin cambio visual: esta prueba no cambia nada, así que no lleva capturas.

| Trozo | Qué mira | Resultado |
|---|---|---|
| `reglas` | Apagado no descarga nada, la web no cambia, lo que escribes no se toca y no trabaja de más | 6 de 6 |
| `1440` y `1440b` | Todo se lee y se pulsa, en 165 pantallas | 2 de 2 |
| `390` y `390b` | Lo mismo, en el móvil | 2 de 2 |
| `320` y `320b` | Lo mismo, en el móvil más estrecho | 2 de 2 |
| `ingles` | Los textos largos en inglés, a 320 px | 1 de 1 |
| `antiguo` | Con el menú de antes | 1 de 1 |

## Arreglos que viven solo aquí

La pila #542 a #546 está en verde, pero **no lleva estos arreglos**. Si se fusiona sin F54, los errores siguen ahí. Cada arreglo está una sola vez, en una sola cabeza.

| Error | Causa | Arreglo | Cómo se demuestra |
|---|---|---|---|
| «Pagar completo» se queda sin horas | `commerce/locations.mjs` cortaba en 48 horas en total, no por día | `d5ef1dc0` | La prueba de pagar completo con muchas horas |
| «Quitar» no hace nada en seis paneles del Studio | El aviso de cambio repintaba el panel entre apretar y soltar | `1831a2b3` y `eac8fd63` (`app-v4.js`) | `tests/studio-quitar-e2e.mjs` |
| «Agotar» pierde el toque en la bandeja | La bandeja se repinta sola con el dedo puesto | `eac8fd63` (`studio-kitchen.mjs`) | `tests/agotar-al-momento-e2e.mjs`: falla sin el arreglo |
| «La casa abierta» falla en un Mac cargado | Error de la prueba: comparaba el fotograma anterior | `eac8fd63` | Pide el fotograma otra vez y exige lo mismo |
