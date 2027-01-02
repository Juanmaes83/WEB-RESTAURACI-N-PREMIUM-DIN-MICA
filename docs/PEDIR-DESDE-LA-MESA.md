# C9 · Pedir desde la mesa y pagar en el móvil

30/12/2026. Rama `mesa/pedir-y-pagar`. **Dormida** con `PEDIR_MESA_TEST` (y con `RESTAURANT_QR_TEST`, que es la del QR de mesa). El código impide encenderla en Producción sin el permiso de cada local.

Juan decidió el 30/12: **lo que se pide desde la mesa se paga en el móvil al pedir. No se suma a la cuenta de la mesa.**

## Qué ve el cliente

1. Escanea el QR de su mesa. En «Tu mesa» sale un botón nuevo: «Pedir y pagar aquí».
2. Elige platos de la carta publicada (`mesa-pedir.html`). Español e inglés.
   - Un plato con **tamaños** tiene el botón «Elegir». Se abre una hoja con cada tamaño y su precio. Nada viene marcado.
   - Los **extras** son opcionales y suman su precio. Uno agotado no sale.
3. Pone su nombre y paga con tarjeta en la página de Stripe.
4. Sigue su pedido: «Te lo llevamos: Mesa 4». Puede pedir algo más cuando quiera.

Cada persona de la mesa pide y paga lo suyo desde su móvil, las veces que quiera. Así salen gratis las rondas y dividir la cuenta. Para pedir juntos y pagar de una vez, ver `docs/RONDAS-DE-MESA.md` (C47).

## Qué ve el local

- **Cocina** lee lo elegido junto al plato: «Pulpo (Entera, Con pan)». El cliente lo ve igual en su seguimiento.
- **Cocina:** la tarjeta dice «Mesa 4 · 21:15», y el último botón, «Servido en la mesa».
- **Studio, «QR de mesa»:** dice «Todo listo» o qué falta para encenderlo.

## Cómo está hecho

| Pieza | Archivo |
|---|---|
| Página del cliente | `mesa-pedir.html`, `mesa-pedir.css`, `mesa-pedir.mjs` |
| Carta de la mesa y qué falta: `POST /api/quotes` con `action:'mesa-carta'` y `'pedir-mesa-status'` | `server/pedir-mesa.mjs` |
| El precio y la mesa, en el servidor | `commerce/quote.mjs`, `server/quotes.mjs` |
| Cocina, seguimiento y avisos | `server/kitchen.mjs`, `commerce/kitchen-board.mjs`, `server/tracking.mjs`, `server/notify.mjs` |
| Mismo pago que «Pedido» | `online-checkout.mjs` (`pagar`) |

**Sin tablas nuevas ni funciones nuevas de Vercel.** La mesa llega a cocina en un campo que en recogida estaba vacío.

**Lo decide el servidor:** el precio (también el de cada tamaño y extra; un tamaño que ya no existe no se cambia por otro: se avisa), el nombre de la mesa (con el código del QR), si el plato está agotado y si el local está abierto. Lo que mande el navegador no cuenta. Una mesa retirada, de otro local o inventada no puede pedir.

**No gasta horas de recogida.** La hora de un pedido de mesa lleva una marca (un milisegundo) que no coincide con ninguna franja. Esa marca también dice que es de mesa.

**Hasta que no se paga, cocina no ve nada.**

## Límites

- Solo funciona si el restaurante tiene **un local**. Con varios, el QR no dice de cuál es la mesa.
- Los nombres de los tamaños y extras salen como el local los escribe: aún no tienen inglés.
- Los pedidos de mesa no tienen **tope**: si entran muchos a la vez, todos llegan a cocina.
- No se apuntan **alergias**: la página pide que se digan al camarero.
- Si alguien fotografía el QR, puede pedir desde fuera. Tiene que pagar antes, así que no es un pedido falso, pero el plato iría a esa mesa.
- La devolución se hace como en cualquier pedido con tarjeta.

## Comprobado y sin comprobar

**Comprobado el 30/12, en local, con datos inventados:** `tests/mesa-pedir.mjs` (servidor, con la base en memoria) y `tests/mesa-pedir-e2e.mjs` (las páginas y las rutas de verdad, con un banco de mentira, en Chromium): pago, pago cancelado, precio que cambia, plato que se acaba, local cerrado, sin conexión, teclado, 320 px, inglés, cocina y Studio.

**Comprobado el 31/12 (C46, tamaños y extras):** servidor y páginas, en Chromium y en el motor de Safari, a 390 y 320 px, en inglés y con teclado.

**La bolsa de la web, arreglada** (31/12, con el sí de Juan). Con pago online no mandaba el tamaño ni los extras: cobraba el tamaño más barato. Ahora los manda, y el servidor cobra lo elegido. Si un plato con tamaños llega sin ninguno, no se cobra el más barato: se pide revisar la bolsa.

**Sin comprobar:** el motor de Safari (corre en la PR), un móvil de verdad, un pago real y el ticket fiscal de cada pedido (depende de VeriFactu y del TPV del local).
