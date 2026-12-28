# El sumiller de tres preguntas · Wine finder

Lote F, pieza 4. 28/12/2026. Rama `escaparates/lote-f4-sumiller`. **Dormido** con `SUMILLER_TEST`; el código impide encenderlo en Producción.

## Qué es

El cliente, en la mesa, contesta tres preguntas (qué va a comer, cómo le gusta el vino y cuánto quiere gastar) y recibe hasta tres vinos **de la carta publicada**, cada uno con sus motivos. En español y en inglés.

Arriba se ve la bodega de verdad: cada botella es un vino de la carta. Al contestar, se retiran las que no encajan y la cámara se acerca. Al final quedan las elegidas y, si ese vino se sirve por copas, su copa.

## Reglas que no se saltan

- **Nunca sale vacío** (cambio de Juan, 28/12). Antes, con la bodega de demostración, la mitad de las veces no salía nada: 9 de 18 parejas de respuestas y 38 de 72 tríos. Ahora, si nada cumple las tres cosas, salen los que más se acercan y cada uno dice **en qué no coincide**: «es más ligero de lo que pedías», «cuesta 24 €: 4 € más de lo que pedías». Primero cede el cuerpo, luego el precio; que no pegue con la comida es lo último. Debajo, cambiar una respuesta, con el número real de vinos.
- **La balda tampoco se queda vacía** mientras se contesta.
- **Siempre hay una persona.** En todos los resultados: con código de mesa, «Avisar a la sala» (el mismo aviso de «Tu mesa», M08); sin él, «pregunta al sumiller o a quien te atiende». Si el local no tiene avisos o falla la red, se dice.
- **Nunca inventa un vino:** solo salen los de la bodega publicada del local (Studio › Bodega), sin los agotados. Una prueba recorre todas las combinaciones.
- **Cada motivo dice de dónde sale:** «la casa lo recomienda con…» (Marida con, de la Bodega) o «los blancos suelen ir bien con…» (lo habitual de ese tipo).
- Al terminar se vuelve a preguntar al servidor. Un vino agotado mientras tanto no sale, y se dice cuál.
- Sin conexión, enseña lo que había hace un momento y lo avisa.
- No pide, no cobra y no guarda lo contestado.
- «Atrás», el de la página y el del móvil, vuelve a la pregunta anterior con lo que habías marcado.

## Agotados: una sola lista

El encargo pedía un campo «agotado» en el vino. **No se ha creado**, porque ya existía: la lista de agotados del Pedido (`modules.order.unavailable`), que distingue copa y botella. El sumiller lee esa, y la ficha del vino en el Studio escribe en esa misma. Así la web, la carta y el sumiller dicen siempre lo mismo.

## Dónde está cada cosa

- `commerce/sumiller.mjs`: las cuentas. Puro, sin red ni página.
- `server/sumiller.mjs`: acción `sumiller` de `/api/quotes`. Apagado no lee la base.
- `sumiller.html`, `sumiller.mjs`, `sumiller.css`, `sumiller-en.mjs`: la página.
- `mesa-screen.mjs`: el botón en «Tu mesa», debajo de los de llamar para no moverlos. Dormido no hay botón ni petición de más.
- `qr-landing.mjs`: un QR con `&ver=sumiller` abre el sumiller directamente; dormido, va a su destino de siempre.
- `class36-cellar-model.js` y su Studio: el cuerpo de cada vino (ligero, medio o intenso; vacío, el habitual de su tipo) y los dos agotados.
- `assets/fuentes/playfair-display-600.woff2`: la letra de los títulos, servida desde casa (licencia OFL, al lado).
- `sumiller-ensayo.html`: la página de verdad con una bodega **ficticia** y un bodeguero de mentira para agotar vinos o cortar la conexión. `?vinos=24`, `?local=Nombre`, `?color=1f6b4a`, `?sinprecio`.

## Imágenes

Todas estaban ya en la biblioteca: `bodega/`, `bebidas-vinos/` y `bebidas-champagne/`. Ninguna nueva. Si el local sube la foto de su botella con dirección pública, sale la suya; si no, la del tipo, y la página dice que es orientativa.

## Pruebas

```
node tests/sumiller.mjs
node --import ./tests/support/local-resources.mjs tests/sumiller-e2e.mjs      # MOTOR=webkit para el motor de Safari
```

13 de reglas y servidor; 25 en Chromium. El motor de Safari se prueba en GitHub.

## Falta

- OK visual de Juan a la recomendación más cercana y al aviso a la sala.
- Las fotos de botella guardadas en la Media Library privada todavía no se firman aquí: sale la botella de su tipo.
- El Studio móvil marca agotados los platos, pero aún no los vinos.
- Probarlo en un móvil de verdad.
