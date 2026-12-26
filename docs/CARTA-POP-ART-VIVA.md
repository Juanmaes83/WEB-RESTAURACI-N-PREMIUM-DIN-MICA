# Carta Pop Art Viva

Motor de carta nuevo (26/12/2026). La carta entera se toca: el nombre del plato se transforma en el plato y vuelve a ser texto. Es el movimiento número 20: los 19 heroes WOW más este. No es una variante de Secret Recipe Book ni de Collage Editorial.

**Estado:** dormida. Solo se ve en Preview con `CARTA_POP_TEST=1`. En Producción se ignora siempre. Falta el OK visual de Juan en móvil, la auditoría de Muse y el OK de Juan para fusionar.

## Qué hace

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

## Dos pieles

- **Pop Clásico:** color plano, trama gruesa, borde de pegatina y sombra dura.
- **Pop Editorial Premium:** dos tintas, titular enorme y foto limpia.

Mercado, Dulce, Nocturno, giro 3D y pantalla de sala quedan para después, solo si esto se valida.

## Datos: no se inventa nada

- Sale de la carta del proyecto (`dishes`, sus traducciones y la Bodega).
- Sin precio: «Consultar». Sin alérgenos escritos: «pregunta en sala antes de pedir». Nunca dice «sin alérgenos».
- Vuelan solo los ingredientes escritos en ese plato.
- «Picante» y «Para compartir» solo si la carta lo dice. «De la casa» y «¡Hoy!» solo en el plato firma que elige el dueño.
- Un plato sin foto usa una orientativa por tipo. Esa foto, y cualquier otra de la biblioteca, lleva el aviso «no es la foto de este plato». El Studio lista qué platos no tienen foto propia, alérgenos o precio.
- Si los platos no tienen categoría escrita se agrupan por la familia de su foto, y el Studio lo avisa.

## Studio

Pestaña «Carta Pop Art». Guarda en `modules.cartaPop`:

| Campo | Valores |
|---|---|
| `enabled` | usar esta carta en la web |
| `skin` | `clasico`, `editorial` |
| `intensity` | 0 suave, 1 normal, 2 máxima |
| `ono` | onomatopeyas sí o no |
| `calm` | sin movimiento |
| `firma` | id del plato firma |
| `featured` | categorías que van primero |
| `transforms` | transformación por categoría |
| `colors` | color por categoría |

En la web pública ocupa el sitio de `#signature`, que queda oculta y no se borra. Al desmarcarla vuelve la carta de siempre. Las acciones son las de la web: añadir al pedido si el pedido está encendido, y reservar mesa.

## Imágenes

46 fotos hiperrealistas (17 platos y 29 ingredientes) en `assets/carta-pop/`, generadas en Higgsfield, con su procedencia en `PROVENANCE.json` y dadas de alta en la biblioteca como `motor-carta-pop`. Las primeras ilustraciones de cómic las rechazó Juan el 26/12 y no están en el repo. La frambuesa no se pudo generar (503 del proveedor): «frutos rojos» usa fresa y arándano.

## Accesible

Es una lista HTML real con botones y un `<dialog>`. Se recorre con teclado, el foco vuelve al plato y Escape cierra. Con «Sin movimiento» o `prefers-reduced-motion` todo es un fundido y la ficha queda entera.

## Métrica

Tiempo hasta el primer plato abierto, y de plato abierto a pedido o reserva. Está en `window.cartaPop.metrics()` y en el evento `restaurant:carta-pop`. **Solo vive en memoria:** no se envía ni se guarda. Medirla de verdad necesita decidir dónde y con qué consentimiento.

## Archivos

`carta-pop.js` (motor, modelo y web pública), `carta-pop.css`, `carta-pop.html` (página de ensayo con carta ficticia), `carta-pop-studio.js` (pestaña), `cartaPopEnabled` y `carta-pop-status` en `server/commerce-http.mjs`, y el cargador en `class4-runtime-guard.js`.

## Pruebas

`node tests/carta-pop-e2e.mjs` (43 comprobaciones; admite `carta`, `accesible`, `studio` o `publica` para lanzar una parte). Workflow: `carta-pop.yml`.

## Sin comprobar

- Safari y móviles reales. Las pruebas son con Chromium; el móvil es emulado.
- Que el movimiento venda más: no hay datos.
- Las letras vienen de Google Fonts, como en el resto de la web. Si no cargan, se ve con una letra de reserva.
