# FS15 · Club y recompensas (modelo)

**Estado: modelo del libro de puntos y adaptador en memoria.** El club real necesita el servidor (05) y los clientes de FS14 (fichas 48 y 52). Los puntos se ganan con ventas finalizadas, que confirma FS11. No se mezcla con bonos monetarios (43) ni activa captación (49, 51 y 53). La web no carga este módulo.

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
