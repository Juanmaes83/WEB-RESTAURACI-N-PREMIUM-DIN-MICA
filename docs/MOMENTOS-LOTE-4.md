# Momentos · lote 4: «Las horas y los grupos»

27/12/2026. Cuarto lote de las 23 ideas de [`IDEAS-MOTION-27-12.md`](IDEAS-MOTION-27-12.md). **Dormido:** solo se enciende con `HEROES_WOW_TEST=1` y nunca en Producción. Fusionado en #354 (`f51b56c`) con la auditoría de Muse y el OK visual de Juan del 27/12.

Página de ensayo: `momentos-horas.html` (`noindex`, datos ficticios). Los botones no envían nada. `?hora=21:00` enseña la página a esa hora y `?pieza=horas|mantel|cuantos` enseña una sola pieza.

## Las tres piezas

**Las Horas de la Casa.** Un reloj antiguo en la pared del local, en grande. Se mueve la aguja y pasa el día: cambian la luz, lo que hay en la mesa, los platos y las mesas libres. El botón ya lleva la hora: «Reservar a las 14:00». Si no quedan mesas, ofrece la siguiente hora que sí tiene; si la cocina descansa, dice a qué hora vuelve.

**Tirón de Mantel.** El truco del mago. Se tira del mantel de mediodía y debajo está el de la noche: los platos tiemblan y se quedan donde estaban, la vela se enciende y la carta es la otra, con sus precios. Empieza con la carta que toca a esa hora.

**¿Cuántos Sois?** Se dice un número, de 2 a 200, y aparecen exactamente esas sillas. La cámara se aleja, la sala cambia (comedor, salón, jardín) y el menú de grupo suma. Hasta el tope que ponga el local se reserva; por encima, se pide presupuesto.

## Reglas que cumple

- Horas, platos, precios, aforos y menús son datos del local y texto de verdad. Lo que falta se calla: sin dato de mesas de esa hora no se dice cuántas quedan; sin aforo no se promete sala; «desde 38 €» no se multiplica.
- El total del menú de grupo solo sale con precio cerrado y mínimo cumplido, y dice que el precio final lo confirma el restaurante.
- La reserva se ofrece a la siguiente media hora, nunca a una ya pasada.
- No atrapa el scroll: el reloj se coge por la esfera y el mantel se tira de lado.
- Todo funciona con teclado, con movimiento reducido y sin WebGL. Si falla una foto, el texto y los botones siguen ahí.
- Los alérgenos de la página son de ejemplo. En un local real los revisa una persona.

## Fotos: hiperrealistas y en la biblioteca

Regla de Juan (27/12): **hiperrealismo fotográfico en todo, nada de dibujos.** `assets/biblioteca/momentos-horas-grupos/` guarda 25 fotos nuevas (Higgsfield, GPT Image 2) con encargo, trabajo y huella en `PROVENANCE.json`: las cinco horas en horizontal y vertical, las agujas, los dos manteles, los objetos vistos desde arriba y los suelos. Las cinco horas salen de la misma toma: mismo reloj, misma mesa, distinta luz. `suelo-salon-v1` y `suelo-jardin-v1` son variantes que no usa ninguna pieza. Se descartó un vaso de agua con el fondo mal resuelto. `catalogo.json` pasa a 675 imágenes.

La merluza, las gambas, el pan, la copa y el tablero de la mesa ya estaban en la plataforma.

## Pruebas

`node tests/momentos-horas-e2e.mjs`: 17 comprobaciones por bloques (`datos`, `dormido`, `horas`, `mantel`, `cuantos`), a 1280, 390 y 360 px. En CI corren en `momentos.yml`. Mirado además en WebKit (motor de Safari) a 390 y 360. Al probar salió y se corrigió un fallo: después de escribir el número, el primer clic en el botón se perdía.

## Lo que falta

- **En el Studio y en la web de cada local:** construido en #356, borrador y dormido. Qué sale de cada local, en [`MOMENTOS-EN-STUDIO.md`](MOMENTOS-EN-STUDIO.md). Al integrarlo se corrigieron tres cosas de las piezas: en el móvil, al cambiar de hora, de carta o de grupo, la página ya no salta (en Safari se desplazaba hasta 204 px; se vio en la Preview y tiene prueba); en el móvil la foto llega hasta arriba, sin franja vacía bajo la cabecera, y el Tirón no se da por listo hasta tener pintados todos los platos.
- Las mesas libres son un dato de ejemplo: aún no están conectadas a las reservas del local.
- Un local real necesita su propia foto por momento del día, con el reloj y sin agujas.
- Sin probar en iPhone y Android de verdad, ni en Firefox.
