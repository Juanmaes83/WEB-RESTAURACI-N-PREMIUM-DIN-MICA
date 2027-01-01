# Mesa al llegar (F23)

1 de enero de 2027. **Dormido** con `MESA_AL_LLEGAR_TEST` (módulo `mesa-al-llegar`). Ensayo con datos ficticios: `llegada-ensayo.html`.

**La promesa:** al llegar una reserva se le da mesa, y se ve ocupada.

## Qué se ve

La sala desde arriba, con el plano del local. Mesa con gente: mantel y vela encendida, con los minutos que llevan. Mesa libre: madera y vela apagada. Si otra reserva la espera en menos de 90 minutos, pone su hora.

1. Se toca a quien llega: una reserva de hoy, alguien de la lista de espera o «Llegan sin reserva».
2. Se iluminan las mesas donde cabe y se marca una: la que ya tenía o la libre más justa.
3. «Sentar en Mesa 4». Se puede tocar otra mesa antes.

Al tocar una mesa con gente se puede cambiar de mesa o decir que ha quedado libre.

- Si la mesa la espera otra reserva pronto, se dice cuál. Si se da igualmente, esa reserva sigue en el libro, sin mesa puesta.
- Si no caben, se avisa, pero la persona decide: se pueden juntar mesas.
- Una mesa con gente, u ofrecida a otra persona de la espera, no se puede dar.
- Sin plano valen las mesas con QR. Con plano, las que solo tienen QR van debajo.
- Está en «Día a día › Reservas › Mesa al llegar» (dueño y encargado) y en el móvil, «Servicio» (también atención). Cocina no la ve.

## Cómo está hecho

- Reglas: `commerce/llegada.mjs`. Servidor: `server/llegada.mjs`, por `/api/kitchen` (`llegada`, `llegada-sentar`, `llegada-libre`). Sin funciones nuevas de Vercel.
- Base: `supabase/candidates/restaurant_table_arrival.sql` (**por aplicar**). Son funciones: no crea tablas. Escribe en el libro de reservas y en la lista de espera que ya existen, con un cerrojo por local para que dos personas no den la misma mesa.
- El día de servicio acaba a las 6 de la mañana, como en «Cerrar el turno».
- La pantalla se repasa cada 20 segundos mientras se mira. No guarda nada en el navegador.

## Lo que no hace

- No avisa a nadie ni cobra. La mesa no se libera sola al pagar: lo dice una persona.
- No junta mesas: un grupo sentado en dos ocupa solo la que se elige.
- El libro es uno por local: con varias sedes, las mesas salen juntas.

## Pruebas

`llegada-pg` (base y servidor), `llegada-e2e` (página y Studio) y una parte de `studio-movil-e2e` (el móvil de atención, y que cocina no la ve).
