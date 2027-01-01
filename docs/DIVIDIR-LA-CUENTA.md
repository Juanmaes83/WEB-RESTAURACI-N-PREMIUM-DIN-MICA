# F60 · Dividir la cuenta

1/1/2027. Rama `studio/cuenta-clara`. **Dormida** con `CUENTA_CLARA_TEST` (módulo `cuenta-clara`), y además con el QR de mesa encendido. Incluye B76, «Cuenta clara».

## Qué ve el cliente

En la pantalla de su mesa, debajo de «Pedir la cuenta», hay un botón nuevo: **«Dividir la cuenta»**.

- La mesa se ve desde arriba: un plato por persona, con su papel y lo que paga. En el centro, el tique.
- **A partes iguales:** escribe el total del tique y cuántos son.
- **Cada uno lo suyo:** apunta los platos tocando la carta y dice quién tomó cada uno. Un plato entre varios se parte. Lo que no está en la carta se escribe a mano.
- **¿Cuadra con el tique?** Si escribe el total, le dice cuánto falta o sobra (el pan, un descuento). Solo lo reparte si lo pide.
- **Propina:** empieza en «Sin propina». Hay 5 %, 10 %, redondear al euro y otra cantidad. Ninguna viene marcada.
- **Compartir el reparto:** un texto con lo de cada uno, para el grupo.

## Las cuentas

`commerce/cuenta.mjs`, en céntimos enteros. **Las partes suman siempre el total.**

- Los platos compartidos no se redondean uno a uno: se suman exactos y se redondea una vez.
- Si no se divide justo, sobran céntimos. Se le dice a quién le tocan.
- El céntimo de la propina va a otra persona.
- Lo que falta en el tique se reparte a partes iguales; un descuento, según lo que tomó cada uno.
- Mientras un plato no tenga dueño, o el tique no cuadre, no sale la suma ni se puede compartir.

## Cómo está hecho

| Pieza | Archivo |
|---|---|
| Página | `cuenta-mesa.html`, `cuenta-mesa.css`, `cuenta-mesa.mjs`, `cuenta-mesa-en.mjs` |
| Cuentas | `commerce/cuenta.mjs` |
| Carta con precios: `POST /api/quotes` con `action:'cuenta-mesa'` | `server/cuenta-mesa.mjs`, sobre `server/pedir-mesa.mjs` (C9) |
| Botón en la mesa | `mesa-screen.mjs` |

Sin tablas nuevas. Lo que se apunta y los nombres **no salen del móvil**: duran hasta cerrar la pestaña.

## Límites

- **No cobra.** Se paga al camarero.
- **No sabe qué ha pedido la mesa:** los pedidos al camarero no pasan por aquí, y hace falta el TPV para eso. Lo apunta el cliente.
- Cada móvil lleva su cuenta: dos personas no la ven a la vez. Para eso está compartir.
- Los extras de un plato no se eligen: se escriben a mano o se ven en la diferencia con el tique.
- De 2 a 20 personas. Con más de 8, en la mesa salen números y las cantidades van en la lista.
- No es un recibo ni sirve como factura.

## Comprobado y sin comprobar

**Comprobado en local, con datos inventados:** `tests/cuenta-clara.mjs` (mil cuentas al azar, servidor y permisos) y `tests/cuenta-clara-e2e.mjs` en Chromium, Safari y Firefox, de 320 a 1280 px, en español e inglés y con teclado.

**Sin comprobar:** un móvil de verdad, el menú de compartir de cada teléfono y un lector de pantalla.
