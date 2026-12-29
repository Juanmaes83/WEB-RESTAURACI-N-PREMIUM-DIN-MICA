# La caja que se abre · Order reveal

Lote F, pieza 3. 28/12/2026. Rama `escaparates/lote-f3-caja`. **Dormida** con `CAJA_TEST`; el código impide encenderla en Producción.

## Qué es

En «Tu pedido» (`seguimiento.html`), el envase para llevar del local acompaña al pedido. Hay **ocho envases** y cada local los hace suyos: colores, logotipo, lema, datos y QR. En español y en inglés.

| Estado que manda el servidor | Qué se ve |
|---|---|
| Recibido | El envase vacío y abierto |
| Aceptado | Se forra con papel |
| Preparando | Se llena y **se cierra** |
| **Listo** | **Se abre**: se ve la comida, se enciende una luz cálida, sale vapor si es comida caliente y en la tapa pone «¡Listo!» |
| En reparto o Recogido | Se cierra y se lo llevan |
| Entregado | La mesa, ya vacía |
| **Cancelado** | **Se cierra, se apagan las luces y cae un sello rojo de «Cancelado»** |
| Pago pendiente o fallido | No hay envase |

## Qué fallaba (revisión de Juan del 28/12) y cómo ha quedado

- **«Listo» y «Cancelado» no funcionaban en el ensayo.** Tras cancelar o recoger, la página deja de preguntar, porque el pedido ha acabado. En el ensayo eso dejaba muertos los botones. Ahora la escena empieza de nuevo y todos funcionan siempre.
- **«Cancelado» casi no se notaba**: solo oscurecía la foto. Ahora es una escena propia: la tapa baja de verdad desde donde esté, también si la caja ya estaba abierta; se apaga la luz y cae el sello.
- **«Listo» parecía una caja a medio llenar.** Ahora se ve servida y lo dice. «¡Listo!» solo sale en la tapa cuando lo está; antes, por dentro va la marca.
- **Lo impreso salía con dientes y el QR no se podía leer.** El dibujo se reduce con suavizado antes de deformarlo, y el QR es más grande. Se ha leído con zxing-wasm en los dos primeros envases: siempre en la imagen de la página; en una captura de móvil, el de pizza directamente y el de restaurante ampliándola. Falta probarlo con una cámara de verdad.
- **La marca aguanta casos difíciles.** Un nombre largo va en dos líneas y entero. La placa del logotipo no pisa el QR. A un solo color, el logotipo conserva su dibujo.

## Los ocho envases

| Envase | Cuándo sale solo |
|---|---|
| Caja de restaurante | Si no hay pista |
| Caja de pizza | Piden pizza, calzone, focaccia… |
| Caja de hamburguesa | Hamburguesas |
| Cubo asiático | Ramen, wok, noodles, gyozas… |
| Caja de sushi | Sushi, makis, nigiris… |
| Caja de curris y naan | Curry, tikka, naan, biryani… |
| Caja de pastelería | Más de la mitad del pedido es dulce |
| Bolsa de papel | Bocadillos, kebab, burritos, pan |

En **Studio › Envases para llevar** el local fija uno o deja «Según lo que se pida». Elige color por fuera y por dentro, cómo sale el logotipo (con sus colores, sobre placa blanca, en un solo color o solo el nombre), nombre, lema, web, redes, teléfono y QR (a la carta o a otra página con https). Ve cada estado al momento.

## Reglas que no se saltan

- **Solo «listo» la abre.** La página no mira la hora para mover la caja. Si pasa la hora prevista, sale el aviso de retraso de M09 y la caja sigue cerrada.
- Si la cocina va más deprisa que la caja, primero se cierra y después se abre.
- Sin conexión se queda donde está. Al volver, sigue con el estado de verdad.
- **El envase es una imagen de ambiente**, también la comida que lleva dentro. Debajo lo dice, y lo pedido está en la lista.
- **Lo impreso se lee.** Si el color del local no contrasta con el cartón, la tinta pasa a clara u oscura.
- Nunca se inventa un logotipo: sin él, sale el nombre escrito.
- El estado sigue escrito en la página como siempre. La caja no se lee en voz alta; su frase sí.

## Dónde está cada cosa

- `commerce/caja.mjs`: qué tramo se ve en cada estado. Puro, sin reloj.
- `commerce/envases.mjs`: los tipos, cuál toca, colores, contraste y limpieza de lo guardado. Puro.
- `server/caja.mjs`: `caja-status` en `/api/quotes`. Apagado no lee la base. Encendido da nombre, color, logotipo (firmado una hora) y lo elegido en Envases, todo **publicado**.
- `caja.mjs`, `caja-en.mjs`: la escena y su inglés (también el de «Tu pedido»). Tiñe el cartón blanco e imprime encima con su perspectiva.
- `studio-envases.mjs`: el panel. Guarda en `modules.packaging`, sin tablas nuevas.
- `order-tracking.mjs` la monta. Dormida, no carga ningún archivo nuevo.
- `assets/biblioteca/envases/_fotogramas/<tipo>/`: 45 fotogramas, sus máscaras y `zonas.json`, con las esquinas del frente, la tapa y el interior. Solo se descarga lo del envase y el estado de ahora.
- `caja-ensayo.html`: «Tu pedido» de verdad con un pedido **ficticio**, una cocina de mentira y el panel para probar, también con un logotipo tuyo que no sale del dispositivo. `?estado=ready`, `?envase=pizza`, `?modo=delivery`, `?tarde`, `?color=1f6b4a`, `?local=Nombre`.
- `assets/biblioteca/caja-pedido/`: la primera caja, de 72 fotogramas. Ya no se usa; se guarda en la biblioteca.

## Si algo falla

Si una foto no llega, se ve la anterior y la caja termina donde debe. Con «reducir movimiento», o en un equipo que no puede seguir la animación, aparece ya en su sitio.

## Origen

Render propio con Blender 5 (Cycles): `tools/envases.blender.py` y `tools/envases-capas.py`. Sin IA y sin modelos de terceros. La pizza y la madera son fotos que ya estaban en la biblioteca.

## Pruebas

```
node tests/caja.mjs
node --import ./tests/support/local-resources.mjs tests/caja-e2e.mjs            # MOTOR=webkit para el motor de Safari
```

## Revisión del 28/12 por la noche, con los ocho envases

Están los ocho calculados. Al mirarlos con otros colores y otras marcas salieron fallos que con el cartón de serie no se veían:

- **El cubo tenía las solapas al revés.** La tapa salía del color de dentro y su texto no se leía. Corregido en el modelo.
- **Los fuelles de la bolsa asomaban por delante del papel** al cerrarla. Corregido.
- **El QR no se leía en hamburguesa ni en sushi, y no salía en el cubo ni en la bolsa.** Ahora es grande y sale en los ocho. Se lee en la imagen de la página en los ocho, y hay una prueba que lo comprueba en cada cambio.
- **En un equipo muy lento la caja tardaba 17 segundos en abrirse** en la página de ensayo: su reloj volvía a cero cada vez que la página preguntaba por el pedido. Corregido.

- **Los fotogramas estaban sueltos en la biblioteca** y la prueba de la galería del Studio lo detectó. Ahora viven en `_fotogramas/`, que es una carpeta técnica, y al buscador solo van cada envase abierto y cerrado.

Pruebas: galería 24 de 24; 11 reglas; 25 de página en Chromium y 25 en el motor de Safari.

## Falta

- OK visual de Juan.
- Probarla en un móvil de verdad, con una cámara leyendo el QR, y con un pedido de pruebas de principio a fin.
- PDF plano para la imprenta y caja de desayuno ([`CAJAS-TAKE-AWAY.md`](CAJAS-TAKE-AWAY.md)).
