# El recordatorio antes de venir (C7)

30/12/2026. **Dormido**: necesita `RECORDATORIO_TEST` y también las reservas de la web (`RESERVAS_PUBLICAS_TEST`). Dormido, la página de reservas y el Studio hacen lo mismo que antes.

**No envía nada.** Dice qué mensaje saldría, a qué reserva y cuándo. Ni el servidor llama a nadie ni la base le da el teléfono o el correo.

## Qué hace

- **El dueño**, en Reservas, «Reservas desde la web», lo enciende y elige cuándo: el día antes, dos días antes o tres horas antes. Ve el mensaje y los recordatorios que esperan.
- Al **confirmar** una reserva se prepara su recordatorio. Una pendiente no tiene.
- Si la reserva se **cancela**, se sienta o no viene, el recordatorio **se quita en ese momento**. Lo hace la base, no la pantalla.
- **El cliente** puede cancelar su reserva en la misma página donde la pidió. Se le pregunta antes. La mesa queda libre.

## Las reglas

- Un recordatorio por reserva.
- Nunca entre las 22:00 y las 10:00: se adelanta a las 20:00. Si esa hora ya pasó, no se prepara.
- Solo para reservas hechas en la página, que son las que dejan un contacto y su permiso. Las apuntadas a mano no lo dejan.
- El mensaje va en español e inglés: la reserva no guarda en qué idioma se pidió.
- El contacto se sigue borrando al acabar la reserva. El recordatorio no lo copia.
- Al llegar su hora queda como «Habría salido. No se ha enviado».

La señal por no presentarse es otra pieza y también está simulada: [`C06-PREPAGO-REGLAS.md`](C06-PREPAGO-REGLAS.md).

## Dónde está

| Parte | Archivo |
|---|---|
| Qué dice y cuándo | `commerce/recordatorio.mjs` |
| Servidor | `server/recordatorio.mjs` |
| Studio | `studio-recordatorio.mjs` |
| Cancelar, para el cliente | `reservar.mjs` |
| Tabla (sin aplicar en ninguna base) | `supabase/candidates/reservation_reminders.sql` |
| Pruebas | `tests/recordatorio.mjs` y `tests/recordatorio-e2e.mjs` |

## Antes de enviar de verdad

1. Decidir el canal con Juan: correo, SMS o WhatsApp oficial. Tiene coste y es un envío real.
2. Aplicar las tablas en la base de ensayo (J3).
3. Una tarea que mire cada pocos minutos qué toca. Hoy se apunta al abrir el Studio.
4. Un enlace propio en el mensaje, para poder cancelar desde otro aparato. Hoy se cancela solo desde el navegador donde se reservó.
5. El texto de privacidad (M16).

## Sin probar

Un móvil de verdad y una base de Supabase de verdad.
