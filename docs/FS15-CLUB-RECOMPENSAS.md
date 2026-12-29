# FS15 · Club y recompensas (modelo)

> **29/12:** la tarjeta de sellos usa este mismo libro, con el programa `sellos`. Ver `docs/TARJETA-DE-SELLOS.md`.

**Estado (17/12): libro de puntos en el servidor con las reglas v1 del propietario; saldo en «Mi cuenta» y resumen en Studio** (ver abajo). Base: modelo en memoria. El club real necesita el servidor (05) y los clientes de FS14 (fichas 48 y 52). Los puntos se ganan con ventas finalizadas, que confirma FS11. No se mezcla con bonos monetarios (43) ni activa captación (49, 51 y 53). La web no carga este módulo.

## Qué fija (`commerce/rewards.mjs`)

- **Reglas versionadas por programa:** céntimos por punto, redondeo (`floor` o `round`), caducidad en días, tope por evento y artículos excluidos. Cada alta guarda la versión con la que se calculó.
- **Libro de movimientos:** alta, canje, caducidad y compensación por reembolso. Hay una entrada por evento de negocio y programa, así que repetir el evento no suma.
- **El saldo sale siempre del libro.**
- **Reembolso:** compensa la parte devuelta una vez. Una devolución parcial compensa en proporción.
- **Canje:** comprueba y escribe en la misma operación, así que dos canjes a la vez nunca dejan saldo negativo; en el servidor hará falta una transacción con bloqueo de la fila del cliente. Repetir un canje no descuenta dos veces.
- **Caducidad:** retira solo lo que queda de cada alta vencida (los canjes gastan primero las altas más antiguas). Se aplica una vez.
- **Paneles:** el del cliente y el del local leen el mismo libro y coinciden.

## Pruebas

`node tests/fs15-rewards.mjs` → 6/6 (16/12).

## Pendiente (bloqueado)

- Servidor, clientes y consentimiento (05, 48 y 52).
- Reglas del programa: las decide el local (qué se excluye, caducidad y topes).
- Panel del cliente y del local, cuando exista el servidor.

## Reversión

Módulo puro que la web no importa. Basta con revertir el commit.

## En el servidor (17/12)

- **Reglas básicas v1** (propietario, 16/12): 1 punto por euro pagado (redondeo hacia abajo, sin envío); **100 puntos = 5 €**; caducan a los **12 meses**; máximo **200 por pedido**; las devoluciones restan la parte proporcional. En `server/rewards.mjs` (`CLUB_V1`), versionadas (`club@1`).
- Migración `20261217120000_rewards_fs15.sql`: `reward_moves` (un movimiento por cliente, programa, tipo y evento) y `rewards_moves` / `rewards_put` / `rewards_redeem` (canje con bloqueo por cliente: nunca saldo negativo) / `rewards_orders` / `rewards_local`. Solo `service_role`.
- Se ganan puntos con pedidos **recogidos o entregados** de clientes con cuenta (FS14); la sincronización es idempotente y se hace al mirar el saldo.
- «Mi cuenta» muestra el saldo y su valor en euros; Studio → Clientes muestra el resumen del club (mismo libro).
- Prueba: `tests/fs15-club-pg.mjs` 6/6 (pedido sin recoger no suma, tope, devolución, canje doble a la vez, caducidad FIFO).
- **Pendiente:** aplicar el canje como descuento en el presupuesto (FS10) desde la pantalla de compra del cliente; `rewards_redeem` ya está listo con el id del presupuesto como evento.
