# Ritmo de cocina (F39)

1 de enero de 2027. **Dormido** con `RITMO_COCINA_TEST` (módulo `ritmo-cocina`). Ensayo con datos ficticios: `ritmo-ensayo.html`.

**La promesa:** se ve cuándo sobra trabajo y se frena la entrada.

## Qué se ve

El pase de la cocina, con las comandas colgadas. Cada columna es un cuarto de hora de las próximas dos horas; en el móvil, cada fila. Cada comanda mide lo que sus platos. La raya es lo que saca la cocina en un cuarto de hora. Lo que la pasa va en naranja.

1. Arriba se dice cómo va: «Vais bien», «Vais justos» o «Sobra trabajo: unos 15 min de retraso».
2. Si sobra, se propone un freno: 15, 30 o 45 minutos más, o parar la entrada. Cada uno dice a qué hora recogería quien pida ahora.
3. Se elige cuánto rato: media hora, una o dos. Después se quita solo. También se puede quitar antes.

- **Nadie frena solo:** la pantalla propone, una persona decide.
- El freno vale para la web. Para los pedidos desde las mesas, solo si se marca.
- Parada la entrada, el cliente lee que la cocina va llena y a qué hora probar otra vez.
- Quien ya tenía el precio delante se vuelve a mirar al confirmar. Un cobro que el banco ya había empezado no se corta.
- Los pedidos ya pagados no cambian de hora.
- Está encima de la bandeja de pedidos, en el ordenador, la tableta y el móvil. Lo usan dueño, encargado y cocina. Atención lo ve, pero no lo toca.

## Cómo está hecho

- Cuentas: `commerce/ritmo.mjs`. Un plato cuenta en el cuarto de hora en que tiene que salir; lo que va tarde, en el de ahora. Lo que no cabe pasa al siguiente: de ahí sale el retraso. Lo de la barra (C39) no cuenta.
- Servidor: `server/ritmo.mjs`, por `/api/kitchen` (`ritmo`, `ritmo-tope`, `ritmo-freno`). Sin funciones nuevas de Vercel.
- El freno se suma al local en la carta que sale de la base, igual que «Agotado ya». Así lo saben a la vez la web, la mesa, el pago completo y el presupuesto.
- Base: `supabase/candidates/restaurant_kitchen_pace.sql` (**por aplicar**): una tabla, `kitchen_pace`, y cuatro funciones. El navegador no llega a ella.
- Si falta la tabla o falla la lectura, se vende como siempre.

## Lo que no hace

- Cuenta platos, no su dificultad: un arroz pesa igual que un postre.
- La medida empieza en 12 platos cada cuarto de hora. Es un punto de partida, no un dato: hay que cambiarla por la de cada cocina.
- Solo cuenta los pedidos de Food Studio. Las comandas que el camarero canta o mete en el TPV no están aquí.
- No avisa a los clientes que ya han pagado.
- Quien tiene la web abierta ve la hora nueva al preparar el pago, no antes.

## Pruebas

`ritmo-pg` (cuentas, base, servidor y pedidos de verdad en memoria) y `ritmo-e2e` (página, Studio y la mesa del cliente).
