# Monta tu bol · Build your bowl

29/12/2026. Rama `escaparates/lote-j-bol`. **Dormido** con `BOL_TEST`; el código impide encenderlo en Producción. Falta el OK visual de Juan.

## Qué es

Otra forma de usar el configurador de platos (M13). El cliente ve su caja abierta con el bol vacío. Coge cada ingrediente de su bandeja y lo pone donde quiere. La salsa se echa con la mano. Al terminar, la caja se cierra con el nombre del local.

**Es solo la forma de elegir.** Los pasos, los precios, los alérgenos, lo que no combina y la línea del pedido salen de `commerce/configurator.mjs`, igual que en la lista de siempre. El servidor vuelve a calcular el precio.

## Cómo funciona

- **Tocar** un ingrediente lo pone solo, en un sitio libre. **Arrastrarlo** lo pone donde se suelta. Con el dedo hay que dejarlo pulsado un momento: así la página se puede seguir bajando.
- Lo que está en el bol se puede mover, con la mano o con las flechas. **Suprimir** lo quita.
- La salsa sigue la mano. Hay un límite por ración. Con un toque o con teclado, se echa sola.
- **Deshacer** vuelve atrás paso a paso, también la salsa.
- Todo queda escrito en una nota: ingredientes, precio, alérgenos y lo que el local no ha confirmado.
- Lo agotado, lo que no combina y lo que pasa del máximo se ve apagado y dice por qué.
- Un ingrediente **sin foto** sale con su nombre escrito y se pide igual. No se pone nunca la foto de otra cosa parecida.
- Español e inglés, teclado, 320 px, móvil tumbado y sin movimiento.

## Qué puede cambiar el local

En el Studio, panel Pedido, «Platos para montar»:

- **La casilla** «Se monta con las manos». Sin ella, el plato sale con la lista de siempre.
- **La foto de cada ingrediente.** Se busca sola por el nombre. Se puede elegir otra o quitarla.
- **«Probarlo como lo verá el cliente»**: abre el plato tal como está escrito, sin guardar.
- El color de los botones es el de su marca. El nombre de la tapa, el del local.

Cambiar una foto no cambia el precio ni la revisión: las bolsas abiertas siguen valiendo.

## Las fotos

Hay 27: 4 bases, 15 ingredientes, 4 salsas y 4 cosas para espolvorear. Son **render propio**, modelados uno a uno. No hay IA ni fotos de otros.

| Tipo | Hay |
|---|---|
| Bases | arroz de sushi, arroz integral, quinoa, mezclum |
| Ingredientes | salmón, atún, pollo, tofu, langostinos, aguacate, edamame, pepino, mango, zanahoria, rábano, maíz, cebolla morada, wakame, tomate cherry |
| Salsas | soja, mayonesa picante, sésamo tostado, aguacate y lima |
| Por encima | sésamo, cebollino, nori, cebolla crujiente |

## Archivos

- `monta-bol.mjs`: la escena. `bol-salsa.mjs`: la salsa, con su altura y su brillo. `monta-bol-en.mjs`: inglés. `monta-bol.css`.
- `commerce/bol-fotos.mjs`: qué foto le toca a cada nombre y dónde cae. Sin pantalla.
- `commerce/bol-studio.mjs`: lo que se suma al editor del Studio.
- `configurador-page.mjs`: si la plantilla lleva `manos:true` y el servidor está encendido, abre el bol. Si algo falla, queda la lista.
- `configurador-demo.mjs`: `BOL_DEMO`, con precios y alérgenos **inventados**.
- `assets/biblioteca/monta-tu-bol/`: las imágenes, con su procedencia. Las hacen `tools/monta-bol.blender.py` y `tools/monta-bol-capas.py`.
- `bol-ensayo.html`: el ensayo. `?lang=en`, `?color=b5402a`, `?local=Casa%20Aurora`.

## Referencia

Se estudió una pieza ajena en la que se arrastran ingredientes. Solo se toma la idea de coger y soltar. El dibujo, el código, la salsa, la caja y las reglas son propios.

## Pruebas

```
node --import ./tests/support/local-resources.mjs tests/bol-e2e.mjs [datos] [pagina] [mano] [movil] [carta] [studio]   # MOTOR=webkit para el motor de Safari
```

27 en Chromium y 25 en el motor de Safari. Las que ya tenía M13 siguen pasando. **No probado:** móviles de verdad, Firefox y un lector de pantalla real.

## Lo que falta

- OK visual de Juan.
- Lo que ya había en el editor de M13 sigue solo en español. Lo nuevo está en los dos idiomas.
- Encenderlo en un local real: solo cuando Juan lo diga.
