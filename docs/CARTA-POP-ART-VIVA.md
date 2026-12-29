# Carta Viva: pieles pop y premium

Motor de carta nuevo (26/12/2026). La carta entera se toca: el nombre del plato se transforma en el plato y vuelve a ser texto. Es el movimiento número 20: los 19 heroes WOW más este. Las pieles no cuentan como movimientos nuevos. No es una variante de Secret Recipe Book ni de Collage Editorial.

| Familia | Pieles | Carácter |
|---|---|---|
| Pop (Carta Pop Art Viva) | Pop Clásico, Pop Editorial Premium | color, trama y golpe |
| Premium | Editorial Gourmet, Cine Noir, Atelier | luz, aire y tipografía |

Pendiente: Origen Premium. Necesita datos reales de procedencia del local y su sitio en el Studio; nunca se inventa un origen.

**Estado:** dormida. Solo se ve en Preview con `CARTA_POP_TEST=1`. En Producción se ignora siempre. Fusionada en #342 (`8efeed9`, 26/12) con la auditoría de Muse y el OK visual de Juan. La variable de la Preview está borrada: para otro ensayo hay que crearla de nuevo, limitada a su rama.

## Qué hace la pop

1. **Portada:** nombre del local gigante, plato firma con estallido «¡Hoy!» y cada categoría como una viñeta con su color, su trama, su precio «desde» y una foto que se sale del marco.
2. **Categoría:** al tocarla ocupa la pantalla, las demás salen volando y pasan a una barra fija.
3. **Plato:** el nombre vuela de su fila al centro, se transforma y deja salir el plato, primero como trama impresa y luego como foto. Los ingredientes se reparten en planos con profundidad.
4. **Ficha:** nombre, precio, descripción, alérgenos y acciones. Siempre queda completa al final.
5. **Siguiente plato:** deslizar, flechas o botones. Comparten el estallido.
6. **Cerrar:** la animación va hacia atrás y termina en la fila del plato.

## Seis transformaciones

| Transformación | Qué pasa | Por defecto en |
|---|---|---|
| Rasga | El nombre se parte en dos y el plato sale de dentro | croquetas, burrata, patatas, pan, huevos |
| Estalla | Las letras saltan en estrella | hamburguesa, carnes, gambas, tacos |
| Corta | Un tajo en diagonal descubre el plato | jamón, pescado, sushi, queso, pulpo |
| Órbita | Las letras giran alrededor | pizza, arroces, pasta, ramen |
| Burbujea | Las letras suben y la copa emerge | cócteles, vino, cerveza, café |
| Derrite | El nombre se funde y gotea | postres, helado, chocolate |

El dueño puede fijar una por categoría. Encima se dibujan vapor, chispas, burbujas, migas o destellos según la técnica. No hay vídeo ni 3D.

## Dos pieles pop

- **Pop Clásico:** color plano, trama gruesa, borde de pegatina y sombra dura.
- **Pop Editorial Premium:** dos tintas, titular enorme y foto limpia.

Mercado, Dulce, Nocturno, giro 3D y pantalla de sala quedan para después, solo si esto se valida.

## Pieles premium

Mismo motor, mismos datos y mismos gestos. Cambia el lenguaje: sin estallidos, tramas, bocadillos ni onomatopeyas. El plato no explota, se revela. Nada rebota ni parpadea y no hay sonido.

- **Editorial Gourmet:** página de revista en piedra clara, letra con serifa (Bodoni Moda) y luz de ventana. La luz recorre el nombre, dentro de las letras aparece el plato, la foto pasa de desenfoque a foco y el nombre baja a pie de foto. Entre platos, fundido cruzado.
- **Cine Noir:** negro cálido, un solo foco cenital y texto hueso y oro apagado (Jost). El foco busca el nombre, la luz cae a través de sus letras, se ve primero el contorno del plato a contraluz y luego la luz lo encuentra, con humo. Entre platos, fundido a negro corto.
- **Atelier (29/12/2026):** una galería. Cada plato cuelga en su marco, con su luz de cuadro y su cartela. El nombre cruza la pared a oscuras, se enciende la luz, el plato aparece dentro del marco y el nombre baja a la cartela, que lleva precio, descripción y alérgenos. Entre platos se camina: se apaga una luz, la pared pasa de lado y se enciende la siguiente. La lista es la hoja de sala, a tres columnas en escritorio. La luz no toca el color del plato.
- **La carta se lee entera sin tocar nada.** Todas las secciones están abiertas. Tocar una categoría lleva a ella y atenúa las demás; una línea fina marca dónde estás y acompaña al desplazarte.
- **Platos sin foto:** por defecto, solo texto. El local puede elegir en el Studio la foto orientativa de la biblioteca, siempre marcada.
- **Fotos con fondo** (las que suele tener un local): en Gourmet van como copia enmarcada, en Noir se funden en el negro y en Atelier cuelgan enteras dentro del marco. No se recorta nada automáticamente.
- **Precios** en letra de texto: en Bodoni un 4 se confunde con un 1.
- **Tinta de acento** elegible. Si no se lee, se ajusta hasta un contraste de 4,5:1.
- El desenfoque son copias ya difuminadas que se funden: sin filtros por fotograma y sin `ctx.filter`, que Safari no tiene.

## Datos: no se inventa nada

- Sale de la carta del proyecto (`dishes`, sus traducciones y la Bodega).
- Sin precio: «Consultar». Sin alérgenos escritos: «pregunta en sala antes de pedir». Nunca dice «sin alérgenos».
- Vuelan solo los ingredientes escritos en ese plato.
- «Picante» y «Para compartir» solo si la carta lo dice. «De la casa» y «¡Hoy!» solo en el plato firma que elige el dueño.
- En pop, un plato sin foto usa una orientativa por tipo (en premium, solo texto; el local puede cambiarlo). Esa foto, y cualquier otra de la biblioteca, lleva el aviso «no es la foto de este plato». El Studio lista qué platos no tienen foto propia, alérgenos o precio.
- Si los platos no tienen categoría escrita se agrupan por la familia de su foto, y el Studio lo avisa.

## Studio

Pestaña «Carta Viva». Guarda en `modules.cartaPop`:

| Campo | Valores |
|---|---|
| `enabled` | usar esta carta en la web |
| `skin` | `clasico`, `editorial`, `gourmet`, `noir`, `atelier` |
| `intensity` | pop: 0 suave, 1 normal, 2 máxima; premium: 0 sutil, 1 media |
| `noPhoto` | platos sin foto: `text`, `library`, o vacío (lo propio de la piel) |
| `accent` | tinta de acento (premium) |
| `ono` | onomatopeyas sí o no (pop) |
| `calm` | sin movimiento |
| `firma` | id del plato firma |
| `featured` | categorías que van primero |
| `transforms` | transformación por categoría (pop) |
| `colors` | color por categoría (pop) |

En la web pública ocupa el sitio de `#signature`, que queda oculta y no se borra. Al desmarcarla vuelve la carta de siempre. Las acciones son las de la web: añadir al pedido si el pedido está encendido, y reservar mesa.

## Imágenes

48 fotos hiperrealistas (19 platos y 29 ingredientes) en `assets/carta-pop/`, generadas en Higgsfield, con su procedencia en `PROVENANCE.json` y dadas de alta en la biblioteca como `motor-carta-pop`. Las primeras ilustraciones de cómic las rechazó Juan el 26/12 y no están en el repo. La frambuesa no se pudo generar (503 del proveedor): «frutos rojos» usa fresa y arándano.

Para las premium, 16 fotos hiperrealistas más (13 platos de autor y 3 copas) en `assets/carta-viva/`, familia `motor-carta-viva`, con su procedencia. Las pieles premium no usan las fotos pop, ni al revés.

**27/12:** Juan vio que «Pan de masa madre» no enseñaba foto. Pasaba en cuatro de los 35 platos de la demo: pan y quesos salían solo con texto, y bravas y pulpo con una foto genérica. No era un archivo roto: se dejaron así a propósito para probar «plato sin foto». Ya tienen foto propia, «sin foto» se prueba quitándolas y una prueba falla si un plato de la demo se queda sin la suya. Los quesos llevan almendras en la foto: la ficha lo dice y añade «frutos secos».

## Accesible

Es una lista HTML real con botones y un `<dialog>`. Se recorre con teclado, el foco vuelve al plato y Escape cierra. Con «Sin movimiento» o `prefers-reduced-motion` todo es un fundido y la ficha queda entera.

## Métrica

Tiempo hasta el primer plato abierto, y de plato abierto a pedido o reserva. Está en `window.cartaPop.metrics()` y en el evento `restaurant:carta-pop`. **Solo vive en memoria:** no se envía ni se guarda. Medirla de verdad necesita decidir dónde y con qué consentimiento.

## Archivos

`carta-pop.js` (motor, modelo y web pública), `carta-pop.css`, `carta-viva-premium.js` y `carta-viva-premium.css` (solo se descargan con una piel premium), `carta-pop.html` (página de ensayo con dos cartas ficticias; `?piel=clasico|editorial|gourmet|noir|atelier`), `carta-pop-studio.js` (pestaña), `cartaPopEnabled` y `carta-pop-status` en `server/commerce-http.mjs`, y el cargador en `class4-runtime-guard.js`.

**La pared de Atelier** es propia: `tools/atelier.blender.py` la modela, la ilumina y la calcula, y `tools/atelier-capas.py` la pasa a `assets/biblioteca/atelier/` con su procedencia. Son ocho paredes (apaisada y vertical, con marco y sin él, a oscuras y encendida) y el marco suelto de la portada: unos 290 KB en total. Cada plato usa dos.

## Pruebas

`node tests/carta-pop-e2e.mjs` (138 comprobaciones). Admite una o varias partes: `carta`, `accesible`, `studio`, `publica`, `gourmet`, `noir`, `atelier`, `premium`, `estudioPremium`, `publicaPremium`. Workflow: `carta-pop.yml`, en tres trabajos a la vez.

## Sin comprobar

- Safari y móviles reales. Las pruebas son con Chromium; el móvil es emulado.
- Fluidez en móviles modestos. En este equipo, sin tarjeta gráfica y a 1440 px, la mediana al abrir un plato es de unos 17 ms por fotograma; en Gourmet, uno de cada veinte llega a 50 ms.
- Que el movimiento venda más: no hay datos.
- Las letras vienen de Google Fonts, como en el resto de la web. Si no cargan, se ve con una letra de reserva.

**Corregido el 27/12.** Si el proyecto cambiaba con el panel abierto (carga lenta o «Deshacer»), el panel seguía enseñando lo anterior. Ahora se repinta, con su prueba.
