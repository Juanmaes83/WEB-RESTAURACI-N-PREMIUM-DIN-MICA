# Cerrar el turno (F24)

1 de enero de 2027. **Dormido** con `CIERRE_TURNO_TEST` (módulo `cierre-turno`). Ensayo con datos ficticios: `cierre-ensayo.html`.

**La promesa:** al cerrar no queda nada abierto sin decidir.

## Qué ve el encargado

La casa de noche, con cinco salas encendidas. Cada sala es un grupo y se apaga cuando no queda nada por decidir en él:

| Sala | Qué junta | Qué se puede decidir |
|---|---|---|
| Cocina | Pedidos sin terminar | Entregado, servido o recogido · Para mañana |
| Comedor | Reservas de hoy y de días pasados | Vinieron · No vinieron (o cancelarla, si no estaba confirmada) · Para mañana |
| Barra | Mesas que llaman o piden la cuenta | Atendida · Para mañana |
| Terraza | Lista de espera | Se sentaron (con mesa ofrecida) · Se fueron · Para mañana |
| Mesa larga | Tareas de cierre de «Turnos y averías» | Hecha (con nota si pide prueba) · Para mañana |

- «Para mañana» pide una nota corta. Al día siguiente sale junto a lo que siga abierto.
- Se puede cambiar de idea: **nada se guarda hasta «Cerrar el turno»**, y entonces se aplica todo o nada.
- Si entra algo mientras se cierra, no se cierra: se señala lo nuevo y lo demás sigue decidido.
- Está en el Studio, «Día a día › Turnos y averías › Cerrar el turno», y en el móvil, «Servicio». Lo usan el dueño y el encargado.

## Cómo está hecho

- Reglas: `commerce/cierre.mjs`. Servidor: `server/cierre.mjs`, por `/api/kitchen` (`cierre`, `cierre-cerrar`). Sin funciones nuevas de Vercel.
- Base: `supabase/candidates/restaurant_shift_close.sql` (**por aplicar**). Guarda cada cierre sin nombres ni importes, 180 días.
- El día de servicio acaba a las 6 de la mañana. Se pide decidir lo que toca hasta dentro de una hora; lo posterior solo se cuenta.
- Lo decidido a medias vive en esa pestaña del navegador (`fs-cierre:*`) y se borra al cerrar.

## Lo que no hace

- No cancela pedidos ni devuelve dinero: eso sigue en «Pedidos y cobros».
- No avisa a ningún cliente ni pide opinión.
- No cuadra la caja: «Caja cuadrada» es una tarea que marca una persona.
- Un encargado con varias sedes cierra la primera.

## Pruebas

`cierre-pg` (base y servidor), `cierre-e2e` (página y Studio) y una parte de `studio-movil-e2e` (móvil del encargado, y que cocina no lo ve).
