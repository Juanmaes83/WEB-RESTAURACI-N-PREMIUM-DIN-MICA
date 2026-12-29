# La carta a pantalla completa

29/12/2026 · rama `escaparates/lote-k-carta-pantalla` · dormida con `CARTA_PANTALLA_TEST` (nunca enciende en Producción).

## Qué es

Un plato por pantalla. Con un gesto se pasa al siguiente y se pide ahí mismo. Pensada para cartas cortas: hamburguesas, tacos, ramen, cocina de calle.

- **Cada plato** tiene nombre, texto, precio, alérgenos, tamaños, extras, cantidad y «Añadir» con el total.
- **Con vídeo**, el plato se monta una vez y se queda terminado. No se repite solo; hay «Ver otra vez» y «Pausa».
- **Sin vídeo** se ve la foto. **Sin foto**, el nombre en grande.
- **Arriba**, las familias de la carta, y un contador que abre «Toda la carta» para saltar a cualquier plato.
- **Cada plato tiene su dirección** (`#plato-…`), para compartirlo o ponerlo en un QR.
- **Color**: uno por familia, el de la marca, oscuro o claro. Si el color de marca no deja leer, se oscurece lo justo.

## Cómo se mueve

- **Rueda y panel táctil**: un gesto, un plato. La inercia no salta platos. Si la rueda no para, sigue al paso.
- **Dedo**: el encaje del navegador, con un seguro propio para que nunca quede entre dos platos.
- **Teclado**: flechas, Re Pág, Av Pág, Inicio y Fin. Con el tabulador, la carta va con el foco.
- **Al final** se sale por el pie de la página, y al principio, por arriba. No atrapa a nadie.
- **Al girar el móvil** se queda en el mismo plato.

## Lo que no hace, dicho claro

- Los tamaños y extras son los del **Pedido** (los que el servidor comprueba). No abre el configurador por pasos de M13: eso sigue en ensayo.
- Con más de 20 platos se hace larga. El Studio lo avisa.
- Los dos clips de demostración son renders nuestros. El vídeo de cada plato lo pone el local.

## Dónde se toca

Studio → «Efectos para tu web» → **Carta a pantalla completa**: encender, color, sin movimiento y el vídeo de cada plato (subir o elegir de Mis fotos, menos de 25 MB). Avisa de lo que falta: fotos, precios, alérgenos, y si hay otra carta especial puesta. Se guarda en `modules.cartaPantalla`. Ocupa el sitio de la carta de siempre, que se esconde y no se borra.

| Archivo | Qué hace |
|---|---|
| `carta-pantalla.js`, `carta-pantalla.css` | la carta |
| `paso-a-paso.js` | un gesto, un paso; sirve para otras piezas |
| `carta-pantalla-web.js` | la une a la web y al Pedido |
| `carta-pantalla-studio.js` | su pestaña del Studio |
| `carta-pantalla-ensayo.html` | ensayo con un local inventado (`?tono=`, `?acento=`, `?lang=en`) |
| `tests/carta-pantalla-e2e.mjs` | sus pruebas |

## Qué se ha comprobado

**29/12, dos fallos que encontró GitHub y ya están corregidos:** si el vídeo de un plato fallaba tarde, su botón se quedaba a la vista sin nada que enseñar; y en un móvil muy cargado un plato podía quedarse «en camino» aunque ya hubiera llegado. Los dos tienen su prueba, el segundo también con el procesador frenado seis veces.

En Chromium, 31 pruebas: gestos con reloj, página entera, móvil a 320, 390, 768, 844 apaisado y 1366 en los dos idiomas, la web de verdad con el Pedido, y el Studio. En el motor de Safari, 25; ahí el dedo no se puede simular, y en este ordenador tampoco el vídeo (se comprueba en las pruebas de GitHub).

**Sin comprobar:** móvil, tableta y panel táctil de verdad; el barrido rápido con inercia del dedo; Firefox; un lector de pantalla.
