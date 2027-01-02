# B05 · La cuenta atrás, a la hora del lugar

**Quién y para qué.** El invitado abre su invitación y sabe cuánto falta, aunque la mire desde otro país.

**Interruptor:** ninguno nuevo. Va dentro de la invitación, dormida con `CELEBRACIONES_TEST`. Sin SQL y sin datos nuevos: usa la zona horaria que el local ya elige en el programa. Si no hay zona, Madrid.

## Qué dice

| Cuándo, en la hora del lugar | Texto |
|---|---|
| Antes del día | «Faltan 10 días», «Falta 1 día» |
| El día de la fiesta, o la víspera si quedan menos de seis horas | «Empieza en 3 h y 20 min» |
| Ya ha empezado | «Ya ha empezado», hasta la medianoche del lugar |
| El día de la fiesta, sin hora escrita | «Es hoy» |
| Después | Nada |

- Cuenta hasta lo primero que pasa: la hora de la fiesta o el primer momento del programa.
- Cambia sola, sin recargar y sin tocar lo que se está escribiendo.
- Si el móvil va a otra hora que el lugar, añade: «La hora es la del lugar de la fiesta».
- «Reserva la fecha» sigue sin decir la hora.
- La página de quien organiza dice lo mismo, pero no se mueve sola.
- La noche del cambio de hora cuenta las horas de verdad. Una hora que ese día no existe no se inventa: sale «Es hoy».

## Qué arregla

Antes contaba siempre con el día de Madrid. En una fiesta en Canarias, a las 23:30 de la víspera ya decía «Es hoy».

## Límites

- El último día para contestar y el día de la puerta siguen yendo con la hora de la península: los decide la base de datos.
- Fuera de la web viva, la hora sale del reloj del móvil. Si está mal puesto, la cuenta también.
- Sin probar en un móvil real ni en una fiesta de verdad. Safari, solo en la batería de GitHub.

## Archivos y pruebas

Reglas en `commerce/programa-evento.mjs`; textos en `invitacion-programa.mjs`. Pruebas: `tests/programa-evento.mjs` y `tests/programa-evento-e2e.mjs`. Capturas: [`capturas/cuenta-atras`](capturas/cuenta-atras/README.md).
