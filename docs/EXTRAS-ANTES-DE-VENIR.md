# Extras antes de venir (F42)

1 de enero de 2027. **Dormido** con `EXTRAS_RESERVA_TEST` (módulo `extras-reserva`). Necesita encendidas las reservas de la web (`reservas-publicas`). Ensayo con datos ficticios: `extras-ensayo.html`.

**La promesa:** el cliente añade una tarta o un vino a su reserva, sin cobro real.

## Qué ve el cliente

En la página de su reserva, debajo de ella: su mesa vista desde arriba, puesta para los que son. Lo que elige aparece servido encima, con la foto de la carta.

- Elige cantidades y puede pedir que ponga algo: «Feliz cumpleaños, Ana».
- Ve el precio. **Se paga en el restaurante, con la cuenta.** Aquí no se cobra.
- Lo cambia o lo quita hasta el plazo del local, mientras no esté preparado.
- Si no se ha guardado, se le dice. Lo elegido no se pierde al cambiar de idioma ni al pulsar «Comprobar de nuevo».

## Qué ve el restaurante

En «Día a día › Reservas», y en el móvil en «Servicio»:

- Por días, cuánto hay que preparar y la tarjeta de cada mesa. Lo que no está confirmado no suma.
- «Ya está preparado» cierra los cambios del cliente. Se puede deshacer.
- El dueño y el encargado eligen qué se ofrece (hasta 24 cosas de la carta) y el plazo: hasta la hora, 3, 24 o 48 horas antes. Cocina y atención ven y marcan, pero no cambian eso.
- En «Mesa al llegar» (F23), los extras salen junto a la nota de quien llega.

## Cómo está hecho

- Reglas: `commerce/extras.mjs`. Servidor: `server/extras.mjs`, por `/api/quotes` (`extras`, `extras-guarda`) y `/api/kitchen` (`extras`, `extras-listo`, `extras-ajustes`). Sin funciones nuevas de Vercel.
- El cliente entra con la clave con la que pidió su mesa. Solo ve su reserva, sin teléfono ni correo.
- El nombre y el precio los pone el servidor desde la carta publicada. Si el precio ha cambiado, no se guarda: se enseña el nuevo y decide otra vez. Lo guardado conserva el precio de ese momento.
- Base: `supabase/candidates/restaurant_reservation_extras.sql` (**por aplicar**): dos tablas. El navegador no llega a ellas.
- Lo que pidió que pusiera se borra al cancelar, terminar o no venir, como el contacto.

## Lo que no hace

- No cobra, ni deja señal, ni lo pasa a la cuenta o al TPV: lo suma quien cobra.
- No avisa a nadie. El local lo ve al abrir el Studio; el cliente, al volver a su página.
- No ofrece platos con tamaños u opciones que elegir.
- No descuenta existencias de la bodega.
- Solo para reservas hechas desde la web: las del teléfono no tienen página de cliente.

## Pruebas

`extras-pg` (reglas, base, servidor y «Mesa al llegar») y `extras-e2e` (página, reserva de verdad en memoria y Studio).
