# El archivo de etiquetas

29/12/2026 · **Dormido** con `ARCHIVO_ETIQUETAS_TEST`. En Producción no se puede encender. Sin migraciones ni tablas.

## Qué es
La carta de vinos como un cajón de fichero. Cada ficha es una etiqueta: vino, bodega, zona y añada. Se pasan con el dedo, se ordenan y se buscan. Al lado, siempre, el precio por copa y por botella, con qué plato va y «Añadir».

**Para qué sirve.** La estantería de la bodega es bonita con veinte botellas. Con doscientas, nadie encuentra nada. Aquí se escribe «rioja» o «lubina» y salen los que son.

## Dónde va
En la web del local, justo **delante** de la bodega. Las dos conviven: desde una ficha se puede «Verla en la estantería».

- **Los vinos son los de Bodega** (`modules.cellar`). No hay otra lista que mantener.
- **Precio, agotados y «Añadir» son los del Pedido.** Lo agotado se ve, pero no se puede pedir.
- **No sale nunca** lo interno: existencias, lotes ni códigos.
- Hacen falta la bodega publicada y **cuatro vinos** o más. Si no, no aparece nada. La bodega de ejemplo solo se ve en el Studio y en el ensayo.

## Cómo se usa
- Flechas, barra, arrastrar de lado o pulsar una ficha de detrás. De arriba abajo, la página se mueve como siempre.
- Orden por tipo, por zona o por precio. El rótulo de latón dice en qué grupo estás.
- El buscador no mira los acentos. Busca en nombre, bodega, zona, añada, uva, notas y platos.
- «Ver como lista» enseña lo mismo en texto.
- Teclado, 320 px, español e inglés, y sin movimiento.

## En el Studio
«Efectos para tu web» → «El archivo de etiquetas». Se enciende, se elige el orden y el título, y dice qué falta. Se guarda en `modules.archivoEtiquetas`: `{enabled, calm, orden, titulo, tituloEn}`.

Si el local puso su foto de la botella, la ficha la enseña. Si no, lleva su etiqueta escrita con sus datos y su color. La foto genérica de la biblioteca no se usa: no es ese vino.

## Cómo está hecho
| Archivo | Qué hace |
|---|---|
| `archivo-etiquetas.js` y `.css` | El cajón. No sabe de dónde vienen los vinos |
| `archivo-etiquetas-web.js` | Lo une a la bodega, al Pedido y a la estantería |
| `archivo-etiquetas-studio.js` | La pestaña del Studio |
| `archivo-etiquetas-ensayo.html` | El ensayo, con una bodega inventada. `?vinos=300`, `?lang=en`, `?orden=precio` |

El cajón es un render propio. La cámara mira 38° hacia abajo y las fichas van paralelas a la imagen, así que en pantalla son rectángulos rectos y el texto se lee nítido. Con 300 vinos solo hay una docena de fichas en la página.

**Un detalle de color.** Con etiquetas de tono medio, la tinta que propone la bodega se leía mal (contraste 3,3). Aquí se elige la que mejor contrasta (4,5 o más). En la estantería sigue como estaba: conviene mirarlo aparte.

## Origen
Idea de la auditoría del 29/12, 00:16, punto 8. Código e imágenes propios. No se ha copiado nada de nadie.

## Probado
`tests/archivo-etiquetas-e2e.mjs`: reglas, página, 390, 320, 768 y 844 px, web y Studio en Chromium; reglas, página y móvil en el motor de Safari.

**Sin probar:** móviles de verdad, un lector de pantalla y una bodega real.

## Para probarlo con un móvil de verdad
1. Abre la web de ensayo y pasa fichas con el pulgar, deprisa y despacio.
2. Sube y baja la página empezando el gesto encima del cajón: no debe engancharse.
3. Busca una zona con el teclado del móvil abierto. Las fichas tienen que cambiar.
4. Añade una copa y una botella. Mira que en la bolsa salgan las dos, con su precio.
5. Apunta el modelo del móvil y lo que falle.
