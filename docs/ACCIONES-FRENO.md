# Acciones · Freno a avalanchas y borrado por plazo (C40)

[Maestro](ACCIONES-REDES.md) · [Apagado](ACCIONES-APAGADO.md). **Dos llaves separadas, las dos apagadas**: `ACCIONES_FRENO_TEST` y `ACCIONES_LIMPIEZA_TEST`. Necesitan `supabase/candidates/acciones_freno.sql`, que va después de `acciones.sql`. No está en ninguna base.

## El freno

| Qué | Una persona | Todo el local |
|---|---|---|
| Participar | 10 en 10 minutos | 300 por minuto |
| Votar, subir foto, jugar, invitar, mirar su premio | 60 en 10 minutos | 1.200 por minuto |
| Escribir un mensaje | 30 en 10 minutos | 600 por minuto |

- A quien se pasa se le pide que espere, con los minutos. Lo que había escrito sigue en su sitio.
- **Una baja entra siempre**, aunque esa persona ya haya escrito demasiado.
- Se cuenta con una huella de la cuenta y un número. No se guarda IP ni dispositivo.
- Si el freno falla o falta su tabla, nadie se queda sin participar.

## El borrado

| Dato | Plazo propuesto | Qué queda |
|---|---|---|
| Quién participó, qué contestó y sus fotos | 365 días desde el final | El acta: referencias, número de personas y resultado |
| Conversaciones sin movimiento | 180 días | Nada. Quien pidió la baja o dio permiso conserva la ficha, sin nombre ni mensajes |

- **No se borra lo que aún se debe**: un premio sin recoger o un sorteo sin ganador esperan, y la pantalla lo dice.
- El acta no cambia. Una prueba la compara antes y después.
- Las invitaciones de amigos se borran con la acción, así que su informe queda a cero.
- Si el almacén de fotos falla, se reintenta la vez siguiente.
- Un plazo por debajo de 90 días no borra nada.
- **No hay reloj en el servidor.** Se borra cuando el dueño o el encargado abre Acciones. Si nadie entra, no se borra. El reloj espera a J5.

El dueño lo ve en Acciones, «Protección y datos que caducan», sin nombres.

## Lo que falta

- **Los plazos los tiene que confirmar el abogado antes de encender el borrado.** No se puede deshacer. Están en `PLAZOS`, en `server/acciones-freno.mjs`.
- El reloj de la cola y conectar redes de verdad (J5).
- Los mensajes del formulario de contacto tienen su propia tabla y no entran aquí.

## Prueba

`tests/acciones-freno.mjs` (base) y `tests/acciones-freno-ui.mjs` (pantallas, `MOTOR=webkit` para Safari).
