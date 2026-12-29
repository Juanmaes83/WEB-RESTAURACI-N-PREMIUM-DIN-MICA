# Tu bodega desde el móvil

28/12/2026, ampliada el 29/12 · Dormida. Se enciende con `STUDIO_MOVIL_TEST=1` y `BODEGA_MOVIL_TEST=1`, nunca en Producción.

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

## Traer la lista de golpe (29/12)

**Dónde está:** Tu bodega › «Traer mi lista: Excel, CSV o carta». También se puede hacer desde un ordenador, entrando en el Studio móvil con la misma cuenta.

1. **Se elige de dónde viene:** un Excel (`.xlsx`), un CSV, una o varias fotos de la carta de vinos, o el texto pegado.
2. **Se repasa.** Cada vino sale con su casilla. Lo que falta se dice: sin tipo no se guarda, y si varios no lo dicen se les puede poner a todos a la vez.
3. **Lo que ya está no se repite.** «Ya la tienes: cambia botella 18 € → 16 €» no viene marcado: cambiar un precio lo decide una persona. Si la añada no está clara, «Puede que ya la tengas».
4. **Se guarda.** Todo a la vez, y cada vino queda en Ajustes › Cambios.

**El precio de compra no se guarda ni se confunde con el de venta.** Una columna «Coste», «Compra», «Neto»… se reconoce y se deja fuera. Lo que no se entiende (una fila «TOTAL», unas existencias que dicen «pocas») se enseña, no se inventa.

El lector de Excel es propio, sin librerías: no lee fórmulas sin calcular, `.xls` antiguos ni archivos con contraseña, y lo dice. Las hojas y las filas ocultas no se leen. Tope: 5 MB y 3.000 filas.

## Existencias y lotes (29/12)

En la ficha de cada vino: cuántas quedan (− y +), a partir de cuántas avisar y «Ha llegado una caja», con botellas, fecha y lote (escrito o leído de una foto). La lista tiene «Quedan pocas».

- **Lo que se va escribiendo de una caja no se pierde** si la ficha se repinta al llegar un cambio al servidor. Antes sí; lo encontró la prueba el 29/12.
- **Solo lo ve el equipo.** El servidor quita existencias, avisos y lotes de la web publicada.
- **Los pedidos no las descuentan solos**, y a cero la botella no se marca sola como agotada: se avisa. Descontar solas pide atar la bodega al Pedido y es otra pieza.

## Más de 24 vinos (29/12)

La bodega admite 300. Con 24 o menos la estantería es la de siempre. Con más, enseña un tramo (los que caben: 24 en un ordenador, unos 11 en un móvil) y dos flechas pasan al siguiente. Los filtros, el sumiller y el pedido encuentran los de cualquier tramo.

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

## No se pregunta dos veces (29/12)

Open Food Facts deja leer **15 productos por minuto** a cada servidor, y avisa de que puede bloquear a quien se pase. Ese límite lo comparten todos los locales de Food Studio. Leído en [su documentación](https://openfoodfacts.github.io/openfoodfacts-server/api/) a través del buscador, el 29/12/2026.

- **Lo que ya contestó se guarda**, común a todos los locales. Una segunda lectura del mismo código no sale a la red.
- Lo encontrado vale 180 días. Lo que no estaba, 3 días: ese catálogo lo rellena la gente y la botella puede aparecer.
- **Como mucho 12 salidas por minuto** entre todos. Si no hay sitio, el móvil dice «El catálogo no contesta ahora» y se sigue con la foto o a mano.
- Si el catálogo se cae, sirve la respuesta antigua. Un fallo de red nunca se guarda como «no está».
- Se guarda el producto, no quién preguntó: ni el local, ni la persona.
- **Contacto:** piden un correo en cada consulta. Se pone en la variable `OFF_CONTACT`. **Falta que Juan diga cuál.** Sin ella, funciona igual y se va solo con el nombre.

La tabla está en `supabase/candidates/product_lookups.sql`, **sin aplicar en ninguna base**. Sin ella se pregunta fuera cada vez, como hasta ahora, y sin tope.

Sin probar: el servicio real, y dos móviles a la vez contra una base de verdad (hay un cerrojo, pero la base de las pruebas atiende de uno en uno). Las direcciones de salida de Vercel pueden ser compartidas con otras empresas: el límite podría gastarlo otro.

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

- 300 vinos. El móvil avisa al llegar. Con muchos, pasar tramos cansa: falta una lista con buscador en la web.
- Un Excel o una carta reales no se han probado: el `.xlsx` de prueba es ficticio y lo escribió LibreOffice, no Excel.
- Los PDF no se leen: se copia el texto y se pega.
- La foto propia de la botella, el color de la etiqueta y los platos con los que marida se cambian en el ordenador.
- Solo bebidas. Los ingredientes quedan para más adelante.

## Archivos y pruebas

`studio-movil-bodega.mjs` (pantallas) · `studio-movil-traer.mjs` (traer la lista) · `commerce/hoja.mjs` (Excel y CSV) · `commerce/bodega-lista.mjs` (de hoja o carta a vinos) · `studio-movil-lector.mjs` (cámara y lectores) · `commerce/botella.mjs` (de código o etiqueta a sugerencia) · `studio-movil-datos.js` (reglas) · `server/movil.mjs` (permisos y catálogo). No hay base de datos nueva.

- `node tests/bodega-movil.mjs`: 22 comprobaciones de reglas, Excel, CSV, carta, servidor y cola.
- `node tests/bodega-movil-pg.mjs`: 11 del catálogo guardado. Cuentan las salidas a la red.
- `node tests/bodega-movil-e2e.mjs [parte]`: 33 de pantalla, con el lector de códigos de verdad y una cámara de mentira. `MOTOR=webkit` para Safari.
- `node tests/class36-cellar-e2e.mjs`: la estantería, con 61 vinos en cuatro tamaños de pantalla.
- `node tests/site-public-pg.mjs`: lo de la casa no sale en la web publicada.

150 vinos de una vez: 0,3 s en pantalla y 0,9 s hasta el servidor, en local (29/12).

De paso se corrigieron dos fallos del Studio móvil: un toque dado justo después de escribir podía perderse, y borrar un plato con otro cambio suyo pendiente chocaba consigo mismo.
