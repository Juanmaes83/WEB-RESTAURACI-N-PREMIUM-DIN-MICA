# El Studio se lee (C16, fase 3)

29/12/2026 · **Hecho y dormido.** Lo enciende `STUDIO_LEGIBLE_TEST` en ensayo y la lista por local en Producción. Funciona con el menú nuevo (`STUDIO_ORDEN`) y con el de antes. Aprobado por Juan y fusionado el 29/12 (#424). Producción sigue apagada.

## Qué cambia

- **Seis tamaños de letra**, no 41: 13, 16, 18, 22, 28 y 36 px. Nada baja de 13.
- **Un gris que se lee** (`#5f5a52`), en vez de grises a medio borrar.
- **Todo lo que se pulsa mide 44 px.** Una casilla suelta mide 24, y su etiqueta entera también se pulsa.
- Fuera las MAYÚSCULAS SEPARADAS en textos pequeños.
- Alcanza a las ventanas del Studio: entrar, «Mis fotos» y retocar una foto.

## Antes y después

Medido abriendo cada sección, cada pestaña y cada desplegable, en Chromium.

| | Antes | Después |
|---|---|---|
| Textos por debajo de 12 px | 5.661 de 13.552 | 0 |
| Textos con poco contraste (menos de 4,5) | 3.745 | 0 |
| Cosas que se pulsan de menos de 44 px | 3.819 | 0 (8 casillas sueltas, de 24) |

A 1440, 390 y 320 px, en español y a 320 también en inglés: nada se corta, nada se monta y nada se sale.

## Fallos que ya estaban y salieron al medir

- **En la ficha del plato, la foto tapaba el formulario**: medía 524 px en una caja de 180. Mi prueba no lo vio al principio; lo vio la foto de antes y después. Ahora la prueba mira también eso.
- Botones con letra crema sobre crema: «Ver idioma en la web», «Ver ficha del plato» y los «Probar…». No se leían.
- Casillas montadas encima de su texto.
- En Safari, los desplegables ignoraban el alto mínimo y medían 23 px. Con flecha dibujada, 44.
- El plano de sala se salía 56 px en el móvil, con desplegables de 26 px.
- En «Paseo», a 320 px, los números no cabían en su casilla.
- Una barra negra vacía al pie de «Mis fotos».
- Botones de «Equipo» con el texto pegado al borde.

Todos se arreglan **dentro de esta pieza**. Con ella apagada, el Studio sigue como estaba.

## Cómo funciona

`studio-legible.js` lee las hojas de estilo que ya hay y escribe **una sola hoja** con las mismas reglas pasadas a la escala, solo dentro del Studio. No retoca pieza a pieza. Por eso:

- **La web del local no cambia.** Se compara elemento a elemento.
- **Una pieza que llegue mañana con letra de 9 px sale legible**, sin hacer nada. Hay una prueba para eso.
- **La muestra de «La entrada» no se toca**: enseña lo que verá el cliente. Las demás muestras van en su propia ventana y la pieza no entra.
- **Se quita entero**: `RestaurantStudioLegible.off()`.
- No toca textos, campos, botones ni datos. Lo que estás escribiendo no se pierde.
- En reposo no trabaja. Al abrir una sección nueva repasa las hojas: entre 10 y 130 ms.

Al apagado no se descarga nada.

## Pruebas

`tests/studio-legible-e2e.mjs`, con la medida en `tests/support/medir-legible.mjs`. Flujo: `studio-legible.yml`, en Chromium y en el motor de Safari. Corre con cualquier cambio del Studio: si alguien añade una pieza que no se lee, se ve ahí.

```bash
node --import ./tests/support/local-resources.mjs tests/studio-legible-e2e.mjs 390
```

## Límites, dichos claros

- **Texto sobre foto:** no se puede medir así. Quedan la ficha de Google y la tarjeta «Orbital Menu», sobre degradado. Se han mirado a ojo.
- Un desplegable con una opción muy larga la recorta con puntos, como en cualquier web.
- Con cuenta se ha medido en un laboratorio con datos inventados, no con un restaurante real.
- No se ha probado en un iPhone de verdad.
- Los textos que sobran o que suenan a programador («wordmark», «slot»…) son la fase 4: [`STUDIO-PALABRAS.md`](STUDIO-PALABRAS.md).
