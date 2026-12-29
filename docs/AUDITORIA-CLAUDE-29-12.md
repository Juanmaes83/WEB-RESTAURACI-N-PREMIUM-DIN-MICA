# Auditoría de Claude · primera pasada

29/12/2026. Para comparar con la de Juan y decidir juntos. **Aquí no se arregla nada: se anota.**

**Cómo.** Playwright y Chromium en un laboratorio local, con todo encendido y datos inventados. Las 122 direcciones de la guía a 320, 390 y 1280 px (366 aperturas), más las 58 pestañas del Studio.

**Qué no cubre.** Teléfonos de verdad, el motor de Safari, la página de ensayo en Vercel y los pasos con cuenta de esta vuelta: esas direcciones solo se midieron hasta la pantalla de entrada. Faltan los vídeos y el recorrido entero en inglés y con teclado.

## Lo bueno

- Todas las direcciones abren. Ningún error de código y ninguna foto rota.
- Las experiencias (hamburguesa, bol, casa abierta, sumiller, archivo, tocadiscos, carné, sellos) se leen bien y ninguna se sale de la pantalla.

## Graves: antes de enseñarlo a un cliente

| N.º | Qué pasa | Dónde | Propuesta |
|---|---|---|---|
| **1** | Si el dueño solo cambia el nombre, la portada sigue diciendo **«LÚMINA después del sol»** en grande, y debajo «Alicante · Cocina mediterránea». Les pasa a cuatro locales de ensayo: Aurora, Berta, Inés y Carmen | Web de cualquier local | La portada usa el nombre del local mientras no haya título. Avisar en el Studio. Es C14 |
| **2** | Un enlace a un local que no existe, o que no está publicado, enseña la web de LÚMINA **sin avisar**. El cliente cree que está en otro restaurante | `/?restaurantSite=…` | Una página que diga «Este local no está disponible» |
| **3** | El Studio no se lee: el 42 % de los textos mide menos de 12 px, y 774 tienen poco contraste | 58 pestañas | C16, Studio legible |
| **4** | Las páginas del comensal son **todas iguales**: negras y sin la marca del local | Reservar, espera, cuenta, opinión, pedido | C17, tu marca en todas partes |

## Importantes

| N.º | Qué pasa | Dónde |
|---|---|---|
| 5 | Se salen 26 px en un móvil de 320 | `espera.html` y `opinion.html` |
| 6 | Letra de 8 y 10 px en la portada pública («Desliza para entrar», «Alicante · Cocina mediterránea») | Web de cada local |
| 7 | Cuatro fotos sin texto alternativo | Web de cada local |
| 8 | Muchas páginas no tienen un título principal, que usan Google y los lectores de pantalla | Mesa, monta tu plato, hamburguesa, Carta Viva, casa abierta, archivo, pantalla |
| 9 | Interruptores y botones de 20 a 36 px | Opinión, ajustes de «Momentos», cabecera de la web |
| 10 | El tipo de letra se pide a Google desde fuera. Afecta a la velocidad y a la privacidad | Casi todas las páginas con letra propia |
| 11 | La cabecera del Studio dice «CLASS 05 · MOTION RESTAURANT BUILDER», y una pestaña, «Clase 5». Es jerga nuestra | Studio |
| 12 | Textos pegados al borde de la tarjeta | Studio, «Hoy» |
| 13 | La pestaña Motion se sale 105 px; platos, emplatado y anatomía, 4 px | Studio en móvil |
| 14 | Sin conexión, varios botones no dicen nada: marcar o borrar un mensaje, y cambiar el día del resumen. En «Clientes» ya está arreglado (PR 421) | `studio-inbox.mjs` y `studio-summary.mjs` |

## Menores

- En móvil, la casa abierta empieza con la terraza cortada y su etiqueta a medias.
- El enlace «Abrir versión publicada» no parece un botón.
- El cursor «EDIT» tapa pestañas y textos.
- En «Hoy», la fecha sigue el idioma del navegador, no el del Studio.
- «Los juegos de la espera» repiten el aviso de ensayo en los dos idiomas a la vez.
- Los locales de ensayo enseñan en el nombre «(sandbox)», «(ensayo)» o «(todo junto)».
- Con la bodega apagada, el sumiller enseña vinos de la plantilla.

## Pendiente de comprobar

- En el laboratorio, la portada de Casa Aurora sale con el fondo negro, sin foto. Hay que mirar si también pasa en la página de ensayo.
- Casa Prueba no se pudo publicar en el laboratorio: una de sus fotos pertenece a otro proyecto.

## Siguiente

1. Juan apunta lo suyo con el código de cada parada.
2. Se juntan las dos listas y se decide pieza a pieza.
3. Claude hace la segunda pasada: vídeos, inglés, teclado y pasos con cuenta.
