# Lo que deja cada plato (F58)

**Estado (1/1/2027): en `main` (#527) y encendido solo en el local de prueba, con la llave `COSTES_TEST`.** Solo lo ve el dueño. No sale en la web.

Está en el Studio, en **Mi carta › Platos y precios › Lo que te deja**. Ensayo con datos ficticios: `costes-ensayo.html`.

## Qué hace

- Cada plato es su foto con un aro: lo que queda, lo que cuesta y el IVA. Van del que menos deja al que más.
- El coste se escribe a mano o sale de la receta: ingredientes, cantidades y lo que se tira al limpiar.
- «¿Y si cambiara el precio?» es una prueba. La carta no cambia.
- **La despensa**: se cambia el precio de un ingrediente una vez y se ve qué platos se mueven, y cuánto.

## Cómo se hace la cuenta

- Dinero en céntimos. El precio de la carta lleva IVA; los costes, no.
- Coste = cantidad limpia × precio de compra ÷ lo que se aprovecha, entre las raciones. Se redondea una vez, al final.
- IVA + coste + lo que queda = precio, al céntimo.
- Si falta un dato, ese plato no tiene coste. Nada se estima.
- **No es el beneficio.** Faltan personal, alquiler, luz y comisiones. La pantalla lo dice.

## Lo que ya había y se aprovecha

«Pregúntale a tu restaurante» ya guardaba costes a mano, solo de platos vendidos. **La tabla es la misma** (`owner_costs`). Con esta llave encendida, aquel formulario se cambia por un enlace a esta pantalla: un solo sitio donde escribirlos.

## Piezas

- `commerce/costes.mjs`: las cuentas. Las mismas en el Studio y en el servidor.
- `server/costes.mjs`: `costes` y `costes-guardar` en `/api/pos`. El coste de una receta lo calcula el servidor, no quien guarda.
- `studio-costes.mjs` y `costes-en.mjs`: la pantalla.
- `supabase/candidates/owner_recipes.sql`: las recetas. Va después de `owner_insights.sql`. Costes y recetas se guardan juntos o no se guarda nada.
- Dos aparatos a la vez: el que llega tarde recibe un aviso y no pisa nada.

## Límites

- No entran bebidas ni vinos.
- Los extras y las opciones de un plato no cuentan.
- Si un plato tiene varios precios, se usa el más bajo. Lo dice.
- Si se pasa de receta a coste a mano, queda el último coste calculado.
- Las compras y las mermas del día son otra pieza: [COMPRAS-Y-MERMAS.md](COMPRAS-Y-MERMAS.md) (F57).

## Pruebas

- `tests/costes-pg.mjs`: cuentas, base en memoria, permisos y dos aparatos a la vez.
- `tests/costes-e2e.mjs`: Chromium, Safari y Firefox; de 320 a 1280 px; español e inglés; teclado; y el Studio con la cuenta del dueño y la del encargado.
