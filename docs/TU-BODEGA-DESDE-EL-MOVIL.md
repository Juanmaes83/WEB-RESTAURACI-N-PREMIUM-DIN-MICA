# Tu bodega desde el móvil

28/12/2026 · Dormida. Se enciende con `STUDIO_MOVIL_TEST=1` y `BODEGA_MOVIL_TEST=1`, nunca en Producción.

## Qué es

El equipo del local coge una botella, la escanea con el móvil y la guarda en su Bodega. Es **la misma bodega** que usan la web, el Pedido y el sumiller (`modules.cellar`), y la misma lista de agotados (`modules.order.unavailable`). No hay otra.

**Dónde está:** Studio móvil (`studio-movil.html`) › Carta › Tu bodega.

## Cómo funciona

1. **Escanear.** La cámara de atrás lee el código. Vale cuando sale dos veces igual y su dígito de control es correcto.
2. **Primero, lo de casa.** Si la botella ya está, se abre su ficha. Si es otra añada u otro formato, se crea otra ficha con los mismos datos.
3. **Después, el catálogo.** Si no está, el servidor pregunta a Open Food Facts. Lo que llega se enseña como «Sugerido. Compruébalo.».
4. **Si nadie la conoce, la etiqueta.** Una foto, leída en el propio móvil, propone nombre, bodega, tipo, uva, denominación, añada y formato.
5. **Y siempre, a mano.** También se pueden escribir los números del código.
6. **Guardar es decir «sí».** Hasta que una persona pulsa «Guardar en mi bodega», no hay nada guardado.
7. **La próxima vez** ese código abre la ficha del local, sin preguntar a nadie.

Desde la ficha se cambian precios, añada y notas, se marca la copa o la botella como agotada y se quita la botella. Quitar pide permiso y contraseña, y se recupera en Ajustes › Cambios. Sin conexión, todo se guarda en el móvil y entra al volver.

## Decisiones

- **Vino, añada, formato y código van por separado.** Un mismo código puede servir para varias añadas: 2021 y 2022 son dos fichas.
- **La añada del catálogo no se copia.** Se dice («El catálogo dice 2018. Mira la tuya.») y la escribe la persona. Un catálogo abierto no sabe qué botella hay en la mano.
- **El tipo no se adivina.** Una garnacha puede ser tinta o rosada: si no lo dice la etiqueta, se elige.
- **«No está» y «no contesta» son dos mensajes distintos.**
- **Los códigos internos de tienda** (empiezan por 2, 02 o 04) no se buscan fuera.

## Privacidad

- La imagen de la cámara y las fotos **no salen del móvil**.
- A Open Food Facts solo viaja el número del código, desde nuestro servidor. Ni el local, ni la persona, ni la foto.
- La foto de la etiqueta no se guarda. La botella se ve con la imagen de la biblioteca de su tipo.

## Las piedras

| Piedra | Licencia | Qué se toma | Qué se hace mejor |
|---|---|---|---|
| [zxing-wasm 3.1.9](https://github.com/Sec-ant/zxing-wasm) | MIT (por dentro, zxing-cpp, Apache-2.0) | El lector, servido desde `vendor/zxing` | Dos lecturas iguales antes de aceptar |
| [tesseract.js 7.0.0](https://github.com/naptha/tesseract.js) | Apache-2.0 | El mismo lector de la carta (M04) | Tres lecturas de la foto que se juntan: con una sola perdía justo el nombre, que es lo más grande |
| [Grocy](https://github.com/grocy/grocy) | MIT | El orden: lo de casa, el catálogo y la ficha local para la próxima vez. **Sin copiar código** | Grocy guarda el código sin comprobarlo y, si la cámara falla, enseña un error general. Aquí se comprueba y se explica qué hacer |
| [html5-qrcode 2.3.9](https://github.com/mebjas/html5-qrcode) | Apache-2.0 | La idea de preguntar a la cámara si tiene luz. **Sin copiar código** | La luz solo aparece si existe |
| [Open Food Facts](https://world.openfoodfacts.org) | Base de datos ODbL; las imágenes, con condiciones propias | Los datos, citando la fuente | No se usan sus imágenes |

Descartados por ahora: Quagga2 y ZXing Browser (hacen lo mismo), Medusa, Akeneo y Odoo (demasiado para esto), Wikidata (más adelante, para zonas y uvas).

## Lo medido

Con códigos **dibujados** (28/12, Chromium): se leen limpios, curvados, muy curvados, girados 20°, en vertical, algo borrosos, con ruido, pequeños, con brillo y con varios defectos a la vez, en menos de 0,1 s. Muy borrosos, no. **Ningún código se leyó mal.** Tres etiquetas dibujadas de estilos distintos se leyeron bien, entre 1,3 y 2,9 s.

## Lo que falta por probar

**No está probado con botellas ni móviles reales.** Tampoco se sabe cuántos vinos españoles tiene Open Food Facts: desde el entorno de trabajo no se puede llamar. Hace falta esta prueba, con 30 botellas, un iPhone y un Android:

| Botella | Código leído (iPhone / Android) | Segundos | En el catálogo (sí / no) | Ficha útil (sí / a medias / no) | Etiqueta leída (sí / a medias / no) |
|---|---|---|---|---|---|
| 1 | | | | | |

**Código leído** y **ficha útil** se cuentan por separado: que lea el código no quiere decir que haya datos.

## Límites

- La estantería de la web admite 24 botellas. El móvil avisa al llegar. Una bodega mayor pide otra forma de enseñarla y es otra pieza.
- La foto propia de la botella, el color de la etiqueta y los platos con los que marida se cambian en el ordenador.
- Solo bebidas. Los ingredientes y las existencias quedan para más adelante.

## Archivos y pruebas

`studio-movil-bodega.mjs` (pantallas) · `studio-movil-lector.mjs` (cámara y lectores) · `commerce/botella.mjs` (de código o etiqueta a sugerencia) · `studio-movil-datos.js` (reglas) · `server/movil.mjs` (permisos y catálogo). No hay base de datos nueva.

- `node tests/bodega-movil.mjs`: 14 comprobaciones de reglas, servidor y cola.
- `node tests/bodega-movil-e2e.mjs [parte]`: 21 de pantalla, con el lector de códigos de verdad y una cámara de mentira. `MOTOR=webkit` para Safari.

De paso se corrigieron dos fallos del Studio móvil: un toque dado justo después de escribir podía perderse, y borrar un plato con otro cambio suyo pendiente chocaba consigo mismo.
