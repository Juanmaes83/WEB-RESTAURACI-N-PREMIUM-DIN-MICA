# Tu marca en todas partes, y su manual A4 (C17 y C19, fase 5)

29/12/2026 · **Hecho y dormido.** Lo enciende `MARCA_TEST` en ensayo y la lista por local en Producción. Aprobado por Juan el 29/12.

## Qué cambia

- **Las páginas del cliente dejan de ser todas iguales.** Reservar, espera, cuenta, opinión, pedido, mesa, pedir desde la mesa, sumiller, fiesta y la página de una acción salen con el logotipo, los colores y la letra del local.
- **La web** usa la letra elegida en los titulares. «Reservar» se lee siempre, sea cual sea el color.
- **La hoja de los QR** lleva el nombre del local y una raya de su color. El código sigue negro sobre blanco: así lo leen todos los móviles.
- **Sellos, carné y envases** ya usaban el color y el logotipo. No se han tocado.
- **El manual de marca** es una hoja A4: logotipo sobre claro y sobre oscuro, colores en HEX, RGB y CMYK, letra, ejemplos y tres reglas.

## Dónde está

Studio → **Mi web → Nombre, logo y colores**, debajo de lo que ya había. Siete letras, fondo oscuro o claro, tres páginas de muestra que cambian al momento y el botón del manual.

## La regla de los colores

El color del dueño **no se cambia nunca** en botones y fondos de color. Se mide todo lo demás:

| Qué | Mínimo |
|---|---|
| Texto normal | 7 a 1 |
| Texto secundario, avisos y texto encima del color | 4,5 a 1 |
| Bordes, casillas y foco del teclado | 3 a 1 |

- Si el color se confunde con el fondo, el botón lleva un borde.
- Si no se lee como texto, para escribir se usa un tono del mismo color.
- Si el fondo elegido es un gris medio, se aclara o se oscurece. El Studio lo dice.
- Si el logotipo no se ve sobre un fondo, lleva detrás una placa. El manual lo avisa.

## Qué se guarda

Dos datos, en sitios que ya existían: `brand.fontDisplay` y `modules.brandKit.tone`. Sin tablas nuevas. Se deshace y se publica como todo lo demás.

La página pregunta `marca-status` y el servidor contesta solo nombre, colores, letra, fondo y logotipo, **de lo publicado**. El logotipo privado sale con un enlace firmado.

## Ficheros

`marca-datos.mjs` (las cuentas) · `marca-local.mjs` (páginas del cliente) · `marca-web.mjs` (web) · `marca-studio.mjs` · `manual-marca.mjs` · `server/marca.mjs` · `assets/fuentes/`.

## Comprobado

- 20.000 marcas al azar, en oscuro y en claro: ningún texto por debajo del mínimo (`tests/marca.mjs`, 10 pruebas).
- 9 páginas con 4 marcas, a 390 y 320 px, midiendo cada texto sobre su fondo real (`tests/marca-e2e.mjs`). La cuarta marca está mal elegida a propósito: tres grises iguales y un nombre larguísimo.
- Dormida, sin publicar o con el servidor caído: las páginas son las de siempre.
- El manual ocupa una sola hoja A4 en PDF.
- La prueba cazó y se arregló: un texto oscuro sobre la foto de la fiesta, el recuento de vinos poco legible y, con la marca encendida, los 26 px que se salían «Espera» y «Opinión» a 320 px (C20).
- De paso: el libro de celebraciones se salía a 320 px con letra ancha. Arreglado en `celebraciones.css`.

## Lo que no hace

- **CMYK orientativo.** Está calculado, no medido con el papel. La hoja pide una prueba de color a la imprenta.
- **Imprimir de verdad** en papel no se ha probado.
- La letra solo cambia nombre y titulares. Los textos usan la del teléfono, que es la que mejor se lee.
- El sumiller va siempre en oscuro: su botellero es de noche.
- En el Studio del móvil está en «Tu web → Marca» (C44, 31/12): las mismas letras, el mismo fondo, las muestras, los avisos de color y el manual A4. Usa las mismas cuentas (`marca-datos.mjs`) y se enciende con el mismo módulo. Solo lo cambia quien puede tocar los ajustes; se deshace en «Cambios».
