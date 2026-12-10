# Referencias visuales para Restaurant Studio

Los tiempos corresponden a las grabaciones. El análisis se basa en lo que se ve en pantalla.

| Grabación | Qué se ve | Aplicación en Restaurant Studio |
| --- | --- | --- |
| [20:48:32](<Grabación 2026-12-09 204832.mp4>) · SCOOP · 10,8 s | El bol de açaí conserva su posición dominante mientras recibe plátano (~0:04), granola (~0:05), frutos rojos (~0:07) y miel (~0:08). El fondo y el titular cambian por ingrediente. Al final, el bol completo queda presentado junto a la acción de pedido. | Para contar un plato de autor, **Scroll Traveler** puede mantener la referencia visual entre secciones. **Anatomy Theater** sirve para describir sus capas y ofrece ya un control de montaje. El montaje progresivo por capítulos que muestra el vídeo es una referencia de dirección, no una función validada de esos motores. |
| [20:49:27](<Grabación 2026-12-09 204927.mp4>) · Maison Crumb · 17,4 s | La secuencia numerada pasa del bol con huevo y mantequilla a harina, masa, laminado, horno (~0:10) y croissant servido (~0:11). La fase de horno introduce un cambio de luz que cuenta el paso de materia prima a producto cocido. En la segunda pasada se ven con más claridad el amasado y el formado (~0:14–0:16). | Para una historia de técnica u origen, conviene estructurar el contenido en etapas con sus propios medios y textos. En MAREA podría funcionar como relato de un arroz, desde el fondo y la sepia hasta el plato servido. La composición puede cambiar cuando cambia el estado físico del producto. |
| [20:50:15](<Grabación 2026-12-09 205015.mp4>) · Nocturne · 8,9 s | El selector alterna Night Brew, Cold Cream y Caramel Dusk. La lata y el vaso ocupan un lugar estable. Cambian juntos la iluminación, los ingredientes flotantes, el nombre y la descripción. Los productos vecinos se sugieren en los laterales y las flechas y los indicadores muestran cómo avanzar. | Para carta o bebidas, el **Cinematic Depth Carousel** ya ofrece el punto de partida. Cada producto puede tener una dirección de escena propia. En el piloto de LÚMINA y MAREA, revisar que la fotografía, la paleta y la ficha cambien juntas y correspondan siempre al plato activo. |

## Criterios para revisar la próxima demo

- Si el visitante está recorriendo una receta, cada paso debe revelar un ingrediente o transformar el plato. El encuadre da continuidad al relato y el último paso deja ver el resultado.
- Si está eligiendo un plato, debe poder cambiar de producto directamente. El cambio actualiza imagen, ambiente, nombre y acción en el mismo paso. La carta, la ficha y la reserva deben seguir siendo fáciles de encontrar.
- En móvil, comprobar que el movimiento preserve el espacio del texto y los controles. Con movimiento reducido, cada paso conserva el contenido y se puede recorrer con los controles disponibles.
- En Studio, comprobar si el restaurante ya puede expresar la dirección con sus fotos, su paleta y un motor existente. Los nombres, los recursos y las composiciones de estas grabaciones son material de referencia visual.

## Segunda tanda

| Grabación | Qué se ve | Aplicación en Restaurant Studio |
| --- | --- | --- |
| [21:19:41](<Grabación 2026-12-09 211941.mp4>) · Catálogo de prendas | La columna de producto avanza en vertical mientras la imagen del modelo cambia en horizontal. Alrededor de 0:06 aparecen dos modelos en paralelo. | Una selección activa coordina la miniatura, el nombre y la vista de detalle. En restauración, ese patrón puede vincular el selector con la foto del plato servido, una toma de sala o una vista de preparación. |
| [21:20:45](<Grabación 2026-12-09 212045.mp4>) · BAAN | De los fideos suspendidos con palillos se pasa al despiece de ingredientes (~0:11) y al plato servido (~0:15) con una acción de reserva. | Relato por capítulos para un plato insignia. Preparar medios propios para el bocado, los ingredientes y el emplatado. Scroll Traveler y Anatomy Theater ofrecen elementos para probar la secuencia. |
| [21:21:25](<Grabación 2026-12-09 212125.mp4>) · Gelato Lab | Los sabores se mueven por un arco, el activo gana escala y el fondo pasa por lila, rosa, melocotón y tonos tierra. | Variante orbital de carta con foto, escala y color por producto. El título de sección y la navegación dan continuidad al cambiar de sabor. |
| [21:22:26](<Grabación 2026-12-09 212226.mp4>) · Selector de sabores | El envase queda centrado. Entre Cookie, Blueberry y Strawberry cambian el color del envase, los recortes de ingredientes, el fondo y el titular. Hacia 0:08 se ven dos colores sobre el envase en plena transición. | Caso directo para explorar una variante de Chromatic Ingredient Wipe. Cada producto aporta una paleta, una foto protagonista, el título y recortes de ingredientes. |

Las grabaciones muestran comportamientos observables. El código y la implementación de las webs de origen no se han inspeccionado. MotionSites Edit es una fuente adicional para contrastar variantes, efectos y controles cuando se pueda abrir desde el entorno.

## Pendientes de recepción

El entorno rechazó la transferencia de `EJEMPLO RESTAURANTES PREMIUM.mp4`, `Grabación 2026-12-09 180615.mp4` y `restaurantes videos.mp4` porque superan el límite de 32 MiB por archivo.

## Tercera tanda (recibida el 2026-12-10)

Los tiempos son aproximados (hojas de contacto a un fotograma cada 1,5 s). Lo que se describe es lo observado en pantalla; la técnica de la web de origen no se ha inspeccionado.

| Grabación | Qué se ve | Aplicación en Restaurant Studio |
| --- | --- | --- |
| [23:41:35](<Grabación 2026-12-09 234135.mp4>) · SHIO · 19 s | Vista cenital de una **cinta de sushi**: platos de cerámica sobre una cinta de lamas blancas entre dos raíles de acero, sobre madera oscura con soja, jengibre y tetera. Tras el titular (~0:00–0:03) la cámara se acerca (~0:04) y la cinta avanza de derecha a izquierda: Yellowtail, Otoro, Rock Shrimp, Hokkaido Scallop, Crispy Rice, Sea Bass Ceviche, Ikura Gunkan, Wagyu A5, Madai Tiradito (~0:06–0:17). El plato que pasa por el centro da nombre y descripción bajo la cinta. Vuelve al titular (~0:18). | **Motor nuevo propuesto: «Cinta» (Class 31).** Una carta que desfila: el scroll (o arrastre) mueve una cinta continua, cada plato del restaurante va en su cuenco y el que pasa por el centro muestra su ficha. Se parece al rail cinematográfico solo en la dirección horizontal; aquí la cinta, el ritmo regular y la lectura en el centro son el motivo. |
| [23:42:39](<Grabación 2026-12-09 234239.mp4>) · SHIO, taller de luz · 21 s | Panel de ajustes sobre el mismo plato (Crispy Rice). El autor muestra un mapa de normales generado para cada plato y la cinta (~0:04–0:06, rótulo «3D depth map made by Nano Banana»), cambia el ángulo de la luz (~0:07–0:10, «Depth map lets me change lighting angle») y afina sombras por capas (~0:15–0:17, «Layers let me tune shadows»). | **Candidato experimental: «Luz rasante».** Reiluminar la foto de un plato con un mapa de normales para que la luz responda al scroll o al cursor. Requiere un mapa por foto (generado o renderizado), así que va detrás de «Cinta». |
| [23:48:31](<Grabación 2026-12-09 234831.mp4>) · sprig · 24 s | Refrescos en lata: cada sabor llena la pantalla con su líquido (rosa, ámbar, azul que vira a verde) y la lata cae al agua con salpicadura (~0:00–0:13). Ficha con calorías y un **medidor** de intensidad. Desde «Add a 12-pack» se abre «Your fridge»: una caja de 12 huecos que se llena lata a lata, mezcla de sabores, totales y confirmación «Cheers.» (~0:15–0:23). | El cambio de color por sabor ya lo cubre **Chromatic Ingredient Wipe** (Class 25). Lo nuevo es la **caja mixta**: el cliente compone un pack (en restauración, un menú degustación, una caja de pasteles o un pack de raciones) y ve la caja llenarse. Candidato «Caja mixta», necesita carrito y queda detrás de los motores de presentación. |
| [09:01:42](<../2026-12-10/Grabación 2026-12-10 090142.mp4>) · Strayfoot · 14 s | Carrusel de zapatillas con lista de categorías a la izquierda y el nombre en grande detrás del producto (~0:00–0:04). «Look closer»: una **lupa** recorre la zapatilla y amplía el material mientras la lista de materiales marca el activo (~0:06). Después, despiece por capas (~0:07) y caja con selector de talla (~0:09). | **Motor nuevo propuesto: «Lupa».** Una lente que el visitante pasea sobre la foto del plato y que amplía la textura real (costra, miga, glaseado), con la lista de elementos marcando lo que hay bajo la lente. El despiece por capas ya lo cubre **Anatomy Theater** (Class 26). |
| [09:28:12](<../2026-12-10/Grabación 2026-12-10 092812.mp4>) · PALA · 19 s | Pizza en un arco con nombres (Margherita, Diavola, Bianca, Crudo) y color de fondo por pizza (~0:00–0:03). «Four pizzas. One dough.» (~0:04). «How a pizza is made»: harina, masa, estirado, tomate, fior di latte, albahaca, horno y corte sobre la tabla, con puntos de progreso (~0:06–0:10). Caja con pedido (~0:12) y «Hot, at your door» (~0:15). | Cubierto por motores existentes: el arco por **Half Orbit** (Class 24) y **Pizza Slice Orbit** (Class 11); el paso a paso por **Emplatado por etapas** (Class 27) y **Relato de proceso** (Class 30). Sin motor nuevo. |
| [09:31:04](<../2026-12-10/Grabación 2026-12-10 093104.mp4>) · MOLTEN · 24 s | Salsas picantes. Titular con imágenes dentro del texto (~0:01). «How hot can you go?»: un **medidor semicircular** de Scoville cuya aguja y cifra suben al cambiar de botella (5.000 → 330.000 → 1.000.000) (~0:03, ~0:07–0:10). Vista rápida y carrito (~0:04–0:06), filtro por intensidad (~0:12–0:15) y bordes que gotean. | **Motor nuevo propuesto: «Medidor».** Un dial que traduce un atributo del plato (picante, curación, maduración, grado) y anima aguja y cifra al cambiar de plato. Sprig usa la misma idea para calorías. |

### Orden propuesto

1. **Cinta** (SHIO) — restauración pura y diferente de lo que hay.
2. **Lupa** (Strayfoot).
3. **Medidor** (MOLTEN, sprig).
4. **Caja mixta** (sprig) — necesita carrito.
5. **Luz rasante** (SHIO, taller) — experimental.

Mismo método que las tandas anteriores: observado frente a inferido, comparación con el código, controles en Studio, LÚMINA y MAREA, y separar guardado local, backend simulado y servicios reales.

Los tres archivos de «Pendientes de recepción» siguen sin recibirse; estas seis grabaciones son otras.


## Cuarta tanda (2026-12-10, 09:58–10:01) · moda con percha y carrito

Cuatro grabaciones de cuatro tiendas de ropa. Se ven **los resultados**: no aparece ningún prompt ni código.

| Grabación | Qué se ve | Lectura para restauración |
|---|---|---|
| [09:58:03](<../2026-12-10/Grabación 2026-12-10 095803.mp4>) · RUFi · 30 s | «The Round Rack — 12 pieces»: una **percha circular** en perspectiva (aro dorado) con 12 prendas; las de detrás, pequeñas y veladas. Al arrastrar, el aro gira y la prenda delantera da su número y nombre (abajo a la izquierda) y su material y color (arriba a la derecha). Al hacer clic, el aro se desenfoca y se aparta y la prenda pasa al frente con una ficha: «11 / 12», flechas, material, color, talla y «Add to cart». «Back to rack» vuelve. | **Motor nuevo propuesto: «Mesa giratoria».** Una bandeja giratoria (lazy Susan) vista en tres cuartos, con los platos alrededor: el de delante da su ficha y, con un clic, la mesa se desenfoca y el plato pasa a una ficha con opciones. Class 24 (arco) y Class 8 (carrusel de profundidad) no cierran el círculo ni tienen ese modo de detalle. |
| [09:59:15](<../2026-12-10/Grabación 2026-12-10 095915.mp4>) · cuatro tiendas a la vez · 23 s | Mosaico 2×2: saris en una barra de latón dentro de un arco (al pasar, la tela **se despliega y ondea**; al hacer clic, una ficha con **extras de pago** marcables y el total, y una bolsa lateral con cantidades y subtotal); RUFi; Fitting Room; BRRR. | Lo común a las cuatro es **comercio**: ficha con opciones, extras con precio y **bolsa/pedido**. El repositorio no tiene carrito. |
| [10:00:01](<../2026-12-10/Grabación 2026-12-10 100001.mp4>) · BRRR Outerwear · 13 s | Barra recta con 12 prendas 3D colgadas sobre suelo de madera. Al pasar el ratón la prenda **se balancea** y sale una etiqueta amarilla con nombre, precio y número. «Scroll to zoom in», «Drag the rail», flechas. | Variante de Cinta: **modo colgado** (platos o piezas que cuelgan y se balancean). Encaja en charcutería (jamones, embutidos) u obrador; no justifica un motor aparte. |
| [10:01:37](<../2026-12-10/Grabación 2026-12-10 100137.mp4>) · Fitting Room · 15 s | Un modelo en el centro; chaquetas arriba y pantalones abajo, a los lados. Al elegir una prenda, el modelo **la lleva puesta** y el pie de foto cambia («Jacket · Pant»). Ficha lateral con talla, detalles y «Add to cart»; contador del carrito. | **Motor nuevo propuesto: «Arma tu plato».** Elegir base, proteína y extras (bowl, hamburguesa, pizza, menú del día) y ver el plato compuesto en el centro con capas recortadas, como en Class 26. Absorbe el candidato «Caja mixta» (sprig). |

### Lo que falta para cualquiera de ellos: un módulo «Pedido»

Ficha con opciones y extras con precio, bolsa lateral con cantidades y total, y salida del pedido. Se separa en:

- local: la bolsa en el navegador;
- simulado: «Confirmar pedido» sin cobrar;
- real: enviar el pedido por WhatsApp (ya existe el módulo de Class 20) o a un enlace de pedidos del restaurante.

**Sin pagos.**

### Orden propuesto (pendiente de aprobación)

1. Módulo **Pedido**.
2. **Mesa giratoria** (RUFi).
3. **Arma tu plato** (Fitting Room + sprig).
4. **Modo colgado** de Cinta (BRRR).
5. Despliegue de la tela al pasar (saris): se queda como **vídeo al pasar** dentro de la ficha. Necesita un clip por plato.
